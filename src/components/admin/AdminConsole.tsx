"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  BarChart3,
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
import { FinanceBento } from "@/components/ui/finance-bento";
import { buildCondoFinanceData } from "@/data/condoFinanceData";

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
  allMemberships?: Array<{
    id: string;
    role: string;
    unit: string;
    isActive: boolean;
    condo: { id: string; code: string; name: string; neighborhood: string };
  }>;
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
  | "financeiro"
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

  const [pinLookup, setPinLookup] = useState("");

  const [pkgUnit, setPkgUnit] = useState("");
  const [pkgCarrier, setPkgCarrier] = useState("Mercado Livre");
  const [pkgDesc, setPkgDesc] = useState("Caixa · Portaria Principal");

  const [noticeTitle, setNoticeTitle] = useState("");
  const [noticeCategory, setNoticeCategory] = useState<
    "Manutenção" | "Financeiro" | "Segurança" | "Comunidade"
  >("Comunidade");
  const [noticeBody, setNoticeBody] = useState("");

  const [evTitle, setEvTitle] = useState("");
  const [evDate, setEvDate] = useState("");
  const [evLocation, setEvLocation] = useState("Salão de Festas");
  const [evDesc, setEvDesc] = useState("");
  const [evType, setEvType] = useState<"assembleia" | "sorteio" | "eleicao">(
    "assembleia"
  );

  const [replyTextByUser, setReplyTextByUser] = useState<
    Record<string, string>
  >({});

  const financeData = useMemo(() => buildCondoFinanceData(), []);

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

  const handleSwitchCondo = async (membershipId: string) => {
    const res = await fetch("/api/condos/switch", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ membershipId }),
    });
    if (res.ok) {
      await fetchAdmin();
      notify("Condomínio alternado no painel!");
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black text-white">
        <Loader2 className="h-7 w-7 animate-spin text-[#E8FF1F]" />
      </div>
    );
  }

  if (forbidden || !data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-black px-6 text-center text-white">
        <Shield className="h-12 w-12 text-[#E8FF1F]" />
        <h1 className="mt-4 text-[32px] font-bold tracking-[-0.03em]">
          Acesso restrito
        </h1>
        <p className="mt-2 max-w-md text-[14px] text-white/60">
          Este painel é exclusivo para o Síndico e a Portaria do condomínio.
        </p>
        <Link
          href="/app"
          className="mt-6 rounded-full bg-white px-6 py-2.5 text-[13.5px] font-semibold text-black"
        >
          Voltar para o App do Morador
        </Link>
      </div>
    );
  }

  const tabs: Array<{ id: AdminTab; label: string; icon: React.ElementType }> = [
    { id: "portaria", label: "Portaria & PINs", icon: KeyRound },
    { id: "financeiro", label: "Financeiro", icon: BarChart3 },
    { id: "encomendas", label: "Encomendas", icon: Package },
    { id: "ocorrencias", label: "Ocorrências", icon: AlertCircle },
    { id: "avisos", label: "Avisos & Eventos", icon: Megaphone },
    { id: "inbox", label: "Inbox", icon: MessageSquare },
    { id: "moradores", label: "Moradores", icon: Users },
  ];

  return (
    <div
      className="min-h-screen w-full bg-black text-white"
      style={{ fontFamily: "var(--font-geist), system-ui, sans-serif" }}
    >
      {toast && (
        <div className="pointer-events-none fixed inset-x-4 top-5 z-50 flex justify-center animate-screen-in">
          <div className="rounded-full border border-white/20 bg-zinc-950/95 px-5 py-2 text-[12.5px] font-medium text-[#E8FF1F] shadow-2xl backdrop-blur-xl">
            {toast}
          </div>
        </div>
      )}

      <div className="mx-auto max-w-[1320px] space-y-5 px-4 py-5 sm:px-6 sm:py-7">
        {/* Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/app"
              className="inline-flex h-[34px] items-center gap-1 rounded-[14px] border border-white/12 bg-white/[0.08] px-3 text-[12.5px] font-medium text-white/85 hover:bg-white/15"
            >
              <ChevronLeft className="h-4 w-4" />
              App Morador
            </Link>
            <h1 className="text-[24px] font-bold tracking-[-0.03em] sm:text-[28px]">
              Republic Admin
            </h1>
            <span className="hidden text-[14px] font-medium text-white/40 sm:inline">
              {data.condo.name} · {data.condo.neighborhood}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {data.allMemberships && data.allMemberships.length > 1 && (
              <select
                value={data.membership.id}
                onChange={(e) => handleSwitchCondo(e.target.value)}
                aria-label="Selecionar condomínio"
                className="h-[36px] rounded-[14px] border border-white/15 bg-white/[0.08] px-3 text-[12.5px] font-medium text-white outline-none"
              >
                {data.allMemberships.map((m) => (
                  <option key={m.id} value={m.id} className="bg-zinc-950">
                    {m.condo.name} ({m.condo.code})
                  </option>
                ))}
              </select>
            )}

            <div className="inline-flex items-center gap-2.5 rounded-[14px] border border-white/12 bg-white/[0.08] px-3.5 py-1.5">
              <span className="text-[11.5px] text-white/55">Cód. moradores:</span>
              <span className="font-mono text-[15px] font-bold tracking-[0.14em] text-[#E8FF1F]">
                {data.condo.code}
              </span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(data.condo.code).catch(() => {});
                  notify(`Código ${data.condo.code} copiado!`);
                }}
                className="cursor-pointer rounded-md bg-white/10 p-1 hover:bg-white/20"
              >
                <Copy className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </header>

        {/* Bento KPI Row */}
        <div className="grid grid-cols-2 gap-[14px] lg:grid-cols-4">
          <div className="relative overflow-hidden rounded-[24px] p-5" style={{ background: "linear-gradient(180deg, #b9a6ff 0%, #2e43ff 40%, #6d7dff 100%)" }}>
            <div className="pointer-events-none absolute inset-x-[10%] top-[16%] -bottom-[6%] rounded-[90px] bg-[#05082a] blur-[50px]" />
            <div className="relative z-10">
              <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-white/65">
                Moradores
              </p>
              <p className="mt-3 text-[40px] font-extralight leading-none tracking-[-0.04em]">
                {data.members.length}
              </p>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[24px] p-5" style={{ background: "linear-gradient(180deg, #f4ffb8 0%, #a3c400 40%, #c9e03a 100%)" }}>
            <div className="pointer-events-none absolute inset-x-[10%] top-[16%] -bottom-[6%] rounded-[90px] bg-[#121700] blur-[50px]" />
            <div className="relative z-10">
              <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-white/75">
                PINs ativos
              </p>
              <p className="mt-3 text-[40px] font-extralight leading-none tracking-[-0.04em]">
                {data.authorizations.filter((a) => a.status === "active").length}
              </p>
            </div>
          </div>

          <div className="rounded-[24px] border border-white/12 bg-white/[0.06] p-5 backdrop-blur-xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-white/55">
              Encomendas pendentes
            </p>
            <p className="mt-3 text-[40px] font-extralight leading-none tracking-[-0.04em] text-[#FFB37A]">
              {data.packages.filter((p) => p.status === "waiting").length}
            </p>
          </div>

          <div className="rounded-[24px] border border-white/12 bg-white/[0.06] p-5 backdrop-blur-xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-white/55">
              Ocorrências abertas
            </p>
            <p className="mt-3 text-[40px] font-extralight leading-none tracking-[-0.04em] text-[#E8FF1F]">
              {data.occurrences.filter((o) => o.status !== "Resolvida").length}
            </p>
          </div>
        </div>

        {/* Segmented Admin Tabs */}
        <div className="flex flex-wrap gap-1.5 rounded-[18px] border border-white/12 bg-white/[0.06] p-1.5">
          {tabs.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[12px] px-3.5 py-2 text-[12.5px] font-semibold transition ${
                  tab === item.id
                    ? "bg-white text-black"
                    : "text-white/60 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* TAB: FINANCEIRO (Live FinanceBento!) */}
        {tab === "financeiro" && (
          <div className="animate-screen-in">
            <FinanceBento
              data={financeData}
              title="Balanço Financeiro"
              subtitle={`${data.condo.name} · Prestação de contas`}
              credit={false}
            />
          </div>
        )}

        {/* TAB: PORTARIA & PINS */}
        {tab === "portaria" && (
          <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
            <form
              onSubmit={handlePinCheckIn}
              className="h-fit space-y-3 rounded-[28px] border border-white/12 bg-white/[0.06] p-6 backdrop-blur-xl"
            >
              <h2 className="text-[18px] font-semibold tracking-[-0.02em]">
                Validar PIN na Guarita
              </h2>
              <p className="text-[12.5px] text-white/55">
                Digite o PIN apresentado pelo visitante ou prestador (ex: 482-910).
              </p>
              <input
                type="text"
                required
                value={pinLookup}
                onChange={(e) => setPinLookup(e.target.value)}
                placeholder="000-000"
                className="w-full rounded-[16px] border border-white/15 bg-black px-4 py-3 text-center font-mono text-[22px] tracking-[0.2em] text-[#E8FF1F] placeholder-white/30 outline-none focus:border-[#E8FF1F]"
              />
              <button
                type="submit"
                className="w-full cursor-pointer rounded-full bg-[#E8FF1F] py-3 text-[13.5px] font-semibold text-black hover:brightness-95"
              >
                Validar e registrar entrada
              </button>
            </form>

            <div className="space-y-2.5 rounded-[28px] border border-white/12 bg-white/[0.06] p-6 backdrop-blur-xl">
              <h2 className="text-[18px] font-semibold tracking-[-0.02em]">
                Autorizações ({data.authorizations.length})
              </h2>
              {data.authorizations.length === 0 ? (
                <p className="text-[13px] text-white/50">
                  Nenhuma liberação cadastrada ainda.
                </p>
              ) : (
                data.authorizations.map((a) => (
                  <div
                    key={a.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] border border-white/10 bg-black/45 p-3.5"
                  >
                    <div>
                      <p className="text-[14px] font-semibold">
                        {a.visitorName}{" "}
                        <span className="text-[12px] font-normal text-white/55">
                          · {a.visitorRole} · {a.unit}
                        </span>
                      </p>
                      <p className="text-[12px] text-white/55">
                        {a.validLabel} · PIN{" "}
                        <strong className="font-mono text-[#E8FF1F]">
                          {a.pin}
                        </strong>
                      </p>
                    </div>
                    {a.status === "active" ? (
                      <button
                        type="button"
                        onClick={() => handleDirectCheckIn(a.id)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#E8FF1F] px-3.5 py-1.5 text-[12px] font-semibold text-black"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Dar entrada
                      </button>
                    ) : (
                      <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] text-white/60">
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
          <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
            <form
              onSubmit={handleCreatePackage}
              className="h-fit space-y-3 rounded-[28px] border border-white/12 bg-white/[0.06] p-6"
            >
              <h2 className="text-[18px] font-semibold">
                Registrar encomenda
              </h2>
              <input
                type="text"
                required
                value={pkgUnit}
                onChange={(e) => setPkgUnit(e.target.value)}
                placeholder="Unidade (ex: Ap. 82 · Torre A)"
                className="w-full rounded-[14px] border border-white/15 bg-black px-3.5 py-2.5 text-[13px] text-white placeholder-white/40 outline-none"
              />
              <input
                type="text"
                required
                value={pkgCarrier}
                onChange={(e) => setPkgCarrier(e.target.value)}
                placeholder="Transportadora"
                className="w-full rounded-[14px] border border-white/15 bg-black px-3.5 py-2.5 text-[13px] text-white outline-none"
              />
              <input
                type="text"
                required
                value={pkgDesc}
                onChange={(e) => setPkgDesc(e.target.value)}
                placeholder="Descrição / Armário"
                className="w-full rounded-[14px] border border-white/15 bg-black px-3.5 py-2.5 text-[13px] text-white outline-none"
              />
              <button
                type="submit"
                className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#E8FF1F] py-3 text-[13.5px] font-semibold text-black"
              >
                <Plus className="h-4 w-4" />
                Registrar na portaria
              </button>
            </form>

            <div className="space-y-2.5 rounded-[28px] border border-white/12 bg-white/[0.06] p-6">
              <h2 className="text-[18px] font-semibold">
                Todas as encomendas ({data.packages.length})
              </h2>
              {data.packages.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] border border-white/10 bg-black/45 p-3.5"
                >
                  <div>
                    <p className="text-[14px] font-semibold">
                      {p.unit} · {p.carrier}
                    </p>
                    <p className="text-[12px] text-white/55">
                      {p.description} · Código{" "}
                      <strong className="font-mono text-[#E8FF1F]">
                        {p.pickupCode}
                      </strong>
                    </p>
                  </div>
                  {p.status === "waiting" ? (
                    <button
                      type="button"
                      onClick={() => handleMarkPackagePicked(p.id)}
                      className="cursor-pointer rounded-full bg-white px-3.5 py-1.5 text-[12px] font-semibold text-black"
                    >
                      Dar baixa
                    </button>
                  ) : (
                    <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] text-white/60">
                      Retirada
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: OCORRÊNCIAS */}
        {tab === "ocorrencias" && (
          <div className="space-y-3 rounded-[28px] border border-white/12 bg-white/[0.06] p-6">
            <h2 className="text-[18px] font-semibold">
              Ocorrências ({data.occurrences.length})
            </h2>
            {data.occurrences.map((occ) => (
              <div
                key={occ.id}
                className="space-y-2 rounded-[20px] border border-white/10 bg-black/45 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11.5px] text-white/55">
                    {occ.protocol} · {occ.unit} · {occ.category}
                  </span>
                  <div className="flex gap-1.5">
                    {(["Aberta", "Em análise", "Resolvida"] as const).map(
                      (st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() =>
                            handleUpdateOccurrence(
                              occ.id,
                              st,
                              occ.adminNote ?? undefined
                            )
                          }
                          className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                            occ.status === st
                              ? "bg-[#E8FF1F] text-black"
                              : "border border-white/15 bg-white/5 text-white/70"
                          }`}
                        >
                          {st}
                        </button>
                      )
                    )}
                  </div>
                </div>
                <h3 className="text-[14.5px] font-semibold">{occ.title}</h3>
                <p className="text-[12.5px] text-white/60">
                  {occ.description} ({occ.location})
                </p>
              </div>
            ))}
          </div>
        )}

        {/* TAB: AVISOS & EVENTOS */}
        {tab === "avisos" && (
          <div className="grid gap-4 lg:grid-cols-2">
            <form
              onSubmit={handleCreateNotice}
              className="space-y-3 rounded-[28px] border border-white/12 bg-white/[0.06] p-6"
            >
              <h2 className="flex items-center gap-2 text-[18px] font-semibold">
                <Megaphone className="h-4 w-4 text-[#E8FF1F]" />
                Publicar aviso oficial
              </h2>
              <input
                type="text"
                required
                value={noticeTitle}
                onChange={(e) => setNoticeTitle(e.target.value)}
                placeholder="Título do comunicado"
                className="w-full rounded-[14px] border border-white/15 bg-black px-3.5 py-2.5 text-[13px] text-white placeholder-white/40 outline-none"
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
                className="w-full rounded-[14px] border border-white/15 bg-zinc-950 px-3 py-2.5 text-[13px] text-white outline-none"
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
                className="w-full resize-none rounded-[14px] border border-white/15 bg-black px-3.5 py-2.5 text-[13px] text-white placeholder-white/40 outline-none"
              />
              <button
                type="submit"
                className="w-full cursor-pointer rounded-full bg-[#E8FF1F] py-3 text-[13.5px] font-semibold text-black"
              >
                Publicar aviso
              </button>
            </form>

            <form
              onSubmit={handleCreateEvent}
              className="space-y-3 rounded-[28px] border border-white/12 bg-white/[0.06] p-6"
            >
              <h2 className="flex items-center gap-2 text-[18px] font-semibold">
                <Calendar className="h-4 w-4 text-[#E8FF1F]" />
                Agendar evento / assembleia
              </h2>
              <input
                type="text"
                required
                value={evTitle}
                onChange={(e) => setEvTitle(e.target.value)}
                placeholder="Ex: Sorteio de vagas: 21/01/2026 - Estacionamento -1"
                className="w-full rounded-[14px] border border-white/15 bg-black px-3.5 py-2.5 text-[13px] text-white placeholder-white/40 outline-none"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={evDate}
                  onChange={(e) => setEvDate(e.target.value)}
                  placeholder="Data e hora"
                  className="rounded-[14px] border border-white/15 bg-black px-3.5 py-2.5 text-[13px] text-white placeholder-white/40 outline-none"
                />
                <select
                  value={evType}
                  onChange={(e) =>
                    setEvType(
                      e.target.value as "assembleia" | "sorteio" | "eleicao"
                    )
                  }
                  className="rounded-[14px] border border-white/15 bg-zinc-950 px-3 py-2.5 text-[13px] text-white outline-none"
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
                className="w-full rounded-[14px] border border-white/15 bg-black px-3.5 py-2.5 text-[13px] text-white placeholder-white/40 outline-none"
              />
              <textarea
                rows={2}
                value={evDesc}
                onChange={(e) => setEvDesc(e.target.value)}
                placeholder="Resumo da pauta..."
                className="w-full resize-none rounded-[14px] border border-white/15 bg-black px-3.5 py-2 text-[13px] text-white placeholder-white/40 outline-none"
              />
              <button
                type="submit"
                className="w-full cursor-pointer rounded-full bg-white py-3 text-[13.5px] font-semibold text-black"
              >
                Adicionar evento
              </button>
            </form>
          </div>
        )}

        {/* TAB: INBOX */}
        {tab === "inbox" && (
          <div className="space-y-3 rounded-[28px] border border-white/12 bg-white/[0.06] p-6">
            <h2 className="text-[18px] font-semibold">
              Mensagens dos moradores ({data.inbox.length})
            </h2>
            {data.inbox.map((msg) => (
              <div
                key={msg.id}
                className="space-y-2 rounded-[18px] border border-white/10 bg-black/45 p-4"
              >
                <div className="flex items-center justify-between text-[12px]">
                  <span className="font-semibold">
                    {msg.senderName} ({msg.senderRole})
                  </span>
                  <span className="text-white/50">
                    Para: {msg.recipientLabel}
                  </span>
                </div>
                <p className="text-[13px] text-white/85">{msg.body}</p>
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
                    placeholder="Responder para a inbox deste morador..."
                    className="flex-1 rounded-full border border-white/15 bg-black px-3.5 py-1.5 text-[12.5px] text-white placeholder-white/40 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      handleReplyInbox(msg.userId, msg.senderRole)
                    }
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#E8FF1F] px-3.5 py-1.5 text-[12px] font-semibold text-black"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Responder
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB: MORADORES */}
        {tab === "moradores" && (
          <div className="space-y-3 rounded-[28px] border border-white/12 bg-white/[0.06] p-6">
            <h2 className="text-[18px] font-semibold">
              Moradores vinculados ({data.members.length})
            </h2>
            {data.members.map((m) => (
              <div
                key={m.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] border border-white/10 bg-black/45 p-3.5"
              >
                <div>
                  <p className="text-[14px] font-semibold">
                    {m.name}{" "}
                    <span className="text-[12px] font-normal text-[#E8FF1F]">
                      · {m.unit}
                    </span>
                  </p>
                  <p className="text-[12px] text-white/55">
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
                    className="rounded-full border border-white/15 bg-zinc-950 px-3 py-1.5 text-[12px] text-white outline-none"
                  >
                    <option value="resident">Morador</option>
                    <option value="doorman">Portaria</option>
                    <option value="syndic">Síndico</option>
                  </select>
                ) : (
                  <span className="rounded-full bg-white/10 px-3 py-1 text-[11.5px]">
                    {m.role}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
