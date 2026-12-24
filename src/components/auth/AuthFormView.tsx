"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  Loader2,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

interface AuthFormViewProps {
  mode: "signup" | "signin";
  databaseConfigured: boolean;
}

export function AuthFormView({ mode, databaseConfigured }: AuthFormViewProps) {
  const router = useRouter();
  const [step, setStep] = useState<"email" | "password">("email");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!databaseConfigured) {
      setError(
        "Banco Neon Postgres ainda não conectado (DATABASE_URL). Configure na Vercel para ativar as contas."
      );
      return;
    }

    // Two-step sleek flow on desktop/mobile login matching the single-pill design
    if (mode === "signin" && step === "email") {
      if (!email.trim() || !email.includes("@")) {
        setError("Digite um e-mail válido para continuar.");
        return;
      }
      setStep("password");
      return;
    }

    setLoading(true);
    try {
      if (mode === "signup") {
        const res = await authClient.signUp.email({
          name: name.trim(),
          email: email.trim(),
          password,
        });
        if (res.error) {
          setError(res.error.message || "Não foi possível criar a conta.");
          setLoading(false);
          return;
        }
        router.push("/condominio");
        router.refresh();
      } else {
        const res = await authClient.signIn.email({
          email: email.trim(),
          password,
        });
        if (res.error) {
          setError(res.error.message || "E-mail ou senha inválidos.");
          setLoading(false);
          return;
        }
        router.push("/app");
        router.refresh();
      }
    } catch {
      setError("Erro de conexão com o servidor de autenticação.");
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#010935] text-white">
      {/* Signature Diagonal Cobalt-to-Ice Light Beam Background */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Base deep midnight sapphire gradient */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(65% 60% at 88% 82%, #dff6ff 0%, #9ee1ff 24%, #2b86f7 52%, #05228a 74%, #010935 100%)",
          }}
        />
        {/* Upper-left / lower-left deep cobalt contrast */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(62% 72% at 14% 78%, rgba(1, 8, 46, 0.96) 0%, rgba(2, 16, 78, 0.85) 42%, transparent 74%)",
          }}
        />
        {/* Top-center dark navy shadow above the diagonal beam */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(52% 48% at 44% 12%, rgba(1, 10, 56, 0.94) 0%, rgba(2, 20, 96, 0.72) 48%, transparent 78%)",
          }}
        />
        {/* Diagonal crisp glowing light beam slicing top-left to bottom-right */}
        <div
          className="absolute -left-[18%] top-[18%] h-[220px] w-[155%] origin-center rotate-[38deg] blur-[38px]"
          style={{
            background:
              "linear-gradient(90deg, rgba(64,148,255,0.28) 0%, rgba(118,195,255,0.82) 34%, rgba(215,244,255,0.98) 64%, rgba(255,255,255,0.96) 100%)",
          }}
        />
        {/* Fine bright razor core inside the diagonal beam */}
        <div
          className="absolute -left-[15%] top-[23%] h-[42px] w-[150%] origin-center rotate-[38deg] blur-[14px]"
          style={{
            background:
              "linear-gradient(90deg, rgba(120,196,255,0.2) 0%, rgba(188,232,255,0.88) 42%, rgba(255,255,255,0.98) 78%, rgba(255,255,255,0.9) 100%)",
          }}
        />
        {/* Soft upper-right ice sheen */}
        <div
          className="absolute -right-[10%] -top-[10%] h-[52%] w-[44%] rounded-full blur-[90px]"
          style={{
            background:
              "radial-gradient(circle, rgba(132, 206, 255, 0.55) 0%, rgba(42, 118, 240, 0.18) 55%, transparent 100%)",
          }}
        />
      </div>

      {/* 50 / 50 Full-Height Desktop Split Layout */}
      <div className="relative z-10 grid min-h-screen w-full grid-cols-1 lg:grid-cols-2">
        {/* LEFT COLUMN (Desktop): Back button + Bottom-left Manifesto */}
        <div className="hidden flex-col justify-between p-10 xl:p-14 lg:flex">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-[13px] font-medium text-white/90 backdrop-blur-md transition hover:bg-white/20"
            >
              <ChevronLeft className="h-4 w-4" />
              Voltar
            </Link>
          </div>

          <div className="max-w-[540px] pb-2">
            <p className="text-[44px] font-light leading-[1.08] tracking-[-0.03em] text-white xl:text-[52px]">
              Transforme seu condomínio
              <br />
              num país organizado.
            </p>
          </div>
        </div>

        {/* RIGHT COLUMN: Full-Height Frosted Glass Panel */}
        <div
          className="relative flex min-h-screen flex-col justify-between px-6 py-8 sm:px-12 sm:py-12 lg:border-l lg:border-white/30 lg:px-14 lg:py-14 xl:px-16"
          style={{
            background:
              "linear-gradient(180deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.14) 55%, rgba(255,255,255,0.22) 100%)",
            backdropFilter: "blur(24px)",
            WebkitBackdropFilter: "blur(24px)",
          }}
        >
          {/* Mobile top back link */}
          <div className="mb-6 flex items-center justify-between lg:hidden">
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-[12.5px] font-medium text-white backdrop-blur-md"
            >
              <ChevronLeft className="h-4 w-4" />
              Voltar
            </Link>
          </div>

          {/* Top Giant Display Brand Lockup */}
          <div className="mx-auto w-full max-w-[540px] pt-2 text-center lg:pt-4">
            <p className="text-[36px] font-medium leading-[0.98] tracking-[-0.03em] text-white sm:text-[48px] xl:text-[58px]">
              Conheça o
            </p>
            <h1 className="mt-1 text-[58px] font-bold leading-[0.9] tracking-[-0.035em] text-white sm:text-[78px] xl:text-[92px]">
              REPUBLIC
            </h1>
          </div>

          {/* Mobile manifesto preview */}
          <p className="mx-auto my-6 max-w-sm text-center text-[16px] font-light text-white/85 lg:hidden">
            Transforme seu condomínio num país organizado.
          </p>

          {/* Bottom Interactive Auth Area */}
          <div className="mx-auto mt-auto w-full max-w-[540px] pb-2 pt-8">
            {!databaseConfigured && (
              <div className="mb-5 flex items-start gap-2.5 rounded-[20px] border border-amber-300/60 bg-[#07154a]/80 p-3.5 text-[12.5px] leading-relaxed text-amber-100 backdrop-blur-md">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                <div>
                  <p className="font-semibold text-white">
                    Banco Neon Postgres aguardando conexão
                  </p>
                  <p className="mt-0.5 text-amber-100/90">
                    Adicione{" "}
                    <code className="rounded bg-black/30 px-1">DATABASE_URL</code>{" "}
                    e{" "}
                    <code className="rounded bg-black/30 px-1">
                      BETTER_AUTH_SECRET
                    </code>{" "}
                    na Vercel.
                  </p>
                </div>
              </div>
            )}

            <div className="mb-3 flex items-center justify-between px-1">
              <h2 className="text-[24px] font-medium tracking-[-0.02em] text-white drop-shadow-[0_1px_10px_rgba(2,18,75,0.28)] sm:text-[28px]">
                {mode === "signin" ? "Faça Log-in" : "Cadastre-se"}
              </h2>

              {mode === "signin" && step === "password" && (
                <button
                  type="button"
                  onClick={() => {
                    setStep("email");
                    setError(null);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#071a4a]/25 px-3 py-1 text-[12px] font-medium text-[#041438] backdrop-blur-md transition hover:bg-[#071a4a]/35"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  {email}
                </button>
              )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              {mode === "signin" ? (
                step === "email" ? (
                  /* Exact signature single pill + circular arrow button */
                  <div className="flex items-center gap-3">
                    <input
                      type="email"
                      required
                      autoFocus
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="seuemail@republic.com"
                      className="h-[64px] min-w-0 flex-1 rounded-full border border-white/30 bg-[#3a546e]/40 px-7 text-[18px] font-normal text-white placeholder-white/85 backdrop-blur-xl outline-none transition focus:border-white/75 focus:bg-[#2c4560]/50 sm:h-[68px] sm:text-[21px]"
                    />
                    <button
                      type="submit"
                      aria-label="Continuar para senha"
                      className="flex h-[64px] w-[64px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-[#3a546e]/40 text-white backdrop-blur-xl transition hover:scale-[1.03] hover:border-white/70 hover:bg-[#2c4560]/55 active:scale-[0.97] sm:h-[68px] sm:w-[68px]"
                    >
                      <ArrowRight className="h-6 w-6 stroke-[1.8]" />
                    </button>
                  </div>
                ) : (
                  /* Password pill + circular arrow submit */
                  <div className="flex items-center gap-3 animate-screen-in">
                    <input
                      type="password"
                      required
                      autoFocus
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Digite sua senha"
                      className="h-[64px] min-w-0 flex-1 rounded-full border border-white/30 bg-[#3a546e]/45 px-7 text-[18px] font-normal text-white placeholder-white/85 backdrop-blur-xl outline-none transition focus:border-white/75 focus:bg-[#2c4560]/55 sm:h-[68px] sm:text-[21px]"
                    />
                    <button
                      type="submit"
                      disabled={loading}
                      aria-label="Entrar no Republic"
                      className="flex h-[64px] w-[64px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/40 bg-[#051854]/80 text-white backdrop-blur-xl transition hover:scale-[1.03] hover:bg-[#051854] active:scale-[0.97] disabled:opacity-65 sm:h-[68px] sm:w-[68px]"
                    >
                      {loading ? (
                        <Loader2 className="h-6 w-6 animate-spin" />
                      ) : (
                        <ArrowRight className="h-6 w-6 stroke-[1.8]" />
                      )}
                    </button>
                  </div>
                )
              ) : (
                /* Sign-up frosted pills matching the exact same pill + circular arrow aesthetic */
                <>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Seu nome completo"
                    className="h-[58px] w-full rounded-full border border-white/30 bg-[#3a546e]/40 px-7 text-[17px] font-normal text-white placeholder-white/85 backdrop-blur-xl outline-none transition focus:border-white/75 focus:bg-[#2c4560]/55"
                  />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seuemail@republic.com"
                    className="h-[58px] w-full rounded-full border border-white/30 bg-[#3a546e]/40 px-7 text-[17px] font-normal text-white placeholder-white/85 backdrop-blur-xl outline-none transition focus:border-white/75 focus:bg-[#2c4560]/55"
                  />
                  <div className="flex items-center gap-3">
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Crie uma senha (6+ dígitos)"
                      className="h-[60px] min-w-0 flex-1 rounded-full border border-white/30 bg-[#3a546e]/42 px-7 text-[17px] font-normal text-white placeholder-white/85 backdrop-blur-xl outline-none transition focus:border-white/75 focus:bg-[#2c4560]/55"
                    />
                    <button
                      type="submit"
                      disabled={loading}
                      aria-label="Criar minha conta"
                      className="flex h-[60px] w-[60px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/40 bg-[#051854]/80 text-white backdrop-blur-xl transition hover:scale-[1.03] hover:bg-[#051854] active:scale-[0.97] disabled:opacity-65"
                    >
                      {loading ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                      ) : (
                        <ArrowRight className="h-6 w-6 stroke-[1.8]" />
                      )}
                    </button>
                  </div>
                </>
              )}

              {error && (
                <p className="rounded-[18px] border border-rose-300/60 bg-[#3a0a18]/80 px-4 py-2.5 text-[13px] font-medium text-rose-100 backdrop-blur-md">
                  {error}
                </p>
              )}
            </form>

            {/* Footer Micro-Link (dark crisp ink over bright bottom icy glass) */}
            <p className="mt-5 text-center text-[13.5px] font-medium text-[#041230]">
              {mode === "signin" ? (
                <>
                  Quer ser Republic?{" "}
                  <Link
                    href="/cadastro"
                    className="font-semibold underline underline-offset-4 transition hover:opacity-75"
                  >
                    Cadastre-se agora.
                  </Link>
                </>
              ) : (
                <>
                  Já tem conta?{" "}
                  <Link
                    href="/entrar"
                    className="font-semibold underline underline-offset-4 transition hover:opacity-75"
                  >
                    Faça Log-in.
                  </Link>
                </>
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
