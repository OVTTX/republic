"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  Bell,
  BookOpen,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  KeyRound,
  LogOut,
  Megaphone,
  Package,
  Plus,
  ScanFace,
  Search,
  ShieldCheck,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
import { CONDO_RULES } from "@/data/republicData";
import type {
  AuthorizedPerson,
  ModuleId,
  OccurrenceItem,
  RepublicState,
} from "@/types/republic";

interface FeatureSheetProps {
  module: ModuleId;
  state: RepublicState;
  onClose: () => void;
  onNotify: (message: string) => void;
  onToggleEventReminder: (eventId: string) => void;
  onToggleEventRsvp: (eventId: string) => void;
  onAddAuthorizedPerson: (
    person: Omit<AuthorizedPerson, "id" | "pin" | "active">
  ) => void;
  onRevokeAuthorizedPerson: (id: string) => void;
  onCompleteFacial: (registered: boolean) => void;
  onPickupPackage: (id: string) => void;
  onMarkNoticeRead: (id: string) => void;
  onMarkAllNoticesRead: () => void;
  onAddOccurrence: (
    occ: Omit<OccurrenceItem, "id" | "protocol" | "status" | "createdAt">
  ) => void;
  onUpdateName: (name: string) => void;
  onSwitchCondo: () => void;
  onReplayOnboarding: () => void;
}

const SHEET_META: Record<
  Exclude<ModuleId, null>,
  { title: string; subtitle: string }
> = {
  events: {
    title: "Próximos eventos",
    subtitle: "Assembleias, sorteios e votações do condomínio",
  },
  authorize: {
    title: "Autorizar pessoas",
    subtitle: "Liberação rápida de visitantes e prestadores na portaria",
  },
  facial: {
    title: "Cadastro facial",
    subtitle: "Acesso biométrico instantâneo sem chaves ou tags",
  },
  packages: {
    title: "Encomendas",
    subtitle: "Acompanhe entregas recebidas na portaria",
  },
  notices: {
    title: "Avisos",
    subtitle: "Comunicados oficiais da administração e síndico",
  },
  occurrences: {
    title: "Suas ocorrências",
    subtitle: "Registre e acompanhe solicitações com protocolo",
  },
  rules: {
    title: "Normas e regras",
    subtitle: "Regimento interno e convivência do condomínio",
  },
  profile: {
    title: "Seu perfil Republic",
    subtitle: "Identidade, unidade e acesso ao condomínio",
  },
};

export function FeatureSheet({
  module,
  state,
  onClose,
  onNotify,
  onToggleEventReminder,
  onToggleEventRsvp,
  onAddAuthorizedPerson,
  onRevokeAuthorizedPerson,
  onCompleteFacial,
  onPickupPackage,
  onMarkNoticeRead,
  onMarkAllNoticesRead,
  onAddOccurrence,
  onUpdateName,
  onSwitchCondo,
  onReplayOnboarding,
}: FeatureSheetProps) {
  // Authorize form state
  const [guestName, setGuestName] = useState("");
  const [guestRole, setGuestRole] =
    useState<AuthorizedPerson["role"]>("Visitante");
  const [guestDate, setGuestDate] = useState("Hoje · até 22h00");

  // Facial scan simulation state
  const [scanningFace, setScanningFace] = useState(false);

  // Occurrence form state
  const [occTitle, setOccTitle] = useState("");
  const [occCategory, setOccCategory] =
    useState<OccurrenceItem["category"]>("Manutenção");
  const [occLocation, setOccLocation] = useState(state.condo.unit);
  const [occDescription, setOccDescription] = useState("");
  const [showOccForm, setShowOccForm] = useState(false);

  // Rules search
  const [ruleQuery, setRuleQuery] = useState("");

  // Profile name edit
  const [profileName, setProfileName] = useState(state.userName);

  if (!module) return null;

  const meta = SHEET_META[module];

  const handleCopy = (text: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    onNotify(`Código ${text} copiado!`);
  };

  const handleStartScan = () => {
    setScanningFace(true);
    setTimeout(() => {
      setScanningFace(false);
      onCompleteFacial(true);
    }, 1500);
  };

  const filteredRules = CONDO_RULES.filter((section) => {
    if (!ruleQuery.trim()) return true;
    const q = ruleQuery.toLowerCase();
    return (
      section.title.toLowerCase().includes(q) ||
      section.items.some((item) => item.toLowerCase().includes(q))
    );
  });

  return (
    <div className="absolute inset-0 z-50 flex flex-col justify-end bg-[#000126]/65 backdrop-blur-md">
      <button
        type="button"
        aria-label="Fechar painel"
        onClick={onClose}
        className="flex-1 cursor-pointer"
      />

      <div className="animate-sheet-in flex max-h-[84%] flex-col rounded-t-[30px] border-t border-white/30 bg-gradient-to-b from-[#0a1482]/95 via-[#040a63]/98 to-[#010347] text-white shadow-[0_-20px_50px_rgba(0,0,30,0.65)]">
        {/* Handle + Header */}
        <div className="flex flex-col px-6 pb-4 pt-3">
          <div className="mx-auto mb-3.5 h-1 w-11 rounded-full bg-white/30" />
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-[family-name:var(--font-instrument-serif)] italic text-[30px] leading-none tracking-[-0.01em] text-white">
                {meta.title}
              </h2>
              <p className="mt-1 text-[12px] font-light text-white/70">
                {meta.subtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar"
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/10 text-white/85 transition hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="republic-scroll flex-1 space-y-3 overflow-y-auto px-6 pb-7">
          {/* EVENTS */}
          {module === "events" &&
            state.events.map((ev) => (
              <div
                key={ev.id}
                className="glass-card rounded-[20px] p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-2.5 py-0.5 text-[10.5px] uppercase tracking-wider text-blue-100">
                    <Calendar className="h-3 w-3" />
                    {ev.date}
                  </span>
                  <span className="text-[11px] text-white/65">
                    {ev.location}
                  </span>
                </div>
                <h3 className="font-[family-name:var(--font-cormorant)] text-[17px] font-semibold leading-snug text-white">
                  {ev.title}
                </h3>
                <p className="text-[12.5px] font-light leading-relaxed text-white/80">
                  {ev.summary}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onToggleEventReminder(ev.id)}
                    className={`flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-medium transition ${
                      ev.reminded
                        ? "bg-white text-[#020856]"
                        : "border border-white/30 bg-white/10 text-white hover:bg-white/20"
                    }`}
                  >
                    <Bell className="h-3.5 w-3.5" />
                    {ev.reminded ? "Lembrete ativo" : "Lembrar-me"}
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleEventRsvp(ev.id)}
                    className={`flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-medium transition ${
                      ev.rsvp
                        ? "bg-emerald-300/90 text-[#022618]"
                        : "border border-white/30 bg-white/10 text-white hover:bg-white/20"
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                    {ev.rsvp ? "Presença confirmada" : "Confirmar presença"}
                  </button>
                </div>
              </div>
            ))}

          {/* AUTHORIZE PEOPLE */}
          {module === "authorize" && (
            <>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!guestName.trim()) return;
                  onAddAuthorizedPerson({
                    name: guestName.trim(),
                    role: guestRole,
                    date: guestDate.trim() || "Hoje · até 22h00",
                  });
                  setGuestName("");
                }}
                className="glass-card space-y-3 rounded-[20px] p-4"
              >
                <div className="flex items-center gap-2 text-[13px] font-medium text-white">
                  <UserPlus className="h-4 w-4 text-blue-200" />
                  Nova liberação de acesso
                </div>
                <input
                  type="text"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Nome completo do visitante ou prestador"
                  className="w-full rounded-[14px] border border-white/25 bg-white/10 px-3.5 py-2.5 text-[13px] text-white placeholder-white/55 outline-none focus:border-white/60"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={guestRole}
                    onChange={(e) =>
                      setGuestRole(e.target.value as AuthorizedPerson["role"])
                    }
                    className="rounded-[14px] border border-white/25 bg-[#0a1478] px-3 py-2 text-[12.5px] text-white outline-none focus:border-white/60"
                  >
                    <option value="Visitante">Visitante</option>
                    <option value="Prestador">Prestador</option>
                    <option value="Entregador">Entregador</option>
                    <option value="Familiar">Familiar</option>
                  </select>
                  <input
                    type="text"
                    value={guestDate}
                    onChange={(e) => setGuestDate(e.target.value)}
                    placeholder="Validade"
                    className="rounded-[14px] border border-white/25 bg-white/10 px-3 py-2 text-[12.5px] text-white placeholder-white/55 outline-none focus:border-white/60"
                  />
                </div>
                <button
                  type="submit"
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-white py-2.5 text-[13px] font-semibold text-[#020856] transition hover:bg-blue-50 active:scale-[0.99]"
                >
                  <Plus className="h-4 w-4" />
                  Gerar passe de portaria
                </button>
              </form>

              <div className="space-y-2.5">
                <p className="text-[11px] font-medium uppercase tracking-wider text-white/60">
                  Acessos ativos ({state.authorizedPeople.length})
                </p>
                {state.authorizedPeople.map((person) => (
                  <div
                    key={person.id}
                    className="glass-card flex items-center justify-between gap-3 rounded-[18px] p-3.5"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-[14px] font-medium text-white">
                          {person.name}
                        </p>
                        <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] text-blue-100">
                          {person.role}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11.5px] text-white/65">
                        {person.date}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleCopy(person.pin)}
                        className="mt-1.5 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-2.5 py-0.5 font-mono text-[11.5px] text-white hover:bg-white/20"
                      >
                        PIN {person.pin}
                        <Copy className="h-3 w-3 opacity-80" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRevokeAuthorizedPerson(person.id)}
                      aria-label="Revogar acesso"
                      className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-white/75 transition hover:bg-rose-500/30 hover:text-white"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* FACIAL REGISTER */}
          {module === "facial" && (
            <div className="glass-card flex flex-col items-center rounded-[24px] p-6 text-center">
              <div
                className={`relative flex h-36 w-36 items-center justify-center rounded-full border-2 transition-all duration-500 ${
                  scanningFace
                    ? "animate-pulse border-sky-300 bg-sky-400/20 shadow-[0_0_45px_rgba(96,165,250,0.5)]"
                    : state.facialRegistered
                      ? "border-emerald-300 bg-emerald-400/15 shadow-[0_0_32px_rgba(52,211,153,0.3)]"
                      : "border-white/35 bg-white/10"
                }`}
              >
                {state.facialRegistered && !scanningFace ? (
                  <ShieldCheck className="h-16 w-16 text-emerald-300 stroke-[1.5]" />
                ) : (
                  <ScanFace className="h-16 w-16 text-white stroke-[1.4]" />
                )}
              </div>

              <h3 className="mt-4 font-[family-name:var(--font-cormorant)] text-[22px] font-medium text-white">
                {scanningFace
                  ? "Mapeando biometria facial..."
                  : state.facialRegistered
                    ? "Acesso facial ativo na portaria"
                    : "Ative seu rosto como chave"}
              </h3>

              <p className="mt-1.5 max-w-[280px] text-[12.5px] font-light leading-relaxed text-white/75">
                {state.facialRegistered
                  ? `Sincronizado com as catracas e portões do ${state.condo.name}${state.facialUpdatedAt ? ` em ${state.facialUpdatedAt}` : ""}.`
                  : "Seus dados biométricos são criptografados e usados exclusivamente para liberação nas portarias do condomínio."}
              </p>

              <div className="mt-5 flex w-full flex-col gap-2.5">
                <button
                  type="button"
                  disabled={scanningFace}
                  onClick={handleStartScan}
                  className="w-full cursor-pointer rounded-full bg-white py-3 text-[13.5px] font-semibold text-[#020856] transition hover:bg-blue-50 disabled:opacity-60"
                >
                  {scanningFace
                    ? "Validando captura..."
                    : state.facialRegistered
                      ? "Recalibrar biometria"
                      : "Iniciar captura facial"}
                </button>

                {state.facialRegistered && (
                  <button
                    type="button"
                    onClick={() => onCompleteFacial(false)}
                    className="w-full cursor-pointer rounded-full border border-white/25 bg-white/10 py-2.5 text-[12.5px] text-white/85 transition hover:bg-white/20"
                  >
                    Pausar acesso facial
                  </button>
                )}
              </div>
            </div>
          )}

          {/* PACKAGES */}
          {module === "packages" && (
            <div className="space-y-2.5">
              {state.packages.map((pkg) => (
                <div
                  key={pkg.id}
                  className="glass-card rounded-[20px] p-4 transition"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`flex h-9 w-9 items-center justify-center rounded-full ${
                          pkg.pickedUp
                            ? "bg-white/10 text-white/60"
                            : "bg-white/20 text-white"
                        }`}
                      >
                        <Package className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-[14px] font-medium text-white">
                          {pkg.carrier}
                        </p>
                        <p className="text-[11.5px] text-white/70">
                          {pkg.description}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-medium ${
                        pkg.pickedUp
                          ? "bg-white/10 text-white/65"
                          : "bg-amber-300/90 text-[#2b1a00]"
                      }`}
                    >
                      {pkg.pickedUp ? "Retirada" : "Na portaria"}
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/15 pt-2.5">
                    <div className="text-[11px] text-white/65">
                      <span>{pkg.arrivedAt}</span> · Código{" "}
                      <span className="font-mono font-semibold text-white">
                        {pkg.pickupCode}
                      </span>
                    </div>

                    {!pkg.pickedUp && (
                      <button
                        type="button"
                        onClick={() => onPickupPackage(pkg.id)}
                        className="cursor-pointer rounded-full bg-white px-3 py-1 text-[11.5px] font-semibold text-[#020856] transition hover:bg-blue-50 active:scale-95"
                      >
                        Confirmar retirada
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* NOTICES */}
          {module === "notices" && (
            <>
              {state.notices.some((n) => !n.read) && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={onMarkAllNoticesRead}
                    className="cursor-pointer text-[12px] text-blue-200 underline-offset-4 hover:underline"
                  >
                    Marcar todos como lidos
                  </button>
                </div>
              )}
              {state.notices.map((notice) => (
                <button
                  key={notice.id}
                  type="button"
                  onClick={() => onMarkNoticeRead(notice.id)}
                  className="glass-card block w-full cursor-pointer rounded-[20px] p-4 text-left transition hover:border-white/50"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-2.5 py-0.5 text-[10.5px] text-blue-100">
                      <Megaphone className="h-3 w-3" />
                      {notice.category}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-white/60">
                        {notice.date}
                      </span>
                      {!notice.read && (
                        <span className="h-2 w-2 rounded-full bg-sky-300" />
                      )}
                    </div>
                  </div>
                  <h3 className="mt-2 text-[14.5px] font-medium text-white">
                    {notice.title}
                  </h3>
                  <p className="mt-1 text-[12.5px] font-light leading-relaxed text-white/80">
                    {notice.body}
                  </p>
                </button>
              ))}
            </>
          )}

          {/* OCCURRENCES */}
          {module === "occurrences" && (
            <>
              <button
                type="button"
                onClick={() => setShowOccForm((v) => !v)}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-white py-2.5 text-[13px] font-semibold text-[#020856] transition hover:bg-blue-50"
              >
                <Plus className="h-4 w-4" />
                {showOccForm ? "Cancelar nova ocorrência" : "Registrar nova ocorrência"}
              </button>

              {showOccForm && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!occTitle.trim()) return;
                    onAddOccurrence({
                      title: occTitle.trim(),
                      category: occCategory,
                      location: occLocation.trim() || state.condo.unit,
                      description:
                        occDescription.trim() || "Sem detalhes adicionais.",
                    });
                    setOccTitle("");
                    setOccDescription("");
                    setShowOccForm(false);
                  }}
                  className="glass-card space-y-2.5 rounded-[20px] p-4"
                >
                  <input
                    type="text"
                    value={occTitle}
                    onChange={(e) => setOccTitle(e.target.value)}
                    placeholder="Resumo da ocorrência (ex: Luz queimada no subsolo)"
                    className="w-full rounded-[14px] border border-white/25 bg-white/10 px-3.5 py-2.5 text-[13px] text-white placeholder-white/55 outline-none focus:border-white/60"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={occCategory}
                      onChange={(e) =>
                        setOccCategory(
                          e.target.value as OccurrenceItem["category"]
                        )
                      }
                      className="rounded-[14px] border border-white/25 bg-[#0a1478] px-3 py-2 text-[12.5px] text-white outline-none"
                    >
                      <option value="Manutenção">Manutenção</option>
                      <option value="Barulho">Barulho</option>
                      <option value="Garagem">Garagem</option>
                      <option value="Segurança">Segurança</option>
                      <option value="Limpeza">Limpeza</option>
                    </select>
                    <input
                      type="text"
                      value={occLocation}
                      onChange={(e) => setOccLocation(e.target.value)}
                      placeholder="Local"
                      className="rounded-[14px] border border-white/25 bg-white/10 px-3 py-2 text-[12.5px] text-white placeholder-white/55 outline-none"
                    />
                  </div>
                  <textarea
                    rows={3}
                    value={occDescription}
                    onChange={(e) => setOccDescription(e.target.value)}
                    placeholder="Descreva o ocorrido para a administração..."
                    className="w-full resize-none rounded-[14px] border border-white/25 bg-white/10 px-3.5 py-2 text-[12.5px] text-white placeholder-white/55 outline-none focus:border-white/60"
                  />
                  <button
                    type="submit"
                    className="w-full cursor-pointer rounded-full bg-blue-200 py-2.5 text-[13px] font-semibold text-[#020856] transition hover:bg-white"
                  >
                    Enviar com protocolo
                  </button>
                </form>
              )}

              <div className="space-y-2.5">
                {state.occurrences.map((occ) => (
                  <div key={occ.id} className="glass-card rounded-[20px] p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-blue-200">
                        {occ.protocol} · {occ.category}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-medium ${
                          occ.status === "Resolvida"
                            ? "bg-emerald-300/90 text-[#022618]"
                            : occ.status === "Em análise"
                              ? "bg-sky-200/90 text-[#031c3d]"
                              : "bg-amber-300/90 text-[#2b1a00]"
                        }`}
                      >
                        {occ.status === "Resolvida" ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : (
                          <AlertCircle className="h-3 w-3" />
                        )}
                        {occ.status}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-[14px] font-medium text-white">
                      {occ.title}
                    </h3>
                    <p className="mt-1 text-[12px] font-light text-white/75">
                      {occ.description}
                    </p>
                    <p className="mt-2 text-[11px] text-white/55">
                      {occ.location} · {occ.createdAt}
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* RULES */}
          {module === "rules" && (
            <>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/55" />
                <input
                  type="text"
                  value={ruleQuery}
                  onChange={(e) => setRuleQuery(e.target.value)}
                  placeholder="Buscar por silêncio, garagem, pets, reformas..."
                  className="w-full rounded-full border border-white/25 bg-white/10 py-2.5 pl-10 pr-4 text-[13px] text-white placeholder-white/55 outline-none focus:border-white/60"
                />
              </div>

              {filteredRules.map((section) => (
                <div
                  key={section.id}
                  className="glass-card rounded-[20px] p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="flex items-center gap-2 text-[14px] font-medium text-white">
                      <BookOpen className="h-4 w-4 text-blue-200" />
                      {section.title}
                    </h3>
                    <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10.5px] text-blue-100">
                      {section.tag}
                    </span>
                  </div>
                  <ul className="space-y-1.5 text-[12.5px] font-light leading-relaxed text-white/80">
                    {section.items.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-300" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </>
          )}

          {/* PROFILE & CONDO SETTINGS */}
          {module === "profile" && (
            <div className="space-y-3">
              <div className="glass-card rounded-[20px] p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/20 font-[family-name:var(--font-instrument-serif)] italic text-[22px] text-white">
                    {state.userName.slice(0, 1).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-[15px] font-medium text-white">
                      {state.userName}
                    </p>
                    <p className="text-[12px] text-white/65">
                      {state.condo.unit}
                      {state.provider ? ` · Conta ${state.provider}` : ""}
                    </p>
                  </div>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (profileName.trim()) {
                      onUpdateName(profileName.trim());
                    }
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    placeholder="Seu nome"
                    className="flex-1 rounded-full border border-white/25 bg-white/10 px-3.5 py-2 text-[13px] text-white outline-none focus:border-white/60"
                  />
                  <button
                    type="submit"
                    className="cursor-pointer rounded-full bg-white px-4 py-2 text-[12.5px] font-semibold text-[#020856]"
                  >
                    Salvar
                  </button>
                </form>
              </div>

              <div className="glass-card rounded-[20px] p-4 space-y-2">
                <div className="flex items-center gap-2 text-[13px] font-medium text-white">
                  <Building2 className="h-4 w-4 text-blue-200" />
                  {state.condo.name} | {state.condo.neighborhood}
                </div>
                <p className="text-[12px] text-white/70">
                  Código do condomínio:{" "}
                  <span className="font-mono font-semibold text-white">
                    {state.condo.code}
                  </span>{" "}
                  · {state.condo.syndic}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={onSwitchCondo}
                  className="flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-white/25 bg-white/10 py-2.5 text-[12.5px] text-white transition hover:bg-white/20"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  Trocar código
                </button>
                <button
                  type="button"
                  onClick={onReplayOnboarding}
                  className="flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-white/25 bg-white/10 py-2.5 text-[12.5px] text-white transition hover:bg-white/20"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Ver início
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
