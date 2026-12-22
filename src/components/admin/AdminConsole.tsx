"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Calendar,
  Check,
  ChevronLeft,
  Copy,
  KeyRound,
  Loader2,
  Megaphone,
  MessageSquare,
  Package,
  Plus,
  Send,
  Shield,
  Users,
} from "lucide-react";

interface AdminPayload {
  condo: {
    id: string;
    code: string;
    name: string;
    neighborhood: string;
    city: string;
  };
  membership: {
    id: string;
    role: string;
    unit: string;
  };
  members: Array<{
    id: string;
    userId: string;
    role: string;
    unit: string;
    facialEnabled: boolean;
    name: string;
    email: string;
  }>;
  authorizations: Array<{
    id: string;
    unit: string;
    visitorName: string;
    visitorRole: string;
    validLabel: string;
    pin: string;
    status: string;
  }>;
  packages: Array<{
    id: string;
    unit: string;
    carrier: string;
    description: string;
    pickupCode: string;
    status: string;
  }>;
  occurrences: Array<{
    id: string;
    unit: string;
    protocol: string;
    title: string;
    category: string;
    location: string;
    description: string;
    status: string;
    adminNote: string | null;
  }>;
  events: Array<{
    id: string;
    title: string;
    description: string;
    location: string;
    eventDate: string;
    type: string;
  }>;
  notices: Array<{
    id: string;
    title: string;
    category: string;
    body: string;
    authorName: string;
  }>;
  inbox: Array<{
    id: string;
    userId: string;
    senderName: string;
    senderRole: string;
    recipientLabel: string;
    body: string;
  }>;
}

type AdminTab =
  | "portaria"
  | "encomendas"
  | "ocorrencias"
  | "avisos"
  | "inbox"
  | "moradores";

export function AdminConsole() {
  const router = useRouter();
  const [data, setData] = useState<AdminPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);
  const [tab, setTab] = useState<AdminTab>("portaria");
  const [toast, setToast] = useState<string | null>(null);

  // Portaria PIN check-in
  const [pinLookup, setPinLookup] = useState("");

  // New package form
  const [pkgUnit, setPkgUnit] = useState("");
  const [pkgCarrier, setPkgCarrier] = useState("Mercado Livre");
  const [pkgDesc, setPkgDesc] = useState("Caixa · Portaria Principal");

  // New notice form
  const [noticeTitle, setNoticeTitle] = useState("");
  const [noticeCategory, setNoticeCategory] = useState<
    "Manutenção" | "Financeiro" | "Segurança" | "Comunidade"
  >("Comunidade");
  const [noticeBody, setNoticeBody] = useState("");

  // New event form
  const [evTitle, setEvTitle] = useState("");
  const [evDate, setEvDate] = useState("");
  const [evLocation, setEvLocation] = useState("Salão de Festas");
  const [evDesc, setEvDesc] = useState("");
  const [evType, setEvType] = useState<"assembleia" | "sorteio" | "eleicao">(
    "assembleia"
  );

  // Reply inbox state
  const [replyTextByUser, setReplyTextByUser] = useState<Record<string, string>>(
    {}
  );

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const fetchAdmin = useCallback(async () => {
    try {
      const res = await fetch("/api/admin", { cache: "no-store" });
      if (res.status === 401) {
        router.push("/entrar");
        return;
      }
      if (res.status === 403) {
        setForbidden(true);
        return;
      }
      if (res.status === 404) {
        router.push("/condominio");
        return;
      }
      if (res.ok) {
        setData(await res.json());
      }
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchAdmin();
  }, [fetchAdmin]);

  const handlePinCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinLookup.trim()) return;
    const res = await fetch("/api/authorizations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin: pinLookup.trim(), action: "checkin" }),
    });
    const json = await res.json();
    if (!res.ok) {
      notify(json.message || "PIN não encontrado.");
      return;
    }
    setPinLookup("");
    await fetchAdmin();
    notify(`Entrada liberada para ${json.authorization.visitorName}!`);
  };

  const handleDirectCheckIn = async (id: string) => {
    const res = await fetch("/api/authorizations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action: "checkin" }),
    });
    if (res.ok) {
      await fetchAdmin();
      notify("Entrada confirmada na portaria!");
    }
  };

  const handleCreatePackage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pkgUnit.trim()) return;
    const res = await fetch("/api/packages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        unit: pkgUnit.trim(),
        carrier: pkgCarrier.trim(),
        description: pkgDesc.trim(),
      }),
    });
    if (res.ok) {
      setPkgUnit("");
      await fetchAdmin();
      notify("Encomenda registrada e morador notificado!");
    }
  };

  const handleMarkPackagePicked = async (id: string) => {
    await fetch("/api/packages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    await fetchAdmin();
    notify("Baixa de encomenda concluída!");
  };

  const handleUpdateOccurrence = async (
    id: string,
    status: "Aberta" | "Em análise" | "Resolvida",
    adminNote?: string
  ) => {
    await fetch("/api/occurrences", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status, adminNote }),
    });
    await fetchAdmin();
    notify(`Ocorrência atualizada para "${status}"`);
  };

  const handleCreateNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noticeTitle.trim() || !noticeBody.trim()) return;
    const res = await fetch("/api/notices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: noticeTitle.trim(),
        category: noticeCategory,
        body: noticeBody.trim(),
      }),
    });
    if (res.ok) {
      setNoticeTitle("");
      setNoticeBody("");
      await fetchAdmin();
      notify("Aviso publicado para todos os moradores!");
    }
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!evTitle.trim() || !evDate.trim()) return;
    const res = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: evTitle.trim(),
        eventDate: evDate.trim(),
        location: evLocation.trim(),
        description: evDesc.trim() || "Evento oficial do condomínio.",
        type: evType,
      }),
    });
    if (res.ok) {
      setEvTitle("");
      setEvDate("");
      setEvDesc("");
      await fetchAdmin();
      notify("Evento adicionado ao calendário do Republic!");
    }
  };

  const handleReplyInbox = async (targetUserId: string, unitLabel: string) => {
    const text = (replyTextByUser[targetUserId] || "").trim();
    if (!text) return;
    const res = await fetch("/api/inbox", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        targetUserId,
        recipientLabel: unitLabel,
        body: text,
      }),
    });
    if (res.ok) {
      setReplyTextByUser((prev) => ({ ...prev, [targetUserId]: "" }));
      await fetchAdmin();
      notify("Resposta enviada para a inbox do morador!");
    }
  };

  const handleUpdateRole = async (
    membershipId: string,
    role: "resident" | "doorman" | "syndic"
  ) => {
    const res = await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ membershipId, role }),
    });
    if (res.ok) {
      await fetchAdmin();
      notify("Função do morador atualizada!");
    }
  };

  if (loading) {
    return (
      <div className="bg-republic-dashboard flex min-h-screen items-center justify-center text-white">
        <Loader2 className="h-7 w-7 animate-spin text-blue-200" />
      </div>
    );
  }

  if (forbidden || !data) {
    return (
      <div className="bg-republic-dashboard flex min-h-screen flex-col items-center justify-center px-6 text-center text-white">
        <Shield className="h-12 w-12 text-blue-200" />
        <h1 className="mt-4 font-[family-name:var(--font-instrument-serif)] italic text-[40px]">
          Acesso restrito
        </h1>
        <p className="mt-2 max-w-md text-[14px] font-light text-white/75">
          Este painel é exclusivo para o Síndico e a Portaria do condomínio.
        </p>
        <Link
          href="/app"
          className="mt-6 rounded-full bg-white px-6 py-2.5 text-[13.5px] font-semibold text-[#020856]"
        >
          Voltar para o App do Morador
        </Link>
      </div>
    );
  }

  const tabs: Array<{ id: AdminTab; label: string; icon: React.ElementType }> = [
    { id: "portaria", label: "Portaria & PINs", icon: KeyRound },
    { id: "encomendas", label: "Encomendas", icon: Package },
    { id: "ocorrencias", label: "Ocorrências", icon: AlertCircle },
    { id: "avisos", label: "Avisos & Eventos", icon: Megaphone },
    { id: "inbox", label: "Inbox", icon: MessageSquare },
    { id: "moradores", label: "Moradores", icon: Users },
  ];

  return (
    <div className="bg-republic-dashboard min-h-screen w-full text-white">
      {toast && (
        <div className="pointer-events-none fixed inset-x-4 top-5 z-50 flex justify-center animate-screen-in">
          <div className="rounded-full border border-white/35 bg-[#07117a]/95 px-5 py-2 text-[12.5px] font-medium text-white shadow-xl backdrop-blur-xl">
            {toast}
          </div>
        </div>
      )}

      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#010352]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <Link
              href="/app"
              className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[12.5px] text-white/90 hover:bg-white/20"
            >
              <ChevronLeft className="h-4 w-4" />
              App Morador
            </Link>
            <span className="font-[family-name:var(--font-instrument-serif)] italic text-[26px] leading-none">
              Republic Admin
            </span>
          </div>

          <span className="rounded-full border border-sky-300/35 bg-sky-300/15 px-3 py-1 text-[11.5px] text-sky-100">
            {data.membership.role === "syndic" ? "Síndico" : "Portaria"} ·{" "}
            {data.condo.name}
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-5 py-7 sm:px-8">
        {/* Condo Code & Live Metrics Banner */}
        <section className="glass-card grid gap-5 rounded-[28px] p-6 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-blue-200/80">
              Painel de Gestão · {data.condo.neighborhood}
            </p>
            <h1 className="mt-1 font-[family-name:var(--font-instrument-serif)] italic text-[42px] leading-none">
              {data.condo.name}
            </h1>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-3 rounded-full border border-white/30 bg-white/12 px-4 py-2">
                <span className="text-[11.5px] text-white/70">
                  Código dos moradores:
                </span>
                <span className="font-mono text-[18px] font-bold tracking-[0.16em]">
                  {data.condo.code}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(data.condo.code).catch(() => {});
                    notify(`Código ${data.condo.code} copiado!`);
                  }}
                  className="cursor-pointer rounded-full bg-white/20 p-1.5 hover:bg-white/30"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2">
            <div className="rounded-[18px] border border-white/15 bg-white/8 p-3.5">
              <p className="text-[11px] text-white/60">Moradores</p>
              <p className="mt-1 text-[24px] font-light">{data.members.length}</p>
            </div>
            <div className="rounded-[18px] border border-white/15 bg-white/8 p-3.5">
              <p className="text-[11px] text-white/60">PINs ativos</p>
              <p className="mt-1 text-[24px] font-light">
                {data.authorizations.filter((a) => a.status === "active").length}
              </p>
            </div>
            <div className="rounded-[18px] border border-white/15 bg-white/8 p-3.5">
              <p className="text-[11px] text-white/60">Encomendas pendentes</p>
              <p className="mt-1 text-[24px] font-light">
                {data.packages.filter((p) => p.status === "waiting").length}
              </p>
            </div>
            <div className="rounded-[18px] border border-white/15 bg-white/8 p-3.5">
              <p className="text-[11px] text-white/60">Ocorrências abertas</p>
              <p className="mt-1 text-[24px] font-light">
                {data.occurrences.filter((o) => o.status !== "Resolvida").length}
              </p>
            </div>
          </div>
        </section>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2">
          {tabs.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-[13px] font-medium transition ${
                  tab === item.id
                    ? "bg-white text-[#020856] shadow"
                    : "border border-white/20 bg-white/8 text-white/80 hover:bg-white/15 hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* TAB: PORTARIA & PINS */}
        {tab === "portaria" && (
          <div className="grid gap-5 lg:grid-cols-[360px_1fr]">
            <form
              onSubmit={handlePinCheckIn}
              className="glass-card h-fit space-y-3 rounded-[24px] p-5"
            >
              <h2 className="font-[family-name:var(--font-cormorant)] text-[22px]">
                Validar PIN na Guarita
              </h2>
              <p className="text-[12.5px] font-light text-white/70">
                Digite o PIN apresentado pelo visitante ou prestador (ex: 482-910).
              </p>
              <input
                type="text"
                required
                value={pinLookup}
                onChange={(e) => setPinLookup(e.target.value)}
                placeholder="000-000"
                className="w-full rounded-[16px] border border-white/30 bg-white/10 px-4 py-3 text-center font-mono text-[20px] tracking-[0.2em] text-white placeholder-white/40 outline-none focus:border-white"
              />
              <button
                type="submit"
                className="w-full cursor-pointer rounded-full bg-white py-3 text-[13.5px] font-semibold text-[#020856] hover:bg-blue-50"
              >
                Validar e registrar entrada
              </button>
            </form>

            <div className="glass-card space-y-3 rounded-[24px] p-5">
              <h2 className="font-[family-name:var(--font-cormorant)] text-[22px]">
                Autorizações de moradores ({data.authorizations.length})
              </h2>
              {data.authorizations.length === 0 ? (
                <p className="text-[13px] text-white/65">
                  Nenhuma liberação cadastrada ainda.
                </p>
              ) : (
                data.authorizations.map((a) => (
                  <div
                    key={a.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] border border-white/15 bg-white/8 p-3.5"
                  >
                    <div>
                      <p className="text-[14px] font-medium">
                        {a.visitorName}{" "}
                        <span className="text-[12px] font-light text-blue-200">
                          · {a.visitorRole} · {a.unit}
                        </span>
                      </p>
                      <p className="text-[12px] text-white/65">
                        {a.validLabel} · PIN{" "}
                        <strong className="font-mono text-white">{a.pin}</strong>
                      </p>
                    </div>

                    {a.status === "active" ? (
                      <button
                        type="button"
                        onClick={() => handleDirectCheckIn(a.id)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-emerald-300 px-3.5 py-1.5 text-[12px] font-semibold text-[#022618]"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Dar entrada
                      </button>
                    ) : (
                      <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] text-white/75">
                        {a.status === "used" ? "Entrada registrada" : "Revogado"}
                      </span>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB: ENCOMENDAS */}
        {tab === "encomendas" && (
          <div className="grid gap-5 lg:grid-cols-[360px_1fr]">
            <form
              onSubmit={handleCreatePackage}
              className="glass-card h-fit space-y-3 rounded-[24px] p-5"
            >
              <h2 className="font-[family-name:var(--font-cormorant)] text-[22px]">
                Registrar encomenda recebida
              </h2>
              <input
                type="text"
                required
                value={pkgUnit}
                onChange={(e) => setPkgUnit(e.target.value)}
                placeholder="Unidade (ex: Ap. 82 · Torre A)"
                className="w-full rounded-[14px] border border-white/25 bg-white/10 px-3.5 py-2.5 text-[13px] text-white placeholder-white/50 outline-none"
              />
              <input
                type="text"
                required
                value={pkgCarrier}
                onChange={(e) => setPkgCarrier(e.target.value)}
                placeholder="Transportadora (Mercado Livre, Amazon...)"
                className="w-full rounded-[14px] border border-white/25 bg-white/10 px-3.5 py-2.5 text-[13px] text-white placeholder-white/50 outline-none"
              />
              <input
                type="text"
                required
                value={pkgDesc}
                onChange={(e) => setPkgDesc(e.target.value)}
                placeholder="Descrição / Armário"
                className="w-full rounded-[14px] border border-white/25 bg-white/10 px-3.5 py-2.5 text-[13px] text-white placeholder-white/50 outline-none"
              />
              <button
                type="submit"
                className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-white py-3 text-[13.5px] font-semibold text-[#020856]"
              >
                <Plus className="h-4 w-4" />
                Registrar na portaria
              </button>
            </form>

            <div className="glass-card space-y-3 rounded-[24px] p-5">
              <h2 className="font-[family-name:var(--font-cormorant)] text-[22px]">
                Todas as encomendas ({data.packages.length})
              </h2>
              {data.packages.length === 0 ? (
                <p className="text-[13px] text-white/65">
                  Nenhuma encomenda registrada.
                </p>
              ) : (
                data.packages.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] border border-white/15 bg-white/8 p-3.5"
                  >
                    <div>
                      <p className="text-[14px] font-medium">
                        {p.unit} · {p.carrier}
                      </p>
                      <p className="text-[12px] text-white/70">
                        {p.description} · Código{" "}
                        <strong className="font-mono text-white">
                          {p.pickupCode}
                        </strong>
                      </p>
                    </div>
                    {p.status === "waiting" ? (
                      <button
                        type="button"
                        onClick={() => handleMarkPackagePicked(p.id)}
                        className="cursor-pointer rounded-full bg-white px-3.5 py-1.5 text-[12px] font-semibold text-[#020856]"
                      >
                        Dar baixa
                      </button>
                    ) : (
                      <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] text-white/70">
                        Retirada
                      </span>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB: OCORRÊNCIAS */}
        {tab === "ocorrencias" && (
          <div className="glass-card space-y-3 rounded-[24px] p-5">
            <h2 className="font-[family-name:var(--font-cormorant)] text-[24px]">
              Ocorrências dos moradores ({data.occurrences.length})
            </h2>
            {data.occurrences.length === 0 ? (
              <p className="text-[13px] text-white/65">
                Nenhuma ocorrência aberta até o momento.
              </p>
            ) : (
              data.occurrences.map((occ) => (
                <div
                  key={occ.id}
                  className="rounded-[20px] border border-white/15 bg-white/8 p-4 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[11.5px] text-blue-200">
                      {occ.protocol} · {occ.unit} · {occ.category}
                    </span>
                    <div className="flex gap-1.5">
                      {(["Aberta", "Em análise", "Resolvida"] as const).map(
                        (st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() =>
                              handleUpdateOccurrence(occ.id, st, occ.adminNote ?? undefined)
                            }
                            className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                              occ.status === st
                                ? "bg-white text-[#020856]"
                                : "border border-white/20 bg-white/10 text-white/75 hover:bg-white/20"
                            }`}
                          >
                            {st}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                  <h3 className="text-[14.5px] font-medium">{occ.title}</h3>
                  <p className="text-[12.5px] font-light text-white/75">
                    {occ.description} ({occ.location})
                  </p>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB: AVISOS & EVENTOS */}
        {tab === "avisos" && (
          <div className="grid gap-5 lg:grid-cols-2">
            <form
              onSubmit={handleCreateNotice}
              className="glass-card space-y-3 rounded-[24px] p-5"
            >
              <h2 className="flex items-center gap-2 font-[family-name:var(--font-cormorant)] text-[24px]">
                <Megaphone className="h-5 w-5 text-blue-200" />
                Publicar aviso oficial
              </h2>
              <input
                type="text"
                required
                value={noticeTitle}
                onChange={(e) => setNoticeTitle(e.target.value)}
                placeholder="Título do comunicado"
                className="w-full rounded-[14px] border border-white/25 bg-white/10 px-3.5 py-2.5 text-[13px] text-white placeholder-white/50 outline-none"
              />
              <select
                value={noticeCategory}
                onChange={(e) =>
                  setNoticeCategory(
                    e.target.value as
                      | "Manutenção"
                      | "Financeiro"
                      | "Segurança"
                      | "Comunidade"
                  )
                }
                className="w-full rounded-[14px] border border-white/25 bg-[#0a1478] px-3 py-2.5 text-[13px] text-white outline-none"
              >
                <option value="Comunidade">Comunidade</option>
                <option value="Manutenção">Manutenção</option>
                <option value="Segurança">Segurança</option>
                <option value="Financeiro">Financeiro</option>
              </select>
              <textarea
                rows={4}
                required
                value={noticeBody}
                onChange={(e) => setNoticeBody(e.target.value)}
                placeholder="Escreva o aviso para todos os moradores..."
                className="w-full resize-none rounded-[14px] border border-white/25 bg-white/10 px-3.5 py-2.5 text-[13px] text-white placeholder-white/50 outline-none"
              />
              <button
                type="submit"
                className="w-full cursor-pointer rounded-full bg-white py-3 text-[13.5px] font-semibold text-[#020856]"
              >
                Publicar aviso
              </button>
            </form>

            <form
              onSubmit={handleCreateEvent}
              className="glass-card space-y-3 rounded-[24px] p-5"
            >
              <h2 className="flex items-center gap-2 font-[family-name:var(--font-cormorant)] text-[24px]">
                <Calendar className="h-5 w-5 text-blue-200" />
                Agendar evento / assembleia
              </h2>
              <input
                type="text"
                required
                value={evTitle}
                onChange={(e) => setEvTitle(e.target.value)}
                placeholder="Ex: Sorteio de vagas: 21/01/2026 - Estacionamento -1"
                className="w-full rounded-[14px] border border-white/25 bg-white/10 px-3.5 py-2.5 text-[13px] text-white placeholder-white/50 outline-none"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={evDate}
                  onChange={(e) => setEvDate(e.target.value)}
                  placeholder="Data e hora"
                  className="rounded-[14px] border border-white/25 bg-white/10 px-3.5 py-2.5 text-[13px] text-white placeholder-white/50 outline-none"
                />
                <select
                  value={evType}
                  onChange={(e) =>
                    setEvType(
                      e.target.value as "assembleia" | "sorteio" | "eleicao"
                    )
                  }
                  className="rounded-[14px] border border-white/25 bg-[#0a1478] px-3 py-2.5 text-[13px] text-white outline-none"
                >
                  <option value="assembleia">Assembleia</option>
                  <option value="sorteio">Sorteio</option>
                  <option value="eleicao">Eleição</option>
                </select>
              </div>
              <input
                type="text"
                value={evLocation}
                onChange={(e) => setEvLocation(e.target.value)}
                placeholder="Local"
                className="w-full rounded-[14px] border border-white/25 bg-white/10 px-3.5 py-2.5 text-[13px] text-white placeholder-white/50 outline-none"
              />
              <textarea
                rows={2}
                value={evDesc}
                onChange={(e) => setEvDesc(e.target.value)}
                placeholder="Resumo da pauta..."
                className="w-full resize-none rounded-[14px] border border-white/25 bg-white/10 px-3.5 py-2 text-[13px] text-white placeholder-white/50 outline-none"
              />
              <button
                type="submit"
                className="w-full cursor-pointer rounded-full bg-white py-3 text-[13.5px] font-semibold text-[#020856]"
              >
                Adicionar evento
              </button>
            </form>
          </div>
        )}

        {/* TAB: INBOX */}
        {tab === "inbox" && (
          <div className="glass-card space-y-3 rounded-[24px] p-5">
            <h2 className="font-[family-name:var(--font-cormorant)] text-[24px]">
              Mensagens dos moradores ({data.inbox.length})
            </h2>
            {data.inbox.length === 0 ? (
              <p className="text-[13px] text-white/65">
                Nenhuma mensagem na caixa do condomínio ainda.
              </p>
            ) : (
              data.inbox.map((msg) => (
                <div
                  key={msg.id}
                  className="rounded-[18px] border border-white/15 bg-white/8 p-4 space-y-2"
                >
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="font-medium">
                      {msg.senderName} ({msg.senderRole})
                    </span>
                    <span className="text-white/60">Para: {msg.recipientLabel}</span>
                  </div>
                  <p className="text-[13px] font-light text-white/90">
                    {msg.body}
                  </p>
                  <div className="flex gap-2 pt-1">
                    <input
                      type="text"
                      value={replyTextByUser[msg.userId] || ""}
                      onChange={(e) =>
                        setReplyTextByUser((prev) => ({
                          ...prev,
                          [msg.userId]: e.target.value,
                        }))
                      }
                      placeholder="Responder diretamente para a inbox deste morador..."
                      className="flex-1 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-[12.5px] text-white placeholder-white/50 outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        handleReplyInbox(msg.userId, msg.senderRole)
                      }
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-white px-3.5 py-1.5 text-[12px] font-semibold text-[#020856]"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Responder
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB: MORADORES */}
        {tab === "moradores" && (
          <div className="glass-card space-y-3 rounded-[24px] p-5">
            <h2 className="font-[family-name:var(--font-cormorant)] text-[24px]">
              Moradores vinculados ({data.members.length})
            </h2>
            {data.members.map((m) => (
              <div
                key={m.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] border border-white/15 bg-white/8 p-3.5"
              >
                <div>
                  <p className="text-[14px] font-medium">
                    {m.name}{" "}
                    <span className="text-[12px] font-light text-blue-200">
                      · {m.unit}
                    </span>
                  </p>
                  <p className="text-[12px] text-white/65">
                    {m.email} · Facial:{" "}
                    {m.facialEnabled ? "Ativo" : "Não cadastrado"}
                  </p>
                </div>

                {data.membership.role === "syndic" ? (
                  <select
                    value={m.role}
                    onChange={(e) =>
                      handleUpdateRole(
                        m.id,
                        e.target.value as "resident" | "doorman" | "syndic"
                      )
                    }
                    className="rounded-full border border-white/25 bg-[#0a1478] px-3 py-1.5 text-[12px] text-white outline-none"
                  >
                    <option value="resident">Morador</option>
                    <option value="doorman">Portaria</option>
                    <option value="syndic">Síndico</option>
                  </select>
                ) : (
                  <span className="rounded-full bg-white/15 px-3 py-1 text-[11.5px]">
                    {m.role}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
