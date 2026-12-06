import Link from "next/link";

const features = [
  { icon: "✦", title: "Um mundo que é seu", copy: "Construa cenários, povos e lendas no seu ritmo." },
  { icon: "⌘", title: "Sua mesa, suas regras", copy: "Jogue solo ou reúna seu grupo em uma campanha." },
  { icon: "✧", title: "Histórias em movimento", copy: "Um espaço para criar, jogar e guardar cada jornada." },
];

export default function Home() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-[1440px] px-5 sm:px-8 lg:px-14">
      <header className="flex h-[76px] items-center justify-between border-b border-white/10">
        <Link aria-label="Limiar, início" className="flex items-center gap-3" href="/">
          <span aria-hidden="true" className="serif flex size-9 items-center justify-center rounded-full border border-[#ddb86c]/50 text-lg text-[#ddb86c]">L</span>
          <span className="text-[11px] font-semibold tracking-[0.32em]">LIMIAR</span>
        </Link>
        <nav aria-label="Navegação principal" className="flex items-center gap-5 sm:gap-9">
          <Link className="hidden text-sm text-[#a9a294] transition hover:text-[#f4efe5] sm:inline" href="#sobre">O estúdio</Link>
          <Link className="text-sm text-[#a9a294] transition hover:text-[#f4efe5]" href="/campanhas">Campanhas</Link>
          <Link className="rounded-full border border-white/15 px-4 py-2 text-xs font-medium transition hover:border-[#ddb86c]/60 hover:text-[#ddb86c] sm:px-5" href="/campanhas">Entrar na mesa</Link>
        </nav>
      </header>

      <section aria-labelledby="hero-title" className="hero-art relative isolate mt-5 min-h-[510px] overflow-hidden rounded-2xl border border-white/[0.07] sm:mt-8 sm:min-h-[590px] lg:min-h-[620px]">
        <div aria-hidden="true" className="grain absolute inset-0 -z-10 opacity-[0.16]" />
        <div className="relative flex min-h-[510px] max-w-2xl flex-col justify-center px-6 py-16 sm:min-h-[590px] sm:px-12 lg:min-h-[620px] lg:px-16">
          <p className="mb-6 flex items-center gap-3 text-[10px] font-semibold tracking-[0.28em] text-[#ddb86c] sm:text-xs"><span className="h-px w-8 bg-[#ddb86c]/70" /> RPG STUDIO · SEU PRÓXIMO CAPÍTULO</p>
          <h1 id="hero-title" className="serif max-w-xl text-5xl leading-[1.04] tracking-[-0.045em] sm:text-6xl lg:text-[76px]">Toda grande<br className="hidden sm:block" /> história começa<br className="hidden sm:block" /> <span className="italic text-[#ddb86c]">em algum lugar.</span></h1>
          <p className="mt-6 max-w-md text-sm leading-7 text-[#c1bbaf] sm:text-base">Crie mundos, reúna seu grupo e descubra até onde a imaginação pode levar vocês.</p>
          <div className="mt-9 flex flex-col gap-3 min-[420px]:flex-row">
            <Link className="inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-[#ddb86c] px-6 text-sm font-semibold text-[#17150f] transition hover:bg-[#edca82]" href="/campanhas">Começar uma campanha <span aria-hidden="true">↗</span></Link>
            <Link className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/20 px-6 text-sm text-[#e3ded4] transition hover:border-white/40" href="#sobre">Conhecer o estúdio</Link>
          </div>
          <div className="mt-12 flex items-center gap-3 text-xs text-[#a9a294]"><span aria-hidden="true" className="flex -space-x-2"><i className="size-7 rounded-full border-2 border-[#20211c] bg-[#755b3d]" /><i className="size-7 rounded-full border-2 border-[#20211c] bg-[#4b6252]" /><i className="size-7 rounded-full border-2 border-[#20211c] bg-[#806a7a]" /></span><span>Feito para histórias compartilhadas.</span></div>
        </div>
        <div aria-hidden="true" className="absolute bottom-6 right-7 hidden text-right text-[10px] tracking-[0.2em] text-white/40 lg:block">42° 18′ N<br />A HISTÓRIA AGUARDA</div>
      </section>

      <section id="sobre" aria-labelledby="features-title" className="grid gap-8 py-16 sm:py-20 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.28em] text-[#ddb86c]">UM LUGAR PARA IMAGINAR</p>
          <h2 id="features-title" className="serif mt-4 max-w-sm text-3xl leading-tight sm:text-4xl">Mais do que jogar.<br /><span className="italic text-[#b7aa8c]">Um mundo para habitar.</span></h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {features.map((feature) => (
            <article key={feature.title} className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-5 sm:p-4 lg:p-5">
              <span aria-hidden="true" className="serif text-xl text-[#ddb86c]">{feature.icon}</span>
              <h3 className="mt-5 text-sm font-medium">{feature.title}</h3>
              <p className="mt-2 text-xs leading-5 text-[#a9a294]">{feature.copy}</p>
            </article>
          ))}
        </div>
      </section>
      <footer className="flex flex-col gap-2 border-t border-white/10 py-6 text-[11px] text-[#827d72] sm:flex-row sm:items-center sm:justify-between"><span>© 2026 Limiar RPG Studio</span><span>Feito para quem conta histórias.</span></footer>
    </main>
  );
}
