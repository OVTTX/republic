"use client";

import React, { useState } from "react";
import { ChevronLeft } from "lucide-react";

interface SignUpScreenProps {
  defaultName: string;
  onSelectProvider: (provider: "Google" | "Apple", name: string) => void;
  onBack: () => void;
}

export function SignUpScreen({
  defaultName,
  onSelectProvider,
  onBack,
}: SignUpScreenProps) {
  const [name, setName] = useState(defaultName);
  const [editingName, setEditingName] = useState(false);

  const handleContinue = (provider: "Google" | "Apple") => {
    const cleaned = name.trim() || "Vitor";
    onSelectProvider(provider, cleaned);
  };

  return (
    <div className="bg-republic-signup relative flex h-full w-full flex-col items-center justify-between overflow-hidden px-7 pt-10 text-white animate-screen-in">
      {/* Subtle back control */}
      <button
        type="button"
        onClick={onBack}
        aria-label="Voltar"
        className="absolute left-5 top-10 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-white/75 transition hover:bg-white/15 hover:text-white"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>

      {/* Top Heading */}
      <div className="relative z-10 mt-1 text-center">
        <h2 className="text-[24px] font-light tracking-[-0.02em] text-white">
          Cadastre-se
        </h2>
      </div>

      {/* Stacked Google & Apple Glass Pills */}
      <div className="relative z-20 mt-8 flex w-full flex-col items-center gap-3.5">
        <button
          type="button"
          onClick={() => handleContinue("Google")}
          className="glass-pill-bright flex h-[54px] w-[206px] cursor-pointer items-center justify-center rounded-full text-[23px] font-semibold tracking-[-0.02em] text-white transition-all duration-200 hover:scale-[1.02] hover:border-white/65 active:scale-[0.98]"
        >
          Google
        </button>

        <button
          type="button"
          onClick={() => handleContinue("Apple")}
          className="glass-pill-bright flex h-[54px] w-[206px] cursor-pointer items-center justify-center rounded-full text-[23px] font-semibold tracking-[-0.02em] text-white transition-all duration-200 hover:scale-[1.02] hover:border-white/65 active:scale-[0.98]"
        >
          Apple
        </button>

        {/* Optional lightweight name customizer */}
        <div className="mt-1">
          {editingName ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setEditingName(false);
              }}
              className="flex items-center gap-2 rounded-full border border-white/35 bg-white/15 px-3 py-1 backdrop-blur-md"
            >
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={24}
                autoFocus
                placeholder="Seu nome"
                className="w-28 bg-transparent text-center text-[12px] text-white placeholder-white/60 outline-none"
              />
              <button
                type="submit"
                className="cursor-pointer rounded-full bg-white/25 px-2 py-0.5 text-[11px] font-medium text-white"
              >
                OK
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setEditingName(true)}
              className="cursor-pointer text-[11.5px] font-light text-white/70 transition hover:text-white"
            >
              Entrando como <span className="font-medium text-white">{name || "Vitor"}</span> · alterar
            </button>
          )}
        </div>
      </div>

      {/* Signature Angled iPhone 16 Pro Hardware Preview */}
      <div className="pointer-events-none relative z-10 mt-auto -mb-14 flex w-full justify-center pt-5">
        <div
          className="relative h-[340px] w-[248px] rounded-[46px] p-[9px] shadow-[0_26px_60px_rgba(0,0,40,0.68)]"
          style={{
            transform: "perspective(850px) rotateY(-12deg) rotateZ(4deg)",
            background:
              "linear-gradient(140deg, #4b505f 0%, #171920 18%, #07080b 52%, #2f333f 84%, #111218 100%)",
          }}
        >
          {/* Metallic titanium side buttons */}
          <div className="absolute -left-[3px] top-[76px] h-7 w-[3px] rounded-l bg-zinc-500/80" />
          <div className="absolute -left-[3px] top-[116px] h-12 w-[3px] rounded-l bg-zinc-500/80" />
          <div className="absolute -left-[3px] top-[174px] h-12 w-[3px] rounded-l bg-zinc-500/80" />
          <div className="absolute -right-[3px] top-[128px] h-16 w-[3px] rounded-r bg-zinc-500/80" />

          {/* Inner Screen */}
          <div className="relative h-full w-full overflow-hidden rounded-[38px] bg-gradient-to-b from-[#0414ff] via-[#010ce0] to-[#00059c] px-5 pt-4">
            {/* Dynamic Island */}
            <div className="mx-auto mb-5 h-[22px] w-[76px] rounded-full bg-black shadow-inner" />

            {/* Editorial Typography inside iPhone */}
            <div className="font-[family-name:var(--font-instrument-serif)] italic text-[56px] leading-[0.9] tracking-[-0.03em] text-white">
              <span className="block">Republic.</span>
              <span className="block">Prédio</span>
              <span className="block">Condô.</span>
            </div>

            {/* Subtle glass screen glare */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.06] to-white/[0.14]" />
          </div>
        </div>
      </div>
    </div>
  );
}
