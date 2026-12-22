"use client";

import React from "react";

interface SplashScreenProps {
  onStart: () => void;
  onQuickDemo: () => void;
}

export function SplashScreen({ onStart, onQuickDemo }: SplashScreenProps) {
  return (
    <div className="bg-republic-splash relative flex h-full w-full flex-col justify-between overflow-hidden px-7 pb-9 pt-14 text-white animate-screen-in">
      {/* Ambient architectural light */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-blue-500/20 blur-[90px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-indigo-500/25 blur-[85px]"
      />

      {/* Editorial Display Title */}
      <div className="relative z-10 mt-4">
        <h1 className="font-[family-name:var(--font-instrument-serif)] italic text-[74px] leading-[0.9] tracking-[-0.03em] text-white drop-shadow-[0_6px_24px_rgba(0,0,0,0.28)] sm:text-[78px]">
          <span className="block">Republic.</span>
          <span className="block">Prédio</span>
          <span className="block">Condô.</span>
        </h1>

        {/* Manifesto with left hairline accent */}
        <div className="mt-10 border-l-[1.5px] border-white/75 pl-4">
          <p className="max-w-[235px] text-[18px] font-light italic leading-[1.32] tracking-[-0.01em] text-white/90">
            Transforme seu condomínio num{" "}
            <strong className="font-semibold text-white">
              país desenvolvido e organizado.
            </strong>
          </p>
        </div>
      </div>

      {/* Primary Glass CTA */}
      <div className="relative z-10 flex flex-col items-center gap-3">
        <button
          type="button"
          onClick={onStart}
          className="glass-pill group relative w-full cursor-pointer overflow-hidden rounded-full py-4 text-[21px] font-light tracking-[-0.015em] text-white transition-all duration-200 hover:border-white/55 hover:bg-white/15 active:scale-[0.985]"
        >
          <span className="relative z-10">Cadastre-se</span>
        </button>

        <button
          type="button"
          onClick={onQuickDemo}
          className="cursor-pointer py-1 text-[12px] font-light tracking-wide text-white/60 transition-colors hover:text-white/95"
        >
          ou simule o Republic agora
        </button>
      </div>
    </div>
  );
}
