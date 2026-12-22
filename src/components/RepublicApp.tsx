"use client";

import React, { useEffect, useState } from "react";
import {
  DEMO_CONDO_CODE,
  INITIAL_REPUBLIC_STATE,
  KNOWN_CONDOS,
} from "@/data/republicData";
import type {
  AuthorizedPerson,
  BottomTabId,
  ModuleId,
  OccurrenceItem,
  RepublicState,
} from "@/types/republic";
import { SplashScreen } from "@/components/screens/SplashScreen";
import { SignUpScreen } from "@/components/screens/SignUpScreen";
import { CondoCodeScreen } from "@/components/screens/CondoCodeScreen";
import { DashboardScreen } from "@/components/screens/DashboardScreen";
import { FeatureSheet } from "@/components/modules/FeatureSheet";
import { SecondaryTabsView } from "@/components/modules/SecondaryTabsView";

const STORAGE_KEY = "republic-app-state-v1";

export function RepublicApp() {
  const [state, setState] = useState<RepublicState>(INITIAL_REPUBLIC_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [activeTab, setActiveTab] = useState<BottomTabId>("home");
  const [activeModule, setActiveModule] = useState<ModuleId>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<RepublicState>;
        setState((prev) => ({ ...prev, ...parsed }));
      }
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
  }, [state, hydrated]);

  const showToast = (message: string) => {
    setToast(message);
    window.clearTimeout((showToast as { t?: number }).t);
    (showToast as { t?: number }).t = window.setTimeout(() => {
      setToast(null);
    }, 2600);
  };

  const handleSelectProvider = (provider: "Google" | "Apple", name: string) => {
    setState((prev) => ({
      ...prev,
      provider,
      userName: name,
      screen: "code",
    }));
  };

  const handleSubmitCode = (code: string) => {
    const matched = KNOWN_CONDOS[code] ?? {
      code,
      name: "Condomínio Jardim Sul",
      neighborhood: "Morumbí",
      unit: "Ap. 82 · Torre A",
      syndic: "Ap. 41 (Síndico)",
    };

    setState((prev) => ({
      ...prev,
      condo: matched,
      screen: "home",
    }));
    setActiveTab("home");
    showToast(`Conectado ao ${matched.name}`);
  };

  const handleQuickDemo = () => {
    setState((prev) => ({
      ...prev,
      condo: KNOWN_CONDOS[DEMO_CONDO_CODE],
      screen: "home",
    }));
    setActiveTab("home");
    showToast("Simulação ativa · Condomínio Jardim Sul");
  };

  const handleToggleRemindAll = () => {
    const allReminded = state.events.every((e) => e.reminded);
    setState((prev) => ({
      ...prev,
      events: prev.events.map((e) => ({ ...e, reminded: !allReminded })),
    }));
    showToast(
      allReminded
        ? "Lembretes dos eventos removidos"
        : "Você será lembrado dos próximos eventos!"
    );
  };

  const handleToggleEventReminder = (eventId: string) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.map((e) =>
        e.id === eventId ? { ...e, reminded: !e.reminded } : e
      ),
    }));
    showToast("Lembrete atualizado");
  };

  const handleToggleEventRsvp = (eventId: string) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.map((e) =>
        e.id === eventId ? { ...e, rsvp: !e.rsvp } : e
      ),
    }));
    showToast("Presença atualizada");
  };

  const handleAddAuthorizedPerson = (
    person: Omit<AuthorizedPerson, "id" | "pin" | "active">
  ) => {
    const partA = Math.floor(100 + Math.random() * 900);
    const partB = Math.floor(100 + Math.random() * 900);
    const newItem: AuthorizedPerson = {
      ...person,
      id: `auth-${Date.now()}`,
      pin: `${partA}-${partB}`,
      active: true,
    };
    setState((prev) => ({
      ...prev,
      authorizedPeople: [newItem, ...prev.authorizedPeople],
    }));
    showToast(`Passe criado para ${person.name}`);
  };

  const handleRevokeAuthorizedPerson = (id: string) => {
    setState((prev) => ({
      ...prev,
      authorizedPeople: prev.authorizedPeople.filter((p) => p.id !== id),
    }));
    showToast("Autorização revogada na portaria");
  };

  const handleCompleteFacial = (registered: boolean) => {
    const now = new Date().toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    });
    setState((prev) => ({
      ...prev,
      facialRegistered: registered,
      facialUpdatedAt: registered ? `hoje às ${now}` : null,
    }));
    showToast(
      registered
        ? "Cadastro facial ativado com sucesso!"
        : "Acesso facial pausado"
    );
  };

  const handlePickupPackage = (id: string) => {
    setState((prev) => ({
      ...prev,
      packages: prev.packages.map((p) =>
        p.id === id ? { ...p, pickedUp: true } : p
      ),
    }));
    showToast("Retirada confirmada na portaria");
  };

  const handleMarkNoticeRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notices: prev.notices.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    }));
  };

  const handleMarkAllNoticesRead = () => {
    setState((prev) => ({
      ...prev,
      notices: prev.notices.map((n) => ({ ...n, read: true })),
    }));
    showToast("Todos os avisos marcados como lidos");
  };

  const handleAddOccurrence = (
    occ: Omit<OccurrenceItem, "id" | "protocol" | "status" | "createdAt">
  ) => {
    const protocol = `#RP-${Math.floor(2100 + Math.random() * 7800)}`;
    const newOcc: OccurrenceItem = {
      ...occ,
      id: `occ-${Date.now()}`,
      protocol,
      status: "Aberta",
      createdAt: "Agora",
    };
    setState((prev) => ({
      ...prev,
      occurrences: [newOcc, ...prev.occurrences],
    }));
    showToast(`Ocorrência registrada (${protocol})`);
  };

  const handleSendMessage = (recipient: string, text: string) => {
    const now = new Date().toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    });
    const sentId = `msg-${Date.now()}`;
    setState((prev) => ({
      ...prev,
      inbox: [
        {
          id: sentId,
          from: recipient,
          role: "Resposta automática · Republic",
          preview: text,
          body: `Recebemos sua mensagem ("${text}"). Nossa equipe do ${prev.condo.name} já está acompanhando sua solicitação.`,
          time: now,
          unread: true,
        },
        ...prev.inbox,
      ],
    }));
    showToast(`Mensagem enviada para ${recipient}`);
  };

  const handleClearInbox = () => {
    setState((prev) => ({ ...prev, inbox: [] }));
    showToast("Sua inbox está limpa!");
  };

  const handleMarkMessageRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      inbox: prev.inbox.map((m) =>
        m.id === id ? { ...m, unread: false } : m
      ),
    }));
  };

  return (
    <main className="relative flex min-h-[100dvh] w-full items-center justify-center bg-[#010224] sm:px-6 sm:py-6">
      {/* Subtle Desktop Studio Background Aura */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 hidden overflow-hidden sm:block"
      >
        <div className="absolute left-1/2 top-1/2 h-[720px] w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#0718d8]/28 blur-[140px]" />
        <div className="absolute left-10 top-10 hidden items-center gap-2.5 lg:flex">
          <span className="font-[family-name:var(--font-instrument-serif)] italic text-[28px] tracking-tight text-white/90">
            Republic.
          </span>
          <span className="rounded-full border border-white/20 bg-white/5 px-2.5 py-0.5 text-[11px] font-light text-white/65">
            Prédio · Condô
          </span>
        </div>

        {/* Desktop quick screen switcher for effortless exploration */}
        <div className="pointer-events-auto absolute bottom-8 left-10 hidden flex-col gap-1.5 lg:flex">
          <p className="text-[10.5px] uppercase tracking-[0.2em] text-white/40">
            Fluxo do App
          </p>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "splash", label: "1. Início" },
                { id: "signup", label: "2. Cadastre-se" },
                { id: "code", label: "3. Código" },
                { id: "home", label: "4. Seu Republic" },
              ] as const
            ).map((step) => (
              <button
                key={step.id}
                type="button"
                onClick={() => {
                  setActiveModule(null);
                  setActiveTab("home");
                  setState((prev) => ({ ...prev, screen: step.id }));
                }}
                className={`cursor-pointer rounded-full px-3 py-1 text-[11.5px] transition ${
                  state.screen === step.id
                    ? "border border-white/50 bg-white/18 text-white"
                    : "border border-white/10 bg-white/5 text-white/55 hover:border-white/25 hover:text-white/90"
                }`}
              >
                {step.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Primary Mobile App Canvas (Full-bleed on phones, elevated iPhone 16 Pro proportions on desktop) */}
      <div className="relative h-[100dvh] w-full overflow-hidden bg-[#010358] sm:h-[852px] sm:max-h-[92dvh] sm:w-[402px] sm:rounded-[46px] sm:border sm:border-white/20 sm:shadow-[0_32px_95px_rgba(0,0,0,0.75),0_0_80px_rgba(8,28,245,0.28)]">
        {state.screen === "splash" && (
          <SplashScreen
            onStart={() => setState((prev) => ({ ...prev, screen: "signup" }))}
            onQuickDemo={handleQuickDemo}
          />
        )}

        {state.screen === "signup" && (
          <SignUpScreen
            defaultName={state.userName}
            onSelectProvider={handleSelectProvider}
            onBack={() => setState((prev) => ({ ...prev, screen: "splash" }))}
          />
        )}

        {state.screen === "code" && (
          <CondoCodeScreen
            userName={state.userName}
            onSubmitCode={handleSubmitCode}
            onBack={() => setState((prev) => ({ ...prev, screen: "signup" }))}
          />
        )}

        {state.screen === "home" && activeTab === "home" && (
          <DashboardScreen
            state={state}
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            onOpenModule={setActiveModule}
            onToggleRemindAll={handleToggleRemindAll}
          />
        )}

        {state.screen === "home" && activeTab !== "home" && (
          <SecondaryTabsView
            tab={activeTab}
            state={state}
            onSelectTab={setActiveTab}
            onOpenModule={setActiveModule}
            onSendMessage={handleSendMessage}
            onClearInbox={handleClearInbox}
            onMarkMessageRead={handleMarkMessageRead}
            onPickupPackage={handlePickupPackage}
          />
        )}

        {/* Feature Sheet Modal */}
        <FeatureSheet
          module={activeModule}
          state={state}
          onClose={() => setActiveModule(null)}
          onNotify={showToast}
          onToggleEventReminder={handleToggleEventReminder}
          onToggleEventRsvp={handleToggleEventRsvp}
          onAddAuthorizedPerson={handleAddAuthorizedPerson}
          onRevokeAuthorizedPerson={handleRevokeAuthorizedPerson}
          onCompleteFacial={handleCompleteFacial}
          onPickupPackage={handlePickupPackage}
          onMarkNoticeRead={handleMarkNoticeRead}
          onMarkAllNoticesRead={handleMarkAllNoticesRead}
          onAddOccurrence={handleAddOccurrence}
          onUpdateName={(name) => {
            setState((prev) => ({ ...prev, userName: name }));
            showToast(`Nome atualizado para ${name}`);
          }}
          onSwitchCondo={() => {
            setActiveModule(null);
            setState((prev) => ({ ...prev, screen: "code" }));
          }}
          onReplayOnboarding={() => {
            setActiveModule(null);
            setActiveTab("home");
            setState((prev) => ({ ...prev, screen: "splash" }));
          }}
        />

        {/* Floating Toast Feedback */}
        {toast && (
          <div className="pointer-events-none absolute inset-x-5 top-5 z-50 flex justify-center animate-screen-in">
            <div className="rounded-full border border-white/35 bg-[#07117a]/90 px-4 py-2 text-center text-[12px] font-medium text-white shadow-[0_12px_30px_rgba(0,0,30,0.55)] backdrop-blur-xl">
              {toast}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
