"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { campaignSchema } from "@/modules/campaigns/domain/campaign.schema";

export async function createCampaign(formData: FormData): Promise<{ ok: boolean; message: string }> {
  const parsed = campaignSchema.safeParse({ name: formData.get("name"), mode: formData.get("mode") });
  if (!parsed.success) return { ok: false, message: "Informe um nome e um modo válidos." };
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Supabase não configurado." };
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, message: "Entre para criar uma campanha." };
  const { error } = await supabase.from("campaigns").insert({ ...parsed.data, owner_id: user.id });
  if (error) return { ok: false, message: "Não foi possível criar a campanha." };
  return { ok: true, message: "Campanha criada." };
}
