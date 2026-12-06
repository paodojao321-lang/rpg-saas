"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getNarrativeProvider } from "@/modules/solo-play/domain/narrative-provider";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function startSoloSession(campaignId: string) {
  if (!uuid.test(campaignId)) return { ok: false as const, message: "Campanha inválida." };
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false as const, message: "Supabase não configurado." };
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false as const, message: "Autenticação necessária." };
  const { data, error } = await supabase.from("solo_sessions").insert({ campaign_id: campaignId, player_id: user.id, status: "active" }).select("id").single();
  if (error || !data) return { ok: false as const, message: "Sem acesso à campanha ou não foi possível iniciar a sessão." };
  const { error: turnError } = await supabase.from("solo_session_turns").insert({ session_id: data.id, sequence: 1, speaker: "gm", content: "A aventura começa. O que você faz?", created_by: user.id });
  if (turnError) return { ok: false as const, message: "Sessão criada, mas a cena inicial não foi salva." };
  return { ok: true as const, sessionId: data.id };
}

export async function continueSoloSession(sessionId: string, playerInput: string) {
  const text = playerInput.trim();
  if (!uuid.test(sessionId) || !text || text.length > 2000) return { ok: false as const, message: "Ação inválida (máximo de 2.000 caracteres)." };
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false as const, message: "Supabase não configurado." };
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false as const, message: "Autenticação necessária." };
  const { data: session } = await supabase.from("solo_sessions").select("id,campaign_id,status,campaigns(name)").eq("id", sessionId).eq("player_id", user.id).maybeSingle();
  if (!session || session.status !== "active") return { ok: false as const, message: "Sessão indisponível." };
  const { data: turns } = await supabase.from("solo_session_turns").select("speaker,content").eq("session_id", sessionId).order("sequence", { ascending: false }).limit(20);
  const { data: lastTurn } = await supabase.from("solo_session_turns").select("sequence").eq("session_id", sessionId).order("sequence", { ascending: false }).limit(1).maybeSingle();
  const nextSequence = (lastTurn?.sequence ?? 0) + 1;
  const { error: playerError } = await supabase.from("solo_session_turns").insert({ session_id: sessionId, sequence: nextSequence, speaker: "player", content: text, created_by: user.id });
  if (playerError) return { ok: false as const, message: "Não foi possível salvar sua ação." };
  let narration: string;
  try {
    narration = await getNarrativeProvider().generate({ campaignName: session.campaigns?.[0]?.name ?? "Campanha solo", recentPlayerInput: text });
  } catch {
    return { ok: false as const, message: "A ação foi salva; o mestre de IA não está configurado. Sua sessão pode ser retomada." };
  }
  const { error: gmError } = await supabase.from("solo_session_turns").insert({ session_id: sessionId, sequence: nextSequence + 1, speaker: "gm", content: narration, created_by: user.id });
  if (gmError) return { ok: false as const, message: "A ação foi salva; atualize para retomar a sessão." };
  return { ok: true as const, narration, turnsRead: turns?.length ?? 0 };
}
