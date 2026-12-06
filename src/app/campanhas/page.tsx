import Link from "next/link";
import { redirect } from "next/navigation";
import { signOut } from "@/app/auth/actions";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { CampaignCreateForm } from "@/modules/campaigns/ui/campaign-create-form";

export default async function CampaignsPage() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return <main className="mx-auto min-h-screen max-w-5xl px-5 py-16"><Link href="/" className="text-sm text-[#ddb86c]">← Início</Link><h1 className="serif mt-8 text-5xl">Campanhas</h1><p className="mt-6">Configure o Supabase para ativar contas e campanhas privadas.</p><Link className="mt-5 inline-block underline" href="/entrar">Acessar conta</Link></main>;
  }

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/entrar?retorno=campanhas");
  const { data: campaigns, error } = await supabase.from("campaigns").select("id,name,mode,created_at").order("created_at", { ascending: false });

  return (
    <main className="mx-auto min-h-screen w-full max-w-5xl px-5 sm:px-8">
      <header className="flex h-[76px] items-center justify-between border-b border-white/10"><Link href="/" className="text-sm text-[#ddb86c]">Limiar · Início</Link><form action={signOut}><button className="text-sm">Sair</button></form></header>
      <section className="py-12"><h1 className="serif text-5xl">Campanhas</h1><p className="mt-3 text-sm text-[#a9a294]">Visíveis somente para você e participantes autorizados.</p>
        <CampaignCreateForm />
        {error && <p role="alert" className="mt-6">Não foi possível carregar campanhas agora.</p>}
        <ul className="mt-8 grid gap-3">{(campaigns ?? []).map((campaign) => <li key={campaign.id} className="rounded-xl border border-white/10 p-5"><h2 className="text-lg">{campaign.name}</h2><p className="mt-1 text-sm text-[#a9a294]">{campaign.mode === "solo" ? "Solo" : "Multiplayer"}</p><Link href={`/campanhas/${campaign.id}`} className="mt-4 inline-block text-sm text-[#ddb86c]">Abrir mesa →</Link></li>)}</ul>
        {!error && campaigns?.length === 0 && <p className="mt-8 text-[#a9a294]">Você ainda não tem campanhas.</p>}
      </section>
    </main>
  );
}
