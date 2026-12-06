"use server";

import { randomUUID } from "node:crypto";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { characterSheetSchema } from "@/modules/characters/domain/character-sheet.schema";
import { rollDice } from "@/modules/game-engine/domain/dice";

const uuidSchema = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function saveCharacterSheet(input: { campaignId: string; characterId?: string; sheet: unknown }) {
  if (!uuidSchema.test(input.campaignId) || (input.characterId && !uuidSchema.test(input.characterId))) return { ok: false as const, message: "Identificador inválido." };
  const parsed = characterSheetSchema.safeParse(input.sheet);
  if (!parsed.success) return { ok: false as const, message: "Ficha inválida." };
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false as const, message: "Supabase não configurado." };
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false as const, message: "Autenticação necessária." };
  let characterId = input.characterId;
  if (!characterId) {
    const { data, error } = await supabase.from("characters").insert({ campaign_id: input.campaignId, owner_id: user.id, name: parsed.data.name }).select("id").single();
    if (error || !data) return { ok: false as const, message: "Sem acesso à campanha ou falha ao criar personagem." };
    characterId = data.id;
  }
  const { data: latest, error: latestError } = await supabase.from("character_sheet_versions").select("version").eq("character_id", characterId).order("version", { ascending: false }).limit(1).maybeSingle();
  if (latestError) return { ok: false as const, message: "Não foi possível carregar a versão atual." };
  const version = (latest?.version ?? 0) + 1;
  const { error } = await supabase.from("character_sheet_versions").insert({ character_id: characterId, version, sheet: parsed.data, created_by: user.id });
  if (error) return { ok: false as const, message: "A ficha não foi salva; recarregue para evitar conflito de versão." };
  return { ok: true as const, characterId, version };
}

export async function performCampaignRoll(input: { campaignId: string; expression: string }) {
  if (!uuidSchema.test(input.campaignId)) return { ok: false as const, message: "Identificador inválido." };
  let result;
  try { result = rollDice(input.expression); } catch (error) { return { ok: false as const, message: error instanceof Error ? error.message : "Rolagem inválida." }; }
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false as const, message: "Supabase não configurado." };
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false as const, message: "Autenticação necessária." };
  const { error } = await supabase.from("campaign_rolls").insert({ id: randomUUID(), campaign_id: input.campaignId, actor_id: user.id, expression: result.expression, results: result.dice, modifier: result.modifier, total: result.total });
  if (error) return { ok: false as const, message: "Sem acesso à campanha ou não foi possível guardar a rolagem." };
  return { ok: true as const, roll: result };
}
