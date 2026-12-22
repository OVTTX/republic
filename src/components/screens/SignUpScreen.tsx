"use client";

import React, { useState } from "react";
import { ChevronLeft } from "lucide-react";

interface SignUpScreenProps {
  defaultName: string;
  onSelectProvider: (provider: "Email", name: string) => void;
  onBack: () => void;
}

export function SignUpScreen({
  defaultName,
  onSelectProvider,
  onBack,
}: SignUpScreenProps) {
  const [name, setName] = useState(defaultName);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = name.trim() || "Vitor";
    onSelectProvider("Email", cleaned);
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

      {/* Clean Name + Email-style Continue Pill */}
      <form
        onSubmit={handleSubmit}
        className="relative z-20 mt-8 flex w-full max-w-[260px] flex-col items-center gap-3.5"
      >
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={24}
          placeholder="Seu nome"
          className="glass-pill-bright h-[52px] w-full rounded-full px-5 text-center text-[17px] font-normal text-white placeholder-white/65 outline-none focus:border-white/75"
        />

        <button
          type="submit"
          className="flex h-[52px] w-full cursor-pointer items-center justify-center rounded-full bg-white text-[18px] font-semibold tracking-[-0.02em] text-[#020856] transition-all duration-200 hover:scale-[1.02] hover:bg-blue-50 active:scale-[0.98]"
        >
          Continuar
        </button>
      </form>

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
