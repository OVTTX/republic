"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Building2,
  Check,
  Copy,
  Delete,
  KeyRound,
  Loader2,
  LogOut,
  PlusCircle,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

interface ExistingMembership {
  id: string;
  role: string;
  unit: string;
  isActive: boolean;
  condo: {
    id: string;
    code: string;
    name: string;
    neighborhood: string;
  };
}

interface CondoOnboardingClientProps {
  userName: string;
  existingMemberships: ExistingMembership[];
}

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

export function CondoOnboardingClient({
  userName,
  existingMemberships,
}: CondoOnboardingClientProps) {
  const router = useRouter();
  const [tab, setTab] = useState<"join" | "create">("join");

  // Join state
  const [code, setCode] = useState("");
  const [unit, setUnit] = useState("");

  // Create state
  const [condoName, setCondoName] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [city, setCity] = useState("São Paulo - SP");
  const [syndicUnit, setSyndicUnit] = useState("Ap. 41 (Síndico)");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdResult, setCreatedResult] = useState<{
    code: string;
    name: string;
    neighborhood: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const firstName = userName.split(" ")[0] || userName;

  const appendDigit = (digit: string) => {
    setCode((prev) => (prev.length < 6 ? prev + digit : prev));
  };

  const removeDigit = () => {
    setCode((prev) => prev.slice(0, -1));
  };

  useEffect(() => {
    if (tab !== "join" || createdResult) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) {
        return;
      }
      if (e.key >= "0" && e.key <= "9") {
        appendDigit(e.key);
      } else if (e.key === "Backspace") {
        removeDigit();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [tab, createdResult]);

  const handleJoin = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError(null);
    if (code.length !== 6) {
      setError("Digite os 6 dígitos do código do condomínio.");
      return;
    }
    if (!unit.trim()) {
      setError("Informe sua unidade (ex: Ap. 82 · Torre A).");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/condos/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, unit: unit.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Código inválido.");
        setLoading(false);
        return;
      }
      router.push("/app");
      router.refresh();
    } catch {
      setError("Erro ao conectar ao condomínio.");
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/condos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: condoName.trim(),
          neighborhood: neighborhood.trim(),
          city: city.trim(),
          unit: syndicUnit.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Não foi possível criar o condomínio.");
        setLoading(false);
        return;
      }
      setCreatedResult({
        code: data.condo.code,
        name: data.condo.name,
        neighborhood: data.condo.neighborhood,
      });
      setLoading(false);
    } catch {
      setError("Erro de rede ao criar condomínio.");
      setLoading(false);
    }
  };

  const handleSwitch = async (membershipId: string) => {
    setLoading(true);
    await fetch("/api/condos/switch", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ membershipId }),
    });
    router.push("/app");
    router.refresh();
  };

  const handleSignOut = async () => {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  };

  const handleCopyCode = (value: string) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-republic-code relative flex min-h-screen w-full flex-col justify-between text-white">
      {/* Header */}
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-5 pt-6 sm:px-8">
        <Link
          href="/"
          className="font-[family-name:var(--font-instrument-serif)] italic text-[28px] leading-none text-white"
        >
          Republic.
        </Link>

        <div className="flex items-center gap-3">
          {existingMemberships.length > 0 && (
            <Link
              href="/app"
              className="rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-[12.5px] text-white transition hover:bg-white/20"
            >
              Ir para o App
            </Link>
          )}
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3.5 py-1.5 text-[12.5px] text-white/80 transition hover:bg-white/15 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sair
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-5 py-8 sm:px-8">
        {/* Created Celebration View */}
        {createdResult ? (
          <div className="glass-card w-full max-w-md rounded-[30px] p-7 text-center animate-screen-in">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-300/20 text-emerald-300">
              <Check className="h-7 w-7" />
            </div>
            <h1 className="mt-4 font-[family-name:var(--font-instrument-serif)] italic text-[40px] leading-none">
              Condomínio criado!
            </h1>
            <p className="mt-2 text-[14px] font-light text-white/80">
              {createdResult.name} | {createdResult.neighborhood}
            </p>

            <div className="mt-6 rounded-[22px] border border-white/30 bg-white/10 p-5">
              <p className="text-[11px] uppercase tracking-[0.2em] text-blue-200/80">
                Código exclusivo dos moradores
              </p>
              <p className="mt-2 font-mono text-[42px] font-semibold tracking-[0.18em] text-white">
                {createdResult.code}
              </p>
              <button
                type="button"
                onClick={() => handleCopyCode(createdResult.code)}
                className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white/20 px-4 py-1.5 text-[12px] font-medium text-white transition hover:bg-white/30"
              >
                <Copy className="h-3.5 w-3.5" />
                {copied ? "Código copiado!" : "Copiar código para enviar aos moradores"}
              </button>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <Link
                href="/admin"
                className="flex items-center justify-center gap-1.5 rounded-full bg-white py-3 text-[13.5px] font-semibold text-[#020856] transition hover:bg-blue-50"
              >
                Painel Síndico
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/app"
                className="flex items-center justify-center rounded-full border border-white/30 bg-white/10 py-3 text-[13.5px] font-medium text-white transition hover:bg-white/20"
              >
                Ver como Morador
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid w-full items-start gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            {/* Left Column: Mode Switcher + Join/Create */}
            <div className="mx-auto w-full max-w-[460px]">
              {/* Mode Toggle */}
              <div className="glass-pill mb-7 grid grid-cols-2 rounded-full p-1">
                <button
                  type="button"
                  onClick={() => {
                    setTab("join");
                    setError(null);
                  }}
                  className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-full py-2.5 text-[13px] font-medium transition ${
                    tab === "join"
                      ? "bg-white text-[#020856] shadow"
                      : "text-white/80 hover:text-white"
                  }`}
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  Entrar com código
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab("create");
                    setError(null);
                  }}
                  className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-full py-2.5 text-[13px] font-medium transition ${
                    tab === "create"
                      ? "bg-white text-[#020856] shadow"
                      : "text-white/80 hover:text-white"
                  }`}
                >
                  <PlusCircle className="h-3.5 w-3.5" />
                  Criar condomínio
                </button>
              </div>

              {tab === "join" ? (
                <form onSubmit={handleJoin} className="space-y-5">
                  <h1 className="text-[30px] font-light leading-[1.15] tracking-[-0.025em] sm:text-[34px]">
                    {firstName}, digite o cód.
                    <br />
                    do condomínio:
                  </h1>

                  {/* 6-slot Frosted Code Pill */}
                  <div className="glass-pill flex h-[74px] w-full items-center justify-center gap-3.5 rounded-full px-6">
                    {Array.from({ length: 6 }).map((_, index) => {
                      const char = code[index];
                      const isNext = index === code.length;
                      return (
                        <div
                          key={index}
                          className="flex w-8 flex-col items-center justify-end"
                        >
                          <span
                            className={`h-8 text-[28px] font-medium leading-none transition ${
                              char ? "text-white" : "text-transparent"
                            }`}
                          >
                            {char || "0"}
                          </span>
                          <span
                            className={`mt-1 h-[1.5px] w-7 rounded-full ${
                              char
                                ? "bg-white"
                                : isNext
                                  ? "animate-pulse bg-white/80"
                                  : "bg-white/35"
                            }`}
                          />
                        </div>
                      );
                    })}
                  </div>

                  {/* Unit input */}
                  <div>
                    <label className="mb-1.5 block text-[12px] font-light text-white/80">
                      Sua unidade / apartamento
                    </label>
                    <input
                      type="text"
                      required
                      value={unit}
                      onChange={(e) => setUnit(e.target.value)}
                      placeholder="Ex: Ap. 82 · Torre A"
                      className="w-full rounded-full border border-white/30 bg-white/10 px-5 py-3.5 text-[14.5px] text-white placeholder-white/50 outline-none backdrop-blur-md focus:border-white/75"
                    />
                  </div>

                  {error && (
                    <p className="rounded-[16px] border border-rose-300/45 bg-rose-500/20 px-4 py-2.5 text-[12.5px] text-rose-100">
                      {error}
                    </p>
                  )}

                  <div className="flex flex-col items-center gap-3 pt-1">
                    <button
                      type="submit"
                      disabled={loading}
                      className="glass-pill-bright flex h-[54px] w-full cursor-pointer items-center justify-center gap-2 rounded-full text-[19px] font-light text-white transition hover:border-white/70 hover:bg-white/25 disabled:opacity-60"
                    >
                      {loading ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                      ) : (
                        "Continuar"
                      )}
                    </button>

                    <Link
                      href="/simular"
                      className="text-[13px] font-light text-white/75 underline-offset-4 hover:text-white hover:underline"
                    >
                      simule o Republic sem código
                    </Link>
                  </div>
                </form>
              ) : (
                <form
                  onSubmit={handleCreate}
                  className="glass-card space-y-4 rounded-[28px] p-6"
                >
                  <div>
                    <h1 className="font-[family-name:var(--font-instrument-serif)] italic text-[36px] leading-none">
                      Novo condomínio
                    </h1>
                    <p className="mt-1 text-[12.5px] font-light text-white/75">
                      Você será registrado como Síndico e receberá um código de 6
                      dígitos para seus moradores.
                    </p>
                  </div>

                  <div>
                    <label className="mb-1 block text-[12px] text-white/80">
                      Nome do condomínio
                    </label>
                    <input
                      type="text"
                      required
                      value={condoName}
                      onChange={(e) => setCondoName(e.target.value)}
                      placeholder="Ex: Condomínio Jardim Sul"
                      className="w-full rounded-[15px] border border-white/25 bg-white/10 px-4 py-2.5 text-[14px] text-white placeholder-white/50 outline-none focus:border-white/70"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-[12px] text-white/80">
                        Bairro
                      </label>
                      <input
                        type="text"
                        required
                        value={neighborhood}
                        onChange={(e) => setNeighborhood(e.target.value)}
                        placeholder="Ex: Morumbí"
                        className="w-full rounded-[15px] border border-white/25 bg-white/10 px-4 py-2.5 text-[14px] text-white placeholder-white/50 outline-none focus:border-white/70"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[12px] text-white/80">
                        Cidade
                      </label>
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="São Paulo - SP"
                        className="w-full rounded-[15px] border border-white/25 bg-white/10 px-4 py-2.5 text-[14px] text-white placeholder-white/50 outline-none focus:border-white/70"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-[12px] text-white/80">
                      Sua unidade
                    </label>
                    <input
                      type="text"
                      required
                      value={syndicUnit}
                      onChange={(e) => setSyndicUnit(e.target.value)}
                      placeholder="Ex: Ap. 41 (Síndico)"
                      className="w-full rounded-[15px] border border-white/25 bg-white/10 px-4 py-2.5 text-[14px] text-white placeholder-white/50 outline-none focus:border-white/70"
                    />
                  </div>

                  {error && (
                    <p className="rounded-[14px] border border-rose-300/45 bg-rose-500/20 px-3.5 py-2 text-[12.5px] text-rose-100">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-white py-3.5 text-[14.5px] font-semibold text-[#020856] transition hover:bg-blue-50 disabled:opacity-60"
                  >
                    {loading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      "Criar e gerar código de 6 dígitos"
                    )}
                  </button>
                </form>
              )}
            </div>

            {/* Right Column: Signature Frosted Keypad (Join mode) + Existing Condos */}
            <div className="mx-auto w-full max-w-[380px] space-y-5">
              {tab === "join" && (
                <div className="glass-keypad rounded-[30px] p-4 shadow-[0_24px_60px_rgba(0,2,50,0.45)]">
                  <div className="grid grid-cols-3 gap-2.5">
                    {KEYS.map((digit) => (
                      <button
                        key={digit}
                        type="button"
                        onClick={() => appendDigit(digit)}
                        className="glass-key flex h-[54px] cursor-pointer items-center justify-center rounded-[14px] text-[20px] font-medium text-[#070d52]"
                      >
                        {digit}
                      </button>
                    ))}
                    <div />
                    <button
                      type="button"
                      onClick={() => appendDigit("0")}
                      className="glass-key flex h-[54px] cursor-pointer items-center justify-center rounded-[14px] text-[20px] font-medium text-[#070d52]"
                    >
                      0
                    </button>
                    <button
                      type="button"
                      onClick={removeDigit}
                      className="flex h-[54px] cursor-pointer items-center justify-center gap-1.5 rounded-[14px] text-[14px] font-medium text-[#070d52]/90 transition hover:bg-white/40 active:scale-95"
                    >
                      <span>apagar</span>
                      <Delete className="h-4 w-4 stroke-[1.8]" />
                    </button>
                  </div>
                </div>
              )}

              {existingMemberships.length > 0 && (
                <div className="glass-card rounded-[24px] p-5">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-blue-200/80">
                    Seus condomínios vinculados
                  </p>
                  <div className="mt-3 space-y-2">
                    {existingMemberships.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => handleSwitch(m.id)}
                        className="flex w-full cursor-pointer items-center justify-between rounded-[16px] border border-white/20 bg-white/10 p-3 text-left transition hover:border-white/50 hover:bg-white/15"
                      >
                        <div>
                          <p className="flex items-center gap-1.5 text-[13.5px] font-medium text-white">
                            <Building2 className="h-3.5 w-3.5 text-blue-200" />
                            {m.condo.name}
                          </p>
                          <p className="text-[11.5px] text-white/65">
                            {m.condo.neighborhood} · {m.unit} · cód.{" "}
                            <span className="font-mono text-white">
                              {m.condo.code}
                            </span>
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 text-white/70" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
