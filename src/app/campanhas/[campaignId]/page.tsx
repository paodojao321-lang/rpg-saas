import Link from "next/link";
import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { CAMPAIGN_MAP_BUCKET } from "@/modules/campaign-map/domain/map.schema";
import { CampaignMapControls } from "@/modules/campaign-map/ui/campaign-map-controls";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export default async function CampaignTablePage({ params }: PageProps<"/campanhas/[campaignId]">) {
  const { campaignId } = await params;
  if (!UUID.test(campaignId)) notFound();
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/entrar");
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/entrar?retorno=campanhas/${campaignId}`);

  const { data: campaign } = await supabase.from("campaigns").select("id,name").eq("id", campaignId).maybeSingle();
  if (!campaign) notFound();
  const [{ data: activeMap }, { data: isMaster }] = await Promise.all([
    supabase.from("campaign_maps").select("storage_path,mime_type").eq("campaign_id", campaignId).eq("is_active", true).maybeSingle(),
    supabase.rpc("has_campaign_role", { p_campaign_id: campaignId, p_role: "game_master" }),
  ]);
  const { data: signedImage } = activeMap
    ? await supabase.storage.from(CAMPAIGN_MAP_BUCKET).createSignedUrl(activeMap.storage_path, 3600)
    : { data: null };
  const { data: maps } = isMaster
    ? await supabase.from("campaign_maps").select("id,created_at,is_active").eq("campaign_id", campaignId).order("created_at", { ascending: false })
    : { data: [] };

  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl px-5 py-8 sm:px-8">
      <Link href="/campanhas" className="text-sm text-[#ddb86c]">← Campanhas</Link>
      <header className="mt-6 border-b border-white/10 pb-5"><p className="text-sm text-[#a9a294]">Mesa da campanha</p><h1 className="serif mt-2 text-4xl">{campaign.name}</h1></header>
      <section className="mt-8" aria-label="Mapa ativo da campanha">
        <h2 className="serif text-2xl">Mapa ativo</h2>
        {signedImage?.signedUrl ? <Image src={signedImage.signedUrl} alt={`Mapa ativo da campanha ${campaign.name}`} width={1600} height={1000} unoptimized className="mt-4 max-h-[75vh] w-full rounded-xl border border-white/10 bg-black/30 object-contain" /> : <p className="mt-3 rounded-xl border border-dashed border-white/15 p-8 text-sm text-[#a9a294]">Ainda não há um mapa ativo nesta campanha.</p>}
      </section>
      {isMaster && <CampaignMapControls campaignId={campaignId} maps={maps ?? []} />}
    </main>
  );
}
