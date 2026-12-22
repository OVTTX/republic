import Link from "next/link";
import { StoneHouseScrollHero } from "@/components/ui/stone-house-scroll-hero";
import { getServerSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const session = await getServerSession();
  const isAuthenticated = Boolean(session?.user);

  return (
    <main className="min-h-screen w-full bg-[#03051e] text-white">
      <StoneHouseScrollHero isAuthenticated={isAuthenticated} />

      <footer className="border-t border-white/10 bg-[#020418] py-12 text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 text-center sm:flex-row sm:text-left">
          <div>
            <p className="font-[family-name:var(--font-instrument-serif)] italic text-[30px] leading-none">
              Republic.
            </p>
            <p className="mt-1 text-[12.5px] font-light text-white/55">
              Prédio. Condô. — Transforme seu condomínio num país desenvolvido e
              organizado.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-6 text-[13px] font-light text-white/75">
            {isAuthenticated ? (
              <Link href="/app" className="hover:text-white">
                Meu Republic
              </Link>
            ) : (
              <>
                <Link href="/entrar" className="hover:text-white">
                  Entrar
                </Link>
                <Link href="/cadastro" className="hover:text-white">
                  Cadastre-se
                </Link>
              </>
            )}
            <Link href="/simular" className="hover:text-white">
              Simular
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
