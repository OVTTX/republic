"use client";

import React, { useEffect, useState } from "react";
import { ChevronLeft, Delete } from "lucide-react";
import { DEMO_CONDO_CODE } from "@/data/republicData";

interface CondoCodeScreenProps {
  userName: string;
  onSubmitCode: (code: string) => void;
  onBack: () => void;
}

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

export function CondoCodeScreen({
  userName,
  onSubmitCode,
  onBack,
}: CondoCodeScreenProps) {
  const [code, setCode] = useState("");
  const [shaking, setShaking] = useState(false);
  const [simulating, setSimulating] = useState(false);

  const appendDigit = (digit: string) => {
    if (simulating) return;
    setCode((prev) => (prev.length < 6 ? prev + digit : prev));
  };

  const removeDigit = () => {
    if (simulating) return;
    setCode((prev) => prev.slice(0, -1));
  };

  const handleSubmit = () => {
    if (code.length < 6) {
      setShaking(true);
      setTimeout(() => setShaking(false), 420);
      return;
    }
    onSubmitCode(code);
  };

  const handleSimulate = () => {
    if (simulating) return;
    setSimulating(true);
    setCode("");
    DEMO_CONDO_CODE.split("").forEach((digit, idx) => {
      setTimeout(() => {
        setCode((prev) => prev + digit);
      }, 65 * (idx + 1));
    });
    setTimeout(() => {
      setSimulating(false);
      onSubmitCode(DEMO_CONDO_CODE);
    }, 620);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= "0" && e.key <= "9") {
        appendDigit(e.key);
      } else if (e.key === "Backspace") {
        removeDigit();
      } else if (e.key === "Enter") {
        if (code.length === 6) {
          onSubmitCode(code);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [code, simulating, onSubmitCode]);

  return (
    <div className="bg-republic-code relative flex h-full w-full flex-col justify-between overflow-hidden text-white animate-screen-in">
      {/* Top Content Area */}
      <div className="flex flex-1 flex-col px-7 pt-9">
        {/* Blurred Luminous Republic Header Badge */}
        <div className="mx-auto mb-9 flex items-center justify-center">
          <div className="h-6 w-28 rounded-full bg-white/30 blur-[8px]" />
        </div>

        {/* Prompt */}
        <h2 className="text-[27px] font-light leading-[1.16] tracking-[-0.025em] text-white">
          {userName}, digite o cód.
          <br />
          do condomínio:
        </h2>

        {/* 6-slot Frosted Code Pill */}
        <div className="mt-7 flex flex-col items-center">
          <div
            className={`glass-pill flex h-[68px] w-full max-w-[276px] items-center justify-center gap-3 rounded-full px-6 transition-transform ${
              shaking ? "translate-x-1.5 border-rose-300/70" : ""
            }`}
          >
            {Array.from({ length: 6 }).map((_, index) => {
              const char = code[index];
              const isNext = index === code.length;
              return (
                <div
                  key={index}
                  className="flex w-7 flex-col items-center justify-end"
                >
                  <span
                    className={`h-7 text-[24px] font-medium leading-none tracking-tight transition-all ${
                      char
                        ? "scale-100 text-white"
                        : "scale-90 text-transparent"
                    }`}
                  >
                    {char || "0"}
                  </span>
                  <span
                    className={`mt-1 h-[1.5px] w-6 rounded-full transition-colors ${
                      char
                        ? "bg-white/90"
                        : isNext
                          ? "animate-pulse bg-white/75"
                          : "bg-white/40"
                    }`}
                  />
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleSimulate}
            className="mt-3 cursor-pointer text-[13px] font-light tracking-[-0.01em] text-white/80 underline-offset-4 transition hover:text-white hover:underline"
          >
            simule o Republic
          </button>
        </div>

        {/* Back & Continue Row */}
        <div className="mt-auto mb-5 flex items-center justify-center gap-3 pt-4">
          <button
            type="button"
            onClick={onBack}
            aria-label="Voltar"
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-white/85 transition hover:bg-white/10 hover:text-white active:scale-95"
          >
            <ChevronLeft className="h-7 w-7 stroke-[1.6]" />
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            className={`glass-pill h-[54px] min-w-[216px] cursor-pointer rounded-full px-8 text-[22px] font-light tracking-[-0.02em] transition-all duration-200 ${
              code.length === 6
                ? "border-white/70 bg-white/25 text-white shadow-[0_0_28px_rgba(90,130,255,0.45)] hover:bg-white/30 active:scale-[0.98]"
                : "text-white/85 hover:border-white/45"
            }`}
          >
            Continuar
          </button>
        </div>
      </div>

      {/* Custom Frosted Glass Numeric Keypad */}
      <div className="glass-keypad relative z-20 rounded-t-[28px] px-4 pb-6 pt-4">
        <div className="grid grid-cols-3 gap-2.5">
          {KEYS.map((digit) => (
            <button
              key={digit}
              type="button"
              onClick={() => appendDigit(digit)}
              className="glass-key flex h-[48px] cursor-pointer items-center justify-center rounded-[12px] text-[18px] font-medium text-[#070d52]"
            >
              {digit}
            </button>
          ))}

          {/* Bottom row: empty spacer, 0, apagar */}
          <div />
          <button
            type="button"
            onClick={() => appendDigit("0")}
            className="glass-key flex h-[48px] cursor-pointer items-center justify-center rounded-[12px] text-[18px] font-medium text-[#070d52]"
          >
            0
          </button>
          <button
            type="button"
            onClick={removeDigit}
            className="flex h-[48px] cursor-pointer items-center justify-center gap-1.5 rounded-[12px] text-[14px] font-medium text-[#070d52]/90 transition hover:bg-white/35 active:scale-95"
          >
            <span>apagar</span>
            <Delete className="h-4 w-4 stroke-[1.8]" />
          </button>
        </div>
      </div>
    </div>
  );
}
