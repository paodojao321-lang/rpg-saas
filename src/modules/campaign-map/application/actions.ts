"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { CAMPAIGN_MAP_BUCKET, campaignMapFileSchema, campaignMapStoragePath, detectCampaignMapMimeType } from "@/modules/campaign-map/domain/map.schema";

export type CampaignMapActionState = { message: string; retryMapId?: string };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function authorizedMaster(campaignId: string) {
  if (!UUID.test(campaignId)) return null;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: isMaster, error } = await supabase.rpc("has_campaign_role", { p_campaign_id: campaignId, p_role: "game_master" });
  return error || !isMaster ? null : { supabase, user };
}

export async function uploadAndActivateCampaignMap(_previous: CampaignMapActionState, formData: FormData): Promise<CampaignMapActionState> {
  const campaignId = String(formData.get("campaignId") ?? "");
  const auth = await authorizedMaster(campaignId);
  if (!auth) return { message: "Somente o mestre de uma campanha pode enviar mapas." };

  const file = formData.get("mapImage");
  const parsed = campaignMapFileSchema.safeParse(file);
  if (!parsed.success) return { message: parsed.error.issues[0]?.message ?? "Selecione uma imagem válida de até 8 MiB." };

  const bytes = new Uint8Array(await parsed.data.arrayBuffer());
  const actualMimeType = detectCampaignMapMimeType(bytes);
  if (!actualMimeType || actualMimeType !== parsed.data.type) return { message: "O conteúdo do arquivo não corresponde a uma imagem PNG, JPEG ou WebP válida." };

  const mapId = randomUUID();
  const storagePath = campaignMapStoragePath(campaignId, mapId, actualMimeType);
  const { error: uploadError } = await auth.supabase.storage.from(CAMPAIGN_MAP_BUCKET).upload(storagePath, bytes, { contentType: actualMimeType, upsert: false });
  if (uploadError) return { message: "Não foi possível enviar a imagem. O mapa atual continua disponível; tente novamente." };

  const { error: metadataError } = await auth.supabase.from("campaign_maps").insert({
    id: mapId,
    campaign_id: campaignId,
    storage_path: storagePath,
    mime_type: actualMimeType,
    file_size_bytes: bytes.byteLength,
    created_by: auth.user.id,
    is_active: false,
  });
  if (metadataError) {
    await auth.supabase.storage.from(CAMPAIGN_MAP_BUCKET).remove([storagePath]);
    return { message: "Não foi possível registrar o mapa. O mapa atual continua disponível; tente novamente." };
  }

  const { error: activationError } = await auth.supabase.rpc("activate_campaign_map", { p_campaign_id: campaignId, p_map_id: mapId });
  if (activationError) {
    return { message: "A imagem foi enviada, mas não foi possível ativá-la. O mapa anterior continua disponível; tente ativar novamente.", retryMapId: mapId };
  }
  revalidatePath(`/campanhas/${campaignId}`);
  return { message: "Mapa enviado e ativado." };
}

export async function retryActivateCampaignMap(_previous: CampaignMapActionState, formData: FormData): Promise<CampaignMapActionState> {
  const campaignId = String(formData.get("campaignId") ?? "");
  const mapId = String(formData.get("mapId") ?? "");
  const auth = await authorizedMaster(campaignId);
  if (!auth || !UUID.test(mapId)) return { message: "Somente o mestre pode ativar este mapa." };
  const { error } = await auth.supabase.rpc("activate_campaign_map", { p_campaign_id: campaignId, p_map_id: mapId });
  if (error) return { message: "Não foi possível ativar o mapa. O mapa anterior continua disponível; tente novamente.", retryMapId: mapId };
  revalidatePath(`/campanhas/${campaignId}`);
  return { message: "Mapa ativado." };
}
