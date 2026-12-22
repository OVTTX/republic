"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  ChevronLeft,
  Loader2,
  Lock,
  Mail,
  User,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

interface AuthFormViewProps {
  mode: "signup" | "signin";
}

export function AuthFormView({ mode }: AuthFormViewProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [status, setStatus] = useState<{
    databaseConfigured: boolean;
    providers: { google: boolean; apple: boolean };
  } | null>(null);

  useEffect(() => {
    fetch("/api/auth/providers")
      .then((res) => res.json())
      .then((data) => setStatus(data))
      .catch(() => {});
  }, []);

  const handleSocial = async (provider: "google" | "apple") => {
    setError(null);
    setInfo(null);

    if (status && !status.databaseConfigured) {
      setError(
        "Conecte o banco Neon Postgres (DATABASE_URL) na Vercel para ativar contas reais, ou clique em 'Simular o Republic' abaixo."
      );
      return;
    }

    const enabled = status?.providers?.[provider];
    if (!enabled) {
      setInfo(
        `Login com ${provider === "google" ? "Google" : "Apple"} está pronto no código — basta adicionar ${
          provider === "google"
            ? "GOOGLE_CLIENT_ID e GOOGLE_CLIENT_SECRET"
            : "APPLE_CLIENT_ID e APPLE_CLIENT_SECRET"
        } nas variáveis da Vercel. Enquanto isso, crie ou acesse sua conta real com e-mail e senha abaixo!`
      );
      return;
    }

    setLoading(true);
    try {
      await authClient.signIn.social({
        provider,
        callbackURL: "/condominio",
      });
    } catch {
      setError("Não foi possível iniciar o login social.");
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);

    if (status && !status.databaseConfigured) {
      setError(
        "Banco Neon Postgres ainda não conectado (DATABASE_URL). Configure na Vercel para criar contas reais ou teste em /simular."
      );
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
    <div className="bg-republic-signup relative flex min-h-screen w-full flex-col overflow-hidden text-white">
      {/* Top Bar */}
      <div className="relative z-20 mx-auto flex w-full max-w-6xl items-center justify-between px-5 pt-6 sm:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-[13px] font-light text-white/90 transition hover:bg-white/20"
        >
          <ChevronLeft className="h-4 w-4" />
          Voltar
        </Link>

        <Link
          href="/simular"
          className="text-[13px] font-light text-white/80 underline-offset-4 transition hover:text-white hover:underline"
        >
          Simular sem conta
        </Link>
      </div>

      {/* Main Content */}
      <div className="relative z-10 mx-auto grid w-full max-w-6xl flex-1 items-center gap-10 px-5 py-10 sm:px-8 lg:grid-cols-2">
        {/* Auth Card */}
        <div className="mx-auto w-full max-w-[420px]">
          <div className="text-center lg:text-left">
            <p className="font-[family-name:var(--font-instrument-serif)] italic text-[36px] leading-none text-white/95">
              Republic.
            </p>
            <h1 className="mt-2 text-[28px] font-light tracking-[-0.02em] text-white">
              {mode === "signup" ? "Cadastre-se" : "Entrar na sua conta"}
            </h1>
            <p className="mt-1 text-[13.5px] font-light text-white/75">
              {mode === "signup"
                ? "Crie sua conta real para entrar ou cadastrar seu condomínio."
                : "Acesse seu condomínio, portaria e avisos em tempo real."}
            </p>
          </div>

          {status && !status.databaseConfigured && (
            <div className="mt-5 flex items-start gap-2.5 rounded-[18px] border border-amber-300/45 bg-amber-400/15 p-3.5 text-[12.5px] leading-relaxed text-amber-100">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
              <div>
                <p className="font-medium text-white">
                  Banco Neon Postgres aguardando conexão
                </p>
                <p className="mt-0.5 text-amber-100/90">
                  Adicione <code className="rounded bg-black/25 px-1">DATABASE_URL</code> e{" "}
                  <code className="rounded bg-black/25 px-1">BETTER_AUTH_SECRET</code> na Vercel e rode{" "}
                  <code className="rounded bg-black/25 px-1">npm run db:push</code>. Enquanto isso, você pode{" "}
                  <Link href="/simular" className="underline">
                    simular o Republic
                  </Link>
                  .
                </p>
              </div>
            </div>
          )}

          {/* Signature Google & Apple Glass Pills */}
          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              type="button"
              disabled={loading}
              onClick={() => handleSocial("google")}
              className="glass-pill-bright flex h-[52px] cursor-pointer items-center justify-center rounded-full text-[19px] font-semibold tracking-[-0.02em] text-white transition hover:scale-[1.01] hover:border-white/65 disabled:opacity-60"
            >
              Google
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => handleSocial("apple")}
              className="glass-pill-bright flex h-[52px] cursor-pointer items-center justify-center rounded-full text-[19px] font-semibold tracking-[-0.02em] text-white transition hover:scale-[1.01] hover:border-white/65 disabled:opacity-60"
            >
              Apple
            </button>
          </div>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-white/25" />
            <span className="text-[11.5px] font-light uppercase tracking-widest text-white/65">
              ou com e-mail
            </span>
            <div className="h-px flex-1 bg-white/25" />
          </div>

          {/* Email & Password Form */}
          <form
            onSubmit={handleSubmit}
            className="glass-card space-y-3.5 rounded-[26px] p-5 sm:p-6"
          >
            {mode === "signup" && (
              <div>
                <label className="mb-1.5 block text-[12px] font-light text-white/80">
                  Seu nome
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/55" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: Vitor Oliveira"
                    className="w-full rounded-[16px] border border-white/25 bg-white/10 py-3 pl-10 pr-4 text-[14px] text-white placeholder-white/50 outline-none focus:border-white/70"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-[12px] font-light text-white/80">
                E-mail
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/55" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="voce@exemplo.com"
                  className="w-full rounded-[16px] border border-white/25 bg-white/10 py-3 pl-10 pr-4 text-[14px] text-white placeholder-white/50 outline-none focus:border-white/70"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[12px] font-light text-white/80">
                Senha
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/55" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo de 6 caracteres"
                  className="w-full rounded-[16px] border border-white/25 bg-white/10 py-3 pl-10 pr-4 text-[14px] text-white placeholder-white/50 outline-none focus:border-white/70"
                />
              </div>
            </div>

            {error && (
              <p className="rounded-[14px] border border-rose-300/45 bg-rose-500/20 px-3.5 py-2.5 text-[12.5px] text-rose-100">
                {error}
              </p>
            )}

            {info && (
              <p className="rounded-[14px] border border-sky-200/40 bg-sky-400/20 px-3.5 py-2.5 text-[12.5px] text-blue-50">
                {info}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-1 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-white py-3.5 text-[15px] font-semibold text-[#020856] transition hover:bg-blue-50 disabled:opacity-65"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Processando...
                </>
              ) : (
                <>
                  {mode === "signup" ? "Criar minha conta" : "Entrar no Republic"}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-5 text-center text-[13px] font-light text-white/80">
            {mode === "signup" ? (
              <>
                Já tem conta?{" "}
                <Link href="/entrar" className="font-medium text-white underline">
                  Entrar
                </Link>
              </>
            ) : (
              <>
                Ainda não tem conta?{" "}
                <Link
                  href="/cadastro"
                  className="font-medium text-white underline"
                >
                  Cadastre-se
                </Link>
              </>
            )}
          </p>
        </div>

        {/* Right Editorial Phone Visual (Desktop) */}
        <div className="pointer-events-none hidden items-center justify-center lg:flex">
          <div
            className="relative h-[520px] w-[280px] rounded-[50px] p-[10px] shadow-[0_32px_90px_rgba(0,0,48,0.65)]"
            style={{
              transform: "perspective(950px) rotateY(-12deg) rotateZ(4deg)",
              background:
                "linear-gradient(140deg, #4b505f 0%, #171920 18%, #07080b 52%, #2f333f 84%, #111218 100%)",
            }}
          >
            <div className="relative h-full w-full overflow-hidden rounded-[40px] bg-gradient-to-b from-[#0414ff] via-[#010ce0] to-[#00059c] px-6 pt-5">
              <div className="mx-auto mb-7 h-[22px] w-[84px] rounded-full bg-black" />
              <div className="font-[family-name:var(--font-instrument-serif)] italic text-[66px] leading-[0.88] tracking-[-0.03em] text-white">
                <span className="block">Republic.</span>
                <span className="block">Prédio</span>
                <span className="block">Condô.</span>
              </div>
              <p className="mt-8 border-l border-white/70 pl-3.5 text-[15px] font-light italic leading-snug text-white/90">
                Transforme seu condomínio num{" "}
                <strong className="font-semibold text-white">
                  país desenvolvido e organizado.
                </strong>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
