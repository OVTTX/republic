"use client";

import React from "react";
import { AtSign, Check, Home, Mail } from "lucide-react";
import type { BottomTabId, ModuleId, RepublicState } from "@/types/republic";

interface DashboardScreenProps {
  state: RepublicState;
  activeTab: BottomTabId;
  onSelectTab: (tab: BottomTabId) => void;
  onOpenModule: (module: ModuleId) => void;
  onToggleRemindAll: () => void;
}

export function DashboardScreen({
  state,
  activeTab,
  onSelectTab,
  onOpenModule,
  onToggleRemindAll,
}: DashboardScreenProps) {
  const unreadInbox = state.inbox.filter((m) => m.unread).length;
  const pendingPackages = state.packages.filter((p) => !p.pickedUp).length;
  const unreadNotices = state.notices.filter((n) => !n.read).length;
  const allReminded = state.events.every((e) => e.reminded);

  const actions: Array<{
    id: ModuleId;
    label: string;
    badge?: number;
  }> = [
    { id: "authorize", label: "autorizar\npessoas" },
    { id: "facial", label: "Cadastro\nfacial" },
    { id: "packages", label: "Encomen-\ndas", badge: pendingPackages },
    { id: "notices", label: "Avisos", badge: unreadNotices },
    { id: "occurrences", label: "Suas\nocorrências" },
    { id: "rules", label: "Normas e\nregras" },
  ];

  return (
    <div className="bg-republic-dashboard relative flex h-full w-full flex-col overflow-hidden text-white animate-screen-in">
      {/* Scrollable Dashboard Content */}
      <div className="republic-scroll flex-1 overflow-y-auto px-6 pb-24 pt-8">
        {/* Top Blurred Luminous Header Pill (Opens Profile / Condo Settings) */}
        <div className="mb-6 flex justify-center">
          <button
            type="button"
            onClick={() => onOpenModule("profile")}
            title="Configurações do perfil e condomínio"
            className="group relative flex cursor-pointer items-center justify-center rounded-full px-6 py-1.5 transition"
          >
            <span className="h-5 w-24 rounded-full bg-white/30 blur-[7px] transition-all group-hover:bg-white/45 group-hover:blur-[5px]" />
            <span className="pointer-events-none absolute font-[family-name:var(--font-instrument-serif)] italic text-[13px] tracking-wide text-white/0 transition-all group-hover:text-white/90">
              Republic.
            </span>
          </button>
        </div>

        {/* Welcome Greeting */}
        <h1 className="text-[23px] font-medium leading-[1.15] tracking-[-0.025em] text-white">
          Seja bem-vindo,
          <br />
          {state.userName}.
        </h1>

        {/* Condo Identity + Inbox Split Row */}
        <div className="mt-4 grid grid-cols-[1fr_118px] items-stretch gap-3">
          <button
            type="button"
            onClick={() => onOpenModule("profile")}
            className="flex cursor-pointer flex-col justify-between py-0.5 text-left transition hover:opacity-90"
          >
            <div className="text-[19px] font-light leading-[1.2] tracking-[-0.02em] text-white/95">
              {state.condo.name} |
              <br />
              {state.condo.neighborhood}
            </div>
            <span className="mt-2 text-[11px] font-light tracking-wide text-white/55">
              {state.condo.unit}
            </span>
          </button>

          {/* Inbox Glass Card */}
          <button
            type="button"
            onClick={() => onSelectTab("inbox")}
            className="glass-card group relative flex min-h-[108px] cursor-pointer flex-col justify-between rounded-[20px] p-3 text-left transition duration-200 hover:border-white/55 active:scale-[0.98]"
          >
            <div className="flex items-center justify-between">
              <span className="font-[family-name:var(--font-cormorant)] text-[15px] leading-none text-white/95">
                inbox
              </span>
              {unreadInbox > 0 && (
                <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-white px-1 text-[10px] font-semibold text-[#020755]">
                  {unreadInbox}
                </span>
              )}
            </div>

            <p className="text-center font-[family-name:var(--font-cormorant)] text-[10.5px] leading-tight text-white/90">
              {unreadInbox === 0
                ? "Sua inbox está limpa!"
                : unreadInbox === 1
                  ? "1 nova mensagem"
                  : `${unreadInbox} novas mensagens`}
            </p>
          </button>
        </div>

        {/* Próximos eventos Card */}
        <section className="glass-card mt-4 rounded-[22px] p-3.5">
          <h2 className="font-[family-name:var(--font-cormorant)] text-[15.5px] font-medium tracking-[0.01em] text-white/95">
            Próximos eventos
          </h2>

          <ul className="mt-2 space-y-1.5 font-[family-name:var(--font-cormorant)] text-[13.5px] leading-[1.3] text-white/95">
            {state.events.map((event) => (
              <li key={event.id} className="flex items-start gap-1.5">
                <span className="text-white/75">|</span>
                <span className="line-clamp-2">{event.title}</span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onToggleRemindAll}
              className={`flex h-[32px] cursor-pointer items-center gap-1.5 rounded-full px-4 font-[family-name:var(--font-cormorant)] text-[15px] font-medium transition-all active:scale-95 ${
                allReminded
                  ? "bg-blue-200 text-[#020755] shadow-[0_0_18px_rgba(170,205,255,0.45)]"
                  : "bg-[#e3e5ef] text-[#050838] hover:bg-white"
              }`}
            >
              {allReminded && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
              <span>{allReminded ? "Lembrado" : "Lembrar-me"}</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenModule("events")}
              className="flex h-[32px] cursor-pointer items-center justify-center rounded-full bg-white px-4 font-[family-name:var(--font-cormorant)] text-[15px] font-medium text-[#050838] transition hover:bg-blue-50 active:scale-95"
            >
              mais
            </button>
          </div>
        </section>

        {/* Seu Republic Grid Card */}
        <section className="glass-card relative mt-4 rounded-[22px] px-3.5 pb-10 pt-3.5">
          <h2 className="text-center font-[family-name:var(--font-cormorant)] text-[16px] font-medium tracking-[0.01em] text-white/95">
            Seu Republic
          </h2>

          <div className="mt-3.5 grid grid-cols-3 gap-2.5">
            {actions.map((action) => (
              <button
                key={action.id}
                type="button"
                onClick={() => onOpenModule(action.id)}
                className="glass-chip relative flex h-[50px] cursor-pointer items-center justify-center rounded-[18px] px-2 text-center font-[family-name:var(--font-cormorant)] text-[13px] font-medium leading-[1.08] text-white"
              >
                <span className="whitespace-pre-line">{action.label}</span>
                {action.badge ? (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-white px-1 font-sans text-[9.5px] font-bold text-[#020856] shadow">
                    {action.badge}
                  </span>
                ) : null}
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Floating Bottom Glass Navigation Pill */}
      <nav
        aria-label="Navegação principal"
        className="pointer-events-none absolute inset-x-0 bottom-5 z-30 flex justify-center"
      >
        <div className="glass-dock pointer-events-auto flex items-center gap-3 rounded-full px-4 py-2">
          <button
            type="button"
            onClick={() => onSelectTab("inbox")}
            aria-label="Inbox e mensagens"
            className={`relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition ${
              activeTab === "inbox"
                ? "bg-white/22 text-white shadow-inner"
                : "text-white/80 hover:bg-white/10 hover:text-white"
            }`}
          >
            <AtSign className="h-[22px] w-[22px] stroke-[1.7]" />
            {unreadInbox > 0 && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-sky-300" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onSelectTab("home")}
            aria-label="Início"
            className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition ${
              activeTab === "home"
                ? "bg-white/22 text-white shadow-inner"
                : "text-white/80 hover:bg-white/10 hover:text-white"
            }`}
          >
            <Home className="h-[22px] w-[22px] stroke-[1.7]" />
          </button>

          <button
            type="button"
            onClick={() => onSelectTab("mail")}
            aria-label="Central de avisos e encomendas"
            className={`relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition ${
              activeTab === "mail"
                ? "bg-white/22 text-white shadow-inner"
                : "text-white/80 hover:bg-white/10 hover:text-white"
            }`}
          >
            <Mail className="h-[22px] w-[22px] stroke-[1.7]" />
            {(pendingPackages > 0 || unreadNotices > 0) && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-white" />
            )}
          </button>
        </div>
      </nav>
    </div>
  );
}
