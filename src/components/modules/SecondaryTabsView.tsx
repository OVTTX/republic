"use client";

import React, { useState } from "react";
import {
  AtSign,
  CheckCheck,
  Home,
  Mail,
  Megaphone,
  Package,
  Send,
  Sparkles,
} from "lucide-react";
import type { BottomTabId, ModuleId, RepublicState } from "@/types/republic";

interface SecondaryTabsProps {
  tab: Exclude<BottomTabId, "home">;
  state: RepublicState;
  onSelectTab: (tab: BottomTabId) => void;
  onOpenModule: (module: ModuleId) => void;
  onSendMessage: (recipient: string, text: string) => void;
  onClearInbox: () => void;
  onMarkMessageRead: (id: string) => void;
  onPickupPackage: (id: string) => void;
}

export function SecondaryTabsView({
  tab,
  state,
  onSelectTab,
  onOpenModule,
  onSendMessage,
  onClearInbox,
  onMarkMessageRead,
  onPickupPackage,
}: SecondaryTabsProps) {
  const [recipient, setRecipient] = useState("Portaria 24h");
  const [draft, setDraft] = useState("");

  const unreadInbox = state.inbox.filter((m) => m.unread).length;
  const pendingPackages = state.packages.filter((p) => !p.pickedUp);
  const unreadNotices = state.notices.filter((n) => !n.read);

  return (
    <div className="bg-republic-dashboard relative flex h-full w-full flex-col overflow-hidden text-white animate-screen-in">
      <div className="republic-scroll flex-1 overflow-y-auto px-6 pb-24 pt-9">
        {tab === "inbox" ? (
          <>
            <div className="flex items-end justify-between gap-2">
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-blue-200/75">
                  Comunicação direta
                </p>
                <h1 className="font-[family-name:var(--font-instrument-serif)] italic text-[38px] leading-none text-white">
                  inbox
                </h1>
              </div>

              {state.inbox.length > 0 && (
                <button
                  type="button"
                  onClick={onClearInbox}
                  className="flex cursor-pointer items-center gap-1 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-[11.5px] text-white/85 transition hover:bg-white/20"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  Limpar inbox
                </button>
              )}
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!draft.trim()) return;
                onSendMessage(recipient, draft.trim());
                setDraft("");
              }}
              className="glass-card mt-4 space-y-2.5 rounded-[22px] p-4"
            >
              <div className="flex items-center gap-2">
                {["Portaria 24h", "Síndico (Ap. 41)", "Zeladoria"].map(
                  (target) => (
                    <button
                      key={target}
                      type="button"
                      onClick={() => setRecipient(target)}
                      className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] transition ${
                        recipient === target
                          ? "bg-white font-semibold text-[#020856]"
                          : "border border-white/25 bg-white/10 text-white/80 hover:bg-white/20"
                      }`}
                    >
                      {target}
                    </button>
                  )
                )}
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={`Escrever para ${recipient}...`}
                  className="flex-1 rounded-full border border-white/25 bg-white/10 px-3.5 py-2 text-[12.5px] text-white placeholder-white/55 outline-none focus:border-white/60"
                />
                <button
                  type="submit"
                  aria-label="Enviar mensagem"
                  className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white text-[#020856] transition hover:bg-blue-50 active:scale-95"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </form>

            {/* Messages list or Clean state */}
            <div className="mt-4 space-y-2.5">
              {state.inbox.length === 0 ? (
                <div className="glass-card flex flex-col items-center rounded-[22px] px-5 py-10 text-center">
                  <Sparkles className="h-8 w-8 text-blue-200/85 stroke-[1.5]" />
                  <h2 className="mt-3 font-[family-name:var(--font-cormorant)] text-[22px] text-white">
                    Sua inbox está limpa!
                  </h2>
                  <p className="mt-1 max-w-[240px] text-[12.5px] font-light text-white/70">
                    Nenhuma pendência no momento. Envie uma mensagem acima para
                    falar diretamente com a portaria ou o síndico.
                  </p>
                </div>
              ) : (
                state.inbox.map((msg) => (
                  <button
                    key={msg.id}
                    type="button"
                    onClick={() => onMarkMessageRead(msg.id)}
                    className="glass-card block w-full cursor-pointer rounded-[20px] p-4 text-left transition hover:border-white/50"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13.5px] font-medium text-white">
                        {msg.from}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-white/60">
                          {msg.time}
                        </span>
                        {msg.unread && (
                          <span className="h-2 w-2 rounded-full bg-sky-300" />
                        )}
                      </div>
                    </div>
                    <p className="mt-0.5 text-[11px] text-blue-200/80">
                      {msg.role}
                    </p>
                    <p className="mt-1.5 text-[12.5px] font-light leading-relaxed text-white/85">
                      {msg.body}
                    </p>
                  </button>
                ))
              )}
            </div>
          </>
        ) : (
          <>
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-blue-200/75">
                Correspondência e comunicados
              </p>
              <h1 className="font-[family-name:var(--font-instrument-serif)] italic text-[38px] leading-none text-white">
                Central Postal
              </h1>
            </div>

            {/* Pending Packages */}
            <section className="mt-5 space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-1.5 font-[family-name:var(--font-cormorant)] text-[17px] text-white">
                  <Package className="h-4 w-4 text-blue-200" />
                  Encomendas aguardando ({pendingPackages.length})
                </h2>
                <button
                  type="button"
                  onClick={() => onOpenModule("packages")}
                  className="cursor-pointer text-[11.5px] text-blue-200 hover:underline"
                >
                  ver todas
                </button>
              </div>

              {pendingPackages.length === 0 ? (
                <div className="glass-card rounded-[18px] p-4 text-[12.5px] font-light text-white/75">
                  Nenhuma encomenda pendente na portaria.
                </div>
              ) : (
                pendingPackages.map((pkg) => (
                  <div
                    key={pkg.id}
                    className="glass-card flex items-center justify-between gap-3 rounded-[18px] p-3.5"
                  >
                    <div>
                      <p className="text-[13.5px] font-medium text-white">
                        {pkg.carrier}
                      </p>
                      <p className="text-[11.5px] text-white/70">
                        {pkg.arrivedAt} ·{" "}
                        <span className="font-mono text-white">
                          {pkg.pickupCode}
                        </span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onPickupPackage(pkg.id)}
                      className="cursor-pointer rounded-full bg-white px-3 py-1.5 text-[11px] font-semibold text-[#020856]"
                    >
                      Retirar
                    </button>
                  </div>
                ))
              )}
            </section>

            {/* Unread Notices */}
            <section className="mt-5 space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-1.5 font-[family-name:var(--font-cormorant)] text-[17px] text-white">
                  <Megaphone className="h-4 w-4 text-blue-200" />
                  Avisos recentes ({unreadNotices.length} novos)
                </h2>
                <button
                  type="button"
                  onClick={() => onOpenModule("notices")}
                  className="cursor-pointer text-[11.5px] text-blue-200 hover:underline"
                >
                  abrir mural
                </button>
              </div>

              {state.notices.slice(0, 2).map((notice) => (
                <button
                  key={notice.id}
                  type="button"
                  onClick={() => onOpenModule("notices")}
                  className="glass-card block w-full cursor-pointer rounded-[18px] p-3.5 text-left transition hover:border-white/50"
                >
                  <div className="flex items-center justify-between text-[11px] text-blue-200">
                    <span>{notice.category}</span>
                    <span>{notice.date}</span>
                  </div>
                  <p className="mt-1 text-[13.5px] font-medium text-white">
                    {notice.title}
                  </p>
                </button>
              ))}
            </section>
          </>
        )}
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
              tab === "inbox"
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
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-white/80 transition hover:bg-white/10 hover:text-white"
          >
            <Home className="h-[22px] w-[22px] stroke-[1.7]" />
          </button>

          <button
            type="button"
            onClick={() => onSelectTab("mail")}
            aria-label="Central de avisos e encomendas"
            className={`relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition ${
              tab === "mail"
                ? "bg-white/22 text-white shadow-inner"
                : "text-white/80 hover:bg-white/10 hover:text-white"
            }`}
          >
            <Mail className="h-[22px] w-[22px] stroke-[1.7]" />
            {(pendingPackages.length > 0 || unreadNotices.length > 0) && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-white" />
            )}
          </button>
        </div>
      </nav>
    </div>
  );
}
