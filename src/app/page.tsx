import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Building2,
  Calendar,
  CheckCircle2,
  KeyRound,
  Megaphone,
  MessageSquare,
  Package,
  ScanFace,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import { getServerSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

const FEATURES = [
  {
    icon: UserPlus,
    title: "Autorizar pessoas",
    desc: "Gere PINs de 6 dígitos para visitantes, prestadores e entregas validados pela portaria em segundos.",
  },
  {
    icon: ScanFace,
    title: "Cadastro facial",
    desc: "Ative acesso biométrico pelo navegador para entrar nas catracas e portões sem chaves ou tags.",
  },
  {
    icon: Package,
    title: "Encomendas",
    desc: "A portaria registra o pacote e você recebe o código de retirada imediatamente no seu painel.",
  },
  {
    icon: Megaphone,
    title: "Avisos oficiais",
    desc: "Comunicados de manutenção, finanças e segurança organizados sem ruído de grupos de mensagem.",
  },
  {
    icon: ShieldCheck,
    title: "Suas ocorrências",
    desc: "Abra chamados com protocolo automático e acompanhe cada etapa até a resolução pelo síndico.",
  },
  {
    icon: BookOpen,
    title: "Normas e regras",
    desc: "Regimento interno pesquisável na palma da mão: silêncio, reformas, garagem, pets e áreas comuns.",
  },
];

export default async function LandingPage() {
  const session = await getServerSession();

  return (
    <div className="bg-republic-splash relative min-h-screen w-full overflow-x-hidden text-white">
      {/* Ambient architectural light pools */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -left-32 top-0 h-[560px] w-[560px] rounded-full bg-[#1232ff]/25 blur-[130px]" />
        <div className="absolute -right-24 top-1/3 h-[520px] w-[520px] rounded-full bg-[#0618e0]/28 blur-[130px]" />
      </div>

      {/* Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#01034d]/75 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-white transition hover:opacity-90"
          >
            <span className="font-[family-name:var(--font-instrument-serif)] italic text-[30px] leading-none tracking-[-0.02em]">
              Republic.
            </span>
            <span className="hidden rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[11px] font-light text-white/80 sm:inline-block">
              Prédio · Condô
            </span>
          </Link>

          <nav className="hidden items-center gap-7 text-[13.5px] font-light text-white/75 md:flex">
            <a href="#recursos" className="transition hover:text-white">
              Recursos
            </a>
            <a href="#como-funciona" className="transition hover:text-white">
              Síndicos e Portaria
            </a>
            <Link href="/simular" className="transition hover:text-white">
              Simular app
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            {session?.user ? (
              <Link
                href="/app"
                className="glass-pill-bright inline-flex items-center gap-2 rounded-full px-5 py-2 text-[13.5px] font-medium text-white transition hover:bg-white/25"
              >
                Abrir meu Republic
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  href="/entrar"
                  className="rounded-full px-4 py-2 text-[13.5px] font-light text-white/85 transition hover:bg-white/10 hover:text-white"
                >
                  Entrar
                </Link>
                <Link
                  href="/cadastro"
                  className="glass-pill-bright rounded-full px-5 py-2 text-[13.5px] font-medium text-white transition hover:bg-white/25"
                >
                  Cadastre-se
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-14 sm:px-8 lg:grid-cols-[1.08fr_0.92fr] lg:pb-28 lg:pt-20">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-[12px] font-light text-blue-100 backdrop-blur-md">
            <Building2 className="h-3.5 w-3.5" />
            Plataforma completa para condomínios modernos
          </div>

          <h1 className="mt-6 font-[family-name:var(--font-instrument-serif)] italic text-[72px] leading-[0.88] tracking-[-0.03em] text-white sm:text-[96px] lg:text-[108px]">
            <span className="block">Republic.</span>
            <span className="block">Prédio</span>
            <span className="block">Condô.</span>
          </h1>

          <div className="mt-8 border-l-2 border-white/75 pl-5">
            <p className="max-w-md text-[20px] font-light italic leading-[1.36] text-white/90 sm:text-[23px]">
              Transforme seu condomínio num{" "}
              <strong className="font-semibold text-white">
                país desenvolvido e organizado.
              </strong>
            </p>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-3.5">
            <Link
              href={session?.user ? "/app" : "/cadastro"}
              className="glass-pill-bright inline-flex items-center gap-2.5 rounded-full px-8 py-4 text-[17px] font-medium text-white transition hover:scale-[1.01] hover:border-white/60"
            >
              {session?.user ? "Acessar meu condomínio" : "Começar gratuitamente"}
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href="/simular"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/5 px-7 py-4 text-[16px] font-light text-white/90 transition hover:border-white/45 hover:bg-white/10"
            >
              Simular o Republic
            </Link>
          </div>

          <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2 text-[12.5px] font-light text-white/65">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-sky-300" />
              Código único de 6 dígitos por condomínio
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-sky-300" />
              Painel Morador + Síndico & Portaria
            </span>
          </div>
        </div>

        {/* Hero Visual: Signature Angled iPhone 16 Pro + Floating Live Glass Cards */}
        <div className="relative mx-auto flex w-full max-w-[440px] items-center justify-center py-6">
          {/* Floating card: Próximos eventos */}
          <div className="glass-card absolute -left-2 top-6 z-20 hidden w-[210px] rounded-[20px] p-3.5 sm:block">
            <p className="flex items-center gap-1.5 font-[family-name:var(--font-cormorant)] text-[14px] text-white/95">
              <Calendar className="h-3.5 w-3.5 text-blue-200" />
              Próximos eventos
            </p>
            <p className="mt-1.5 font-[family-name:var(--font-cormorant)] text-[12px] leading-snug text-white/85">
              | Sorteio de vagas · Estacionamento -1
            </p>
            <p className="mt-1 font-[family-name:var(--font-cormorant)] text-[12px] leading-snug text-white/85">
              | Eleição do síndico · App Republic
            </p>
          </div>

          {/* Signature Titanium iPhone Frame */}
          <div
            className="relative h-[470px] w-[250px] rounded-[46px] p-[9px] shadow-[0_32px_80px_rgba(0,0,40,0.75)] sm:h-[510px] sm:w-[270px]"
            style={{
              transform: "perspective(950px) rotateY(-10deg) rotateZ(3deg)",
              background:
                "linear-gradient(140deg, #4b505f 0%, #171920 18%, #07080b 52%, #2f333f 84%, #111218 100%)",
            }}
          >
            <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[38px] bg-gradient-to-b from-[#0414ff] via-[#010ce0] to-[#00048f] px-5 pb-6 pt-4">
              <div>
                <div className="mx-auto mb-6 h-[22px] w-[80px] rounded-full bg-black" />
                <div className="font-[family-name:var(--font-instrument-serif)] italic text-[56px] leading-[0.88] tracking-[-0.03em] text-white">
                  <span className="block">Republic.</span>
                  <span className="block">Prédio</span>
                  <span className="block">Condô.</span>
                </div>
                <p className="mt-5 border-l border-white/70 pl-3 text-[13px] font-light italic leading-snug text-white/90">
                  Condomínio Jardim Sul | Morumbí
                </p>
              </div>

              <div className="space-y-2">
                <div className="glass-card rounded-[16px] p-3">
                  <div className="flex items-center justify-between text-[11px] text-white/80">
                    <span>Código de acesso</span>
                    <span className="font-mono font-semibold text-white">
                      041928
                    </span>
                  </div>
                </div>
                <div className="glass-pill-bright rounded-full py-2.5 text-center text-[14px] font-light text-white">
                  Entrar no meu Republic
                </div>
              </div>
            </div>
          </div>

          {/* Floating card: Inbox / PIN */}
          <div className="glass-card absolute -right-2 bottom-10 z-20 hidden w-[190px] rounded-[20px] p-3.5 sm:block">
            <div className="flex items-center justify-between">
              <span className="font-[family-name:var(--font-cormorant)] text-[14px] text-white">
                inbox
              </span>
              <MessageSquare className="h-3.5 w-3.5 text-sky-300" />
            </div>
            <p className="mt-2 font-[family-name:var(--font-cormorant)] text-[12px] text-white/85">
              Sua inbox está limpa!
            </p>
            <div className="mt-2.5 rounded-full bg-white/15 px-2.5 py-1 text-center font-mono text-[11px] text-blue-100">
              PIN Portaria · 482-910
            </div>
          </div>
        </div>
      </section>

      {/* Modules Grid */}
      <section
        id="recursos"
        className="relative z-10 mx-auto max-w-6xl px-5 py-16 sm:px-8"
      >
        <div className="max-w-xl">
          <p className="text-[12px] uppercase tracking-[0.2em] text-blue-200/75">
            Seu Republic
          </p>
          <h2 className="mt-2 font-[family-name:var(--font-instrument-serif)] italic text-[44px] leading-none sm:text-[54px]">
            Cada rotina do prédio, em um só lugar.
          </h2>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="glass-card rounded-[24px] p-6 transition hover:border-white/45"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/25 bg-white/10 text-blue-100">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-[family-name:var(--font-cormorant)] text-[24px] font-medium text-white">
                  {feat.title}
                </h3>
                <p className="mt-1.5 text-[13.5px] font-light leading-relaxed text-white/75">
                  {feat.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Resident vs Syndic & Doorman */}
      <section
        id="como-funciona"
        className="relative z-10 mx-auto max-w-6xl px-5 py-16 sm:px-8"
      >
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="glass-card rounded-[28px] p-7 sm:p-8">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[11.5px] text-blue-100">
              <KeyRound className="h-3.5 w-3.5" />
              Para Moradores
            </span>
            <h3 className="mt-4 font-[family-name:var(--font-instrument-serif)] italic text-[38px] leading-none">
              Entre com o código de 6 dígitos.
            </h3>
            <p className="mt-3 text-[14px] font-light leading-relaxed text-white/75">
              Crie sua conta, digite o código do seu condomínio e informe seu
              apartamento. Em segundos você libera visitantes, acompanha
              encomendas e recebe avisos oficiais.
            </p>
            <Link
              href="/cadastro"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-[13.5px] font-semibold text-[#020856] transition hover:bg-blue-50"
            >
              Entrar como morador
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="glass-card rounded-[28px] border-sky-300/35 p-7 sm:p-8">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-300/35 bg-sky-300/15 px-3 py-1 text-[11.5px] text-sky-100">
              <Building2 className="h-3.5 w-3.5" />
              Para Síndicos & Portaria
            </span>
            <h3 className="mt-4 font-[family-name:var(--font-instrument-serif)] italic text-[38px] leading-none">
              Crie seu condomínio e opere ao vivo.
            </h3>
            <p className="mt-3 text-[14px] font-light leading-relaxed text-white/75">
              Cadastre o prédio em 30 segundos, receba um código exclusivo de 6
              dígitos para distribuir aos moradores e tenha o painel completo de
              portaria, encomendas, avisos, eventos e ocorrências.
            </p>
            <Link
              href="/cadastro"
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/15 px-5 py-2.5 text-[13.5px] font-medium text-white transition hover:bg-white/25"
            >
              Cadastrar meu condomínio
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/10 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 text-center sm:flex-row sm:px-8 sm:text-left">
          <div>
            <p className="font-[family-name:var(--font-instrument-serif)] italic text-[26px] leading-none">
              Republic.
            </p>
            <p className="mt-1 text-[12px] font-light text-white/55">
              Prédio. Condô. — Gestão condominial de nova geração.
            </p>
          </div>
          <div className="flex items-center gap-5 text-[13px] font-light text-white/70">
            <Link href="/entrar" className="hover:text-white">
              Entrar
            </Link>
            <Link href="/cadastro" className="hover:text-white">
              Cadastre-se
            </Link>
            <Link href="/simular" className="hover:text-white">
              Simular
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
