import Link from "next/link";
import { signIn, signUp } from "@/app/auth/actions";

const errors: Record<string, string> = {
  configuracao: "Autenticação indisponível: configure o projeto Supabase local.",
  credenciais: "Confira o e-mail e a senha (mínimo de 8 caracteres).",
  autenticacao: "Não foi possível entrar. Confira os dados e tente novamente.",
  cadastro: "Não foi possível criar a conta. Tente novamente.",
};

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ erro?: string; cadastro?: string }> }) {
  const query = await searchParams;
  return (
    <main className="mx-auto min-h-screen w-full max-w-3xl px-5 py-12 sm:px-8">
      <Link href="/" className="text-sm text-[#ddb86c]">← Voltar ao início</Link>
      <h1 className="serif mt-10 text-4xl">Sua conta Limiar</h1>
      <p className="mt-3 text-sm text-[#a9a294]">Entre ou crie uma conta para acessar suas campanhas privadas.</p>
      {query.erro && <p role="alert" className="mt-5 rounded-lg border border-red-400/40 p-3 text-sm">{errors[query.erro] ?? "Ocorreu um erro."}</p>}
      {query.cadastro && <p role="status" className="mt-5 rounded-lg border border-[#ddb86c]/40 p-3 text-sm">Cadastro recebido. Se a confirmação por e-mail estiver ativa, verifique sua caixa de entrada.</p>}
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <form action={signIn} className="grid gap-4 rounded-xl border border-white/10 p-5">
          <h2 className="text-lg">Entrar</h2>
          <label className="grid gap-2 text-sm">E-mail<input required name="email" type="email" autoComplete="email" className="rounded-md bg-white/10 p-3" /></label>
          <label className="grid gap-2 text-sm">Senha<input required name="password" type="password" minLength={8} autoComplete="current-password" className="rounded-md bg-white/10 p-3" /></label>
          <button className="rounded-full bg-[#ddb86c] px-5 py-3 text-sm font-semibold text-black">Entrar com segurança</button>
        </form>
        <form action={signUp} className="grid gap-4 rounded-xl border border-white/10 p-5">
          <h2 className="text-lg">Criar conta</h2>
          <label className="grid gap-2 text-sm">E-mail<input required name="email" type="email" autoComplete="email" className="rounded-md bg-white/10 p-3" /></label>
          <label className="grid gap-2 text-sm">Senha<input required name="password" type="password" minLength={8} autoComplete="new-password" className="rounded-md bg-white/10 p-3" /></label>
          <button className="rounded-full border border-white/20 px-5 py-3 text-sm">Criar conta</button>
        </form>
      </div>
    </main>
  );
}
