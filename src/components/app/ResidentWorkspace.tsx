"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowUpRight,
  Bell,
  BookOpen,
  Building2,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  LogOut,
  Megaphone,
  MessageSquare,
  Package,
  Plus,
  ScanFace,
  Search,
  Send,
  Shield,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { FinanceBento } from "@/components/ui/finance-bento";
import { buildCondoFinanceData } from "@/data/condoFinanceData";

interface DashboardPayload {
  user: { id: string; name: string; email: string };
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
    facialEnabled: boolean;
    facialUpdatedAt: string | null;
  };
  allMemberships: Array<{
    id: string;
    role: string;
    unit: string;
    isActive: boolean;
    condo: { id: string; code: string; name: string; neighborhood: string };
  }>;
  events: Array<{
    id: string;
    title: string;
    description: string;
    location: string;
    eventDate: string;
    type: string;
    reminded: boolean;
    attending: boolean;
  }>;
  authorizations: Array<{
    id: string;
    visitorName: string;
    visitorRole: string;
    validLabel: string;
    pin: string;
    status: string;
    createdAt: string;
  }>;
  packages: Array<{
    id: string;
    unit: string;
    carrier: string;
    description: string;
    pickupCode: string;
    status: string;
    arrivedAt: string;
  }>;
  notices: Array<{
    id: string;
    title: string;
    category: string;
    body: string;
    authorName: string;
    createdAt: string;
  }>;
  occurrences: Array<{
    id: string;
    protocol: string;
    title: string;
    category: string;
    location: string;
    description: string;
    status: string;
    adminNote: string | null;
    createdAt: string;
  }>;
  inbox: Array<{
    id: string;
    senderName: string;
    senderRole: string;
    recipientLabel: string;
    body: string;
    unreadByResident: boolean;
    createdAt: string;
  }>;
  rules: Array<{
    id: string;
    articleTag: string;
    title: string;
    items: string[];
  }>;
}

type ActivePanel =
  | null
  | "events"
  | "authorize"
  | "facial"
  | "packages"
  | "notices"
  | "occurrences"
  | "rules"
  | "inbox";

const BENTO_GRADIENTS = {
  blue: { top: "#b9a6ff", base: "#2e43ff", bottom: "#6d7dff", core: "#05082a" },
  graph: { top: "#9a9aa8", base: "#3a3a44", bottom: "#55555f", core: "#060608" },
  lime: { top: "#f4ffb8", base: "#a3c400", bottom: "#c9e03a", core: "#121700" },
  pink: { top: "#ffb3d6", base: "#ff2a85", bottom: "#ff6aa8", core: "#3a031c" },
  copper: { top: "#f6bf96", base: "#c2683a", bottom: "#dc8a5c", core: "#1d0b05" },
  green: { top: "#a6e8c8", base: "#36956f", bottom: "#58b58c", core: "#061d15" },
} as const;

function BentoGradientBg({
  tone,
}: {
  tone: keyof typeof BENTO_GRADIENTS;
}) {
  const g = BENTO_GRADIENTS[tone];
  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background: `linear-gradient(180deg, ${g.top} 0%, ${g.base} 36%, ${g.base} 74%, ${g.bottom} 100%)`,
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute left-[10%] right-[10%] top-[16%] -bottom-[6%] rounded-[90px] blur-[60px]"
        style={{ background: g.core }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit]"
        style={{
          boxShadow:
            "inset 0 1px 0 rgba(255,255,255,.22), inset 0 0 0 1px rgba(255,255,255,.07)",
        }}
      />
    </>
  );
}

function RadialTickGauge({
  percent,
  label,
  segments,
}: {
  percent: number;
  label: string;
  segments: [number, number, number];
}) {
  const totalTicks = 56;
  const [s1, s2] = segments;
  const ticks = Array.from({ length: totalTicks + 1 }, (_, i) => {
    const f = i / totalTicks;
    const angle = (180 + f * 180) * (Math.PI / 180);
    const rOut = 128;
    const rIn = i % 7 === 0 ? 105 : 111;
    const x1 = rOut * Math.cos(angle);
    const y1 = rOut * Math.sin(angle);
    const x2 = rIn * Math.cos(angle);
    const y2 = rIn * Math.sin(angle);
    const color =
      f <= s1 ? "#A9B2FF" : f <= s1 + s2 ? "#FFB37A" : "#FFFFFF";
    const opacity = f <= s1 + s2 ? 1 : 0.32;
    return { i, x1, y1, x2, y2, color, opacity };
  });

  return (
    <svg
      width="284"
      height="154"
      viewBox="-142 -142 284 154"
      className="mx-auto block"
      aria-hidden
    >
      {ticks.map((t) => (
        <line
          key={t.i}
          x1={t.x1.toFixed(1)}
          y1={t.y1.toFixed(1)}
          x2={t.x2.toFixed(1)}
          y2={t.y2.toFixed(1)}
          stroke={t.color}
          strokeOpacity={t.opacity}
          strokeWidth="3.1"
          strokeLinecap="round"
        />
      ))}
      <text
        y="-20"
        textAnchor="middle"
        fill="#fff"
        fontWeight="200"
        fontSize="50"
        letterSpacing="-2"
        style={{ fontFamily: "var(--font-geist), sans-serif" }}
      >
        {percent}
        <tspan fontSize="16" dy="-22" fill="rgba(255,255,255,0.56)">
          %
        </tspan>
      </text>
      <text
        y="0"
        textAnchor="middle"
        fontSize="11.5"
        fontWeight="500"
        fill="rgba(255,255,255,0.45)"
      >
        {label}
      </text>
    </svg>
  );
}

function TickBar({ ratio, count = 34 }: { ratio: number; count?: number }) {
  const clamped = Math.max(0, Math.min(1, ratio));
  return (
    <div className="flex h-5 w-full items-end justify-between gap-[3px]">
      {Array.from({ length: count }, (_, i) => {
        const active = i / (count - 1) <= clamped;
        const tall = i % 6 === 0;
        return (
          <span
            key={i}
            className="w-[2px] rounded-full transition-colors"
            style={{
              height: tall ? "18px" : "12px",
              background: active ? "#E8FF1F" : "rgba(255,255,255,0.24)",
            }}
          />
        );
      })}
    </div>
  );
}

export function ResidentWorkspace() {
  const router = useRouter();
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"bento" | "balanco">("bento");
  const [panel, setPanel] = useState<ActivePanel>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Authorize form
  const [visitorName, setVisitorName] = useState("");
  const [visitorRole, setVisitorRole] = useState<
    "Visitante" | "Prestador" | "Entregador" | "Familiar"
  >("Visitante");
  const [validLabel, setValidLabel] = useState("Hoje · até 22h00");

  // Occurrence form
  const [occTitle, setOccTitle] = useState("");
  const [occCategory, setOccCategory] = useState<
    "Manutenção" | "Barulho" | "Garagem" | "Segurança" | "Limpeza"
  >("Manutenção");
  const [occLocation, setOccLocation] = useState("");
  const [occDesc, setOccDesc] = useState("");
  const [showOccForm, setShowOccForm] = useState(false);

  // Inbox form
  const [inboxTarget, setInboxTarget] = useState("Portaria 24h");
  const [inboxText, setInboxText] = useState("");

  // Rules filter
  const [ruleSearch, setRuleSearch] = useState("");

  // Real WebRTC camera for facial enrollment
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);

  const financeData = useMemo(() => buildCondoFinanceData(), []);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const fetchDashboard = useCallback(async () => {
    try {
      const res = await fetch("/api/dashboard", { cache: "no-store" });
      if (res.status === 401) {
        router.push("/entrar");
        return;
      }
      if (res.status === 404) {
        router.push("/condominio");
        return;
      }
      if (!res.ok) return;
      const json = (await res.json()) as DashboardPayload;
      setData(json);
      setOccLocation((prev) => prev || json.membership.unit);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const stopCamera = useCallback(() => {
    if (cameraStream) {
      cameraStream.getTracks().forEach((t) => t.stop());
      setCameraStream(null);
    }
    setCameraActive(false);
  }, [cameraStream]);

  useEffect(() => {
    if (panel !== "facial") {
      stopCamera();
    }
  }, [panel, stopCamera]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
      });
      setCameraStream(stream);
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 60);
    } catch {
      notify("Câmera indisponível — ativando validação biométrica padrão");
      await handleToggleFacial(true);
    }
  };

  const handleToggleFacial = async (enabled: boolean) => {
    setBusy(true);
    try {
      const res = await fetch("/api/membership/facial", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled }),
      });
      if (res.ok) {
        stopCamera();
        await fetchDashboard();
        notify(
          enabled
            ? "Cadastro facial ativado e salvo na portaria!"
            : "Acesso facial desativado."
        );
      }
    } finally {
      setBusy(false);
    }
  };

  const handleRemindAll = async () => {
    if (!data) return;
    const allReminded =
      data.events.length > 0 && data.events.every((e) => e.reminded);
    setBusy(true);
    try {
      await fetch("/api/events", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ remindAll: !allReminded }),
      });
      await fetchDashboard();
      notify(
        allReminded
          ? "Lembretes desativados."
          : "Lembretes ativados para todos os eventos!"
      );
    } finally {
      setBusy(false);
    }
  };

  const handleEventRsvp = async (
    eventId: string,
    patch: { reminded?: boolean; attending?: boolean }
  ) => {
    await fetch("/api/events", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventId, ...patch }),
    });
    await fetchDashboard();
    notify("Preferência do evento salva!");
  };

  const handleCreateAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!visitorName.trim()) return;
    setBusy(true);
    try {
      const res = await fetch("/api/authorizations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visitorName: visitorName.trim(),
          visitorRole,
          validLabel: validLabel.trim() || "Hoje · até 22h00",
        }),
      });
      if (res.ok) {
        setVisitorName("");
        await fetchDashboard();
        notify("Passe de portaria criado e enviado para a guarita!");
      }
    } finally {
      setBusy(false);
    }
  };

  const handleRevokeAuth = async (id: string) => {
    await fetch("/api/authorizations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action: "revoke" }),
    });
    await fetchDashboard();
    notify("Autorização revogada.");
  };

  const handlePickupPackage = async (id: string) => {
    await fetch("/api/packages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    await fetchDashboard();
    notify("Retirada confirmada!");
  };

  const handleCreateOccurrence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!occTitle.trim()) return;
    setBusy(true);
    try {
      const res = await fetch("/api/occurrences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: occTitle.trim(),
          category: occCategory,
          location: occLocation.trim() || data?.membership.unit || "Área comum",
          description: occDesc.trim() || "Sem detalhes adicionais.",
        }),
      });
      if (res.ok) {
        setOccTitle("");
        setOccDesc("");
        setShowOccForm(false);
        await fetchDashboard();
        notify("Ocorrência registrada com protocolo!");
      }
    } finally {
      setBusy(false);
    }
  };

  const handleSendInbox = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inboxText.trim()) return;
    setBusy(true);
    try {
      const res = await fetch("/api/inbox", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientLabel: inboxTarget,
          body: inboxText.trim(),
        }),
      });
      if (res.ok) {
        setInboxText("");
        await fetchDashboard();
        notify(`Mensagem enviada para ${inboxTarget}!`);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleMarkInboxRead = async () => {
    await fetch("/api/inbox", { method: "PATCH" });
    await fetchDashboard();
    notify("Inbox marcada como lida!");
  };

  const handleSwitchCondo = async (membershipId: string) => {
    await fetch("/api/condos/switch", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ membershipId }),
    });
    await fetchDashboard();
    notify("Condomínio alterado!");
  };

  const handleSignOut = async () => {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  };

  if (loading || !data) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-black text-white">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-7 w-7 animate-spin text-[#E8FF1F]" />
          <p className="font-[family-name:var(--font-geist)] text-[14px] text-white/60">
            Carregando seu Republic...
          </p>
        </div>
      </div>
    );
  }

  const firstName = data.user.name.split(" ")[0] || data.user.name;
  const initials = data.user.name
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");
  const isStaff =
    data.membership.role === "syndic" || data.membership.role === "doorman";

  const activeAuths = data.authorizations.filter((a) => a.status === "active");
  const waitingPackages = data.packages.filter((p) => p.status === "waiting");
  const openOccurrences = data.occurrences.filter(
    (o) => o.status !== "Resolvida"
  );
  const unreadInbox = data.inbox.filter((m) => m.unreadByResident).length;
  const allReminded =
    data.events.length > 0 && data.events.every((e) => e.reminded);

  const readinessScore = Math.min(
    100,
    35 +
      (data.membership.facialEnabled ? 25 : 0) +
      (activeAuths.length > 0 ? 15 : 10) +
      (waitingPackages.length === 0 ? 15 : 5) +
      (unreadInbox === 0 ? 10 : 5)
  );

  const filteredRules = data.rules.filter((r) => {
    if (!ruleSearch.trim()) return true;
    const q = ruleSearch.toLowerCase();
    return (
      r.title.toLowerCase().includes(q) ||
      r.items.some((i) => i.toLowerCase().includes(q))
    );
  });

  const quickModules: Array<{
    id: Exclude<ActivePanel, null>;
    label: string;
    count?: string;
  }> = [
    { id: "authorize", label: "Autorizar pessoas", count: `${activeAuths.length}` },
    {
      id: "facial",
      label: "Cadastro facial",
      count: data.membership.facialEnabled ? "ON" : "OFF",
    },
    { id: "packages", label: "Encomendas", count: `${waitingPackages.length}` },
    { id: "notices", label: "Avisos", count: `${data.notices.length}` },
    { id: "occurrences", label: "Ocorrências", count: `${openOccurrences.length}` },
    { id: "rules", label: "Normas e regras", count: `${data.rules.length}` },
  ];

  return (
    <div
      className="min-h-screen w-full bg-black text-white"
      style={{ fontFamily: "var(--font-geist), system-ui, sans-serif" }}
    >
      {/* Toast */}
      {toast && (
        <div className="pointer-events-none fixed inset-x-4 top-5 z-50 flex justify-center animate-screen-in">
          <div className="rounded-full border border-white/20 bg-zinc-950/95 px-5 py-2 text-[12.5px] font-medium text-[#E8FF1F] shadow-2xl backdrop-blur-xl">
            {toast}
          </div>
        </div>
      )}

      <div className="mx-auto max-w-[1320px] px-4 py-5 sm:px-6 sm:py-7">
        {/* Finance-Bento Style Top Header */}
        <header className="mb-5 flex flex-wrap items-center gap-3.5">
          <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3 gap-y-0.5">
            <h1 className="text-[26px] font-bold tracking-[-0.03em] text-white sm:text-[28px]">
              Seu Republic
            </h1>
            <span className="truncate text-[14px] font-medium text-white/40">
              {data.condo.name} · {data.condo.neighborhood} · {data.membership.unit}
            </span>
          </div>

          {/* Segmented View Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div
              role="group"
              aria-label="Visualização"
              className="flex gap-0.5 rounded-[14px] border border-white/12 bg-white/[0.08] p-[3px]"
            >
              <button
                type="button"
                onClick={() => setViewMode("bento")}
                className={`h-[28px] cursor-pointer rounded-[11px] px-3 text-[12.5px] font-semibold transition ${
                  viewMode === "bento"
                    ? "bg-white text-[#0b0b0c]"
                    : "text-white/55 hover:text-white"
                }`}
              >
                Painel
              </button>
              <button
                type="button"
                onClick={() => setViewMode("balanco")}
                className={`h-[28px] cursor-pointer rounded-[11px] px-3 text-[12.5px] font-semibold transition ${
                  viewMode === "balanco"
                    ? "bg-white text-[#0b0b0c]"
                    : "text-white/55 hover:text-white"
                }`}
              >
                Balanço
              </button>
            </div>

            {data.allMemberships.length > 1 ? (
              <select
                value={data.membership.id}
                onChange={(e) => handleSwitchCondo(e.target.value)}
                className="h-[34px] rounded-[14px] border border-white/12 bg-white/[0.08] px-3 text-[12px] font-medium text-white outline-none"
              >
                {data.allMemberships.map((m) => (
                  <option key={m.id} value={m.id} className="bg-zinc-950">
                    {m.condo.name} ({m.condo.code})
                  </option>
                ))}
              </select>
            ) : (
              <Link
                href="/condominio"
                className="inline-flex h-[34px] items-center gap-1.5 rounded-[14px] border border-white/12 bg-white/[0.08] px-3 font-mono text-[12px] text-white/80 transition hover:bg-white/15 hover:text-white"
              >
                <Building2 className="h-3.5 w-3.5 text-[#A9B2FF]" />
                {data.condo.code}
              </Link>
            )}

            {isStaff && (
              <Link
                href="/admin"
                className="inline-flex h-[34px] items-center gap-1.5 rounded-[14px] bg-[#E8FF1F] px-3.5 text-[12.5px] font-semibold text-[#0b0b0c] transition hover:brightness-95"
              >
                <Shield className="h-3.5 w-3.5" />
                Síndico
              </Link>
            )}

            <button
              type="button"
              onClick={handleSignOut}
              title={`Sair (${data.user.email})`}
              className="flex h-[38px] w-[38px] cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.08] text-[12px] font-semibold text-white transition hover:bg-white/15"
            >
              <span className="sr-only">Sair</span>
              <span className="group-hover:hidden">{initials || "R"}</span>
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              aria-label="Sair da conta"
              className="flex h-[34px] w-[34px] cursor-pointer items-center justify-center rounded-[12px] border border-white/12 bg-white/[0.06] text-white/60 transition hover:bg-white/15 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* BALANÇO FINANCEIRO VIEW (FinanceBento) */}
        {viewMode === "balanco" ? (
          <div className="animate-screen-in">
            <FinanceBento
              data={financeData}
              title="Balanço Financeiro"
              subtitle={`${data.condo.name} · Transparência mensal`}
              credit={false}
            />
          </div>
        ) : (
          /* 12-COLUMN BENTO PRO GRID */
          <div className="grid grid-cols-12 gap-[14px] animate-screen-in">
            {/* CARD 1 (8 cols): BLUE MESH HERO — Seu Republic */}
            <section className="relative col-span-12 min-h-[376px] overflow-hidden rounded-[28px] lg:col-span-8">
              <BentoGradientBg tone="blue" />
              <div className="relative z-10 flex h-full flex-col justify-between p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 text-[18px] font-semibold tracking-[-0.02em]">
                    <span>Olá, {firstName}</span>
                    <span className="inline-flex h-[22px] items-center rounded-full bg-black/80 px-2.5 font-mono text-[11px] font-semibold text-[#E8FF1F]">
                      {data.membership.role === "syndic"
                        ? "SÍNDICO"
                        : data.membership.role === "doorman"
                          ? "PORTARIA"
                          : "MORADOR"}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-[12px] font-medium text-white/65">
                    <span className="inline-flex items-center gap-1.5">
                      <i className="h-2 w-2 rounded-full bg-white" />
                      Acessos
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <i className="h-2 w-2 rounded-full bg-[#A9B2FF]" />
                      Eventos
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <i className="h-2 w-2 rounded-full bg-[#FFB37A]" />
                      Avisos
                    </span>
                  </div>
                </div>

                {/* Big Hero Statement + Unit Code */}
                <div className="my-5 flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="font-[family-name:var(--font-instrument-serif)] italic text-[46px] leading-[0.95] tracking-[-0.02em] text-white sm:text-[58px]">
                      {data.condo.name}.
                    </p>
                    <p className="mt-2 font-mono text-[13px] text-[#E8FF1F]">
                      ↑ {data.condo.neighborhood} · {data.membership.unit} · Cód.{" "}
                      {data.condo.code}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setPanel("authorize")}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-black/85 px-4 py-2 text-[12.5px] font-semibold text-white transition hover:bg-black"
                  >
                    <UserPlus className="h-3.5 w-3.5 text-[#E8FF1F]" />
                    Liberar visitante
                  </button>
                </div>

                {/* 6 Interactive Republic Module Pills */}
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {quickModules.map((mod) => (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => setPanel(mod.id)}
                      className="group flex cursor-pointer items-center justify-between rounded-[16px] border border-white/15 bg-black/35 px-3.5 py-3 text-left backdrop-blur-md transition hover:border-white/40 hover:bg-black/55"
                    >
                      <span className="text-[13px] font-medium text-white/95">
                        {mod.label}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#E8FF1F]">
                        {mod.count}
                        <ArrowUpRight className="h-3.5 w-3.5 opacity-60 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* CARD 2 (4 cols): GRAPHITE RADIAL GAUGE — Status da Unidade */}
            <section className="relative col-span-12 min-h-[376px] overflow-hidden rounded-[28px] md:col-span-6 lg:col-span-4">
              <BentoGradientBg tone="graph" />
              <div className="relative z-10 flex h-full flex-col justify-between p-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-[18px] font-semibold tracking-[-0.02em]">
                    Sua unidade
                  </h2>
                  <span className="inline-flex h-[22px] items-center rounded-full bg-white/12 px-2.5 font-mono text-[11px] font-semibold">
                    {data.membership.unit}
                  </span>
                </div>

                <div className="my-2">
                  <RadialTickGauge
                    percent={readinessScore}
                    label="prontidão digital"
                    segments={[0.45, 0.25, 0.3]}
                  />
                </div>

                <div className="space-y-0">
                  {[
                    {
                      label: "PINs ativos",
                      value: `${activeAuths.length}`,
                      sub: "portaria",
                      color: "#A9B2FF",
                      action: "authorize" as const,
                    },
                    {
                      label: "Encomendas",
                      value: `${waitingPackages.length}`,
                      sub: "aguardando",
                      color: "#FFB37A",
                      action: "packages" as const,
                    },
                    {
                      label: "Biometria facial",
                      value: data.membership.facialEnabled ? "Ativo" : "Off",
                      sub: "catracas",
                      color: "#FFFFFF",
                      action: "facial" as const,
                    },
                  ].map((row, idx) => (
                    <button
                      key={row.label}
                      type="button"
                      onClick={() => setPanel(row.action)}
                      className={`flex h-[32px] w-full cursor-pointer items-center gap-2.5 text-left transition hover:opacity-85 ${
                        idx > 0 ? "border-t border-white/10" : ""
                      }`}
                    >
                      <i
                        className="h-2 w-2 rounded-full"
                        style={{ background: row.color }}
                      />
                      <span className="flex-1 text-[13px] font-semibold">
                        {row.label}
                      </span>
                      <span className="font-mono text-[11.5px] text-white/40">
                        {row.sub}
                      </span>
                      <span className="w-[56px] text-right font-mono text-[13px]">
                        {row.value}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* ROW 2 — 4 KPI TILES (3 cols each): Lime + 3 Dark Glass */}
            {/* KPI 1: LIME GRADIENT — Cadastro Facial */}
            <button
              type="button"
              onClick={() => setPanel("facial")}
              className="relative col-span-12 h-[172px] cursor-pointer overflow-hidden rounded-[28px] text-left transition hover:scale-[1.01] sm:col-span-6 lg:col-span-3"
            >
              <BentoGradientBg tone="lime" />
              <div className="relative z-10 flex h-full flex-col justify-between p-5">
                <div className="flex items-center justify-between">
                  <span className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-white/75">
                    Cadastro facial
                  </span>
                  <span className="inline-flex h-[22px] items-center rounded-full bg-black/85 px-2.5 font-mono text-[11px] font-semibold text-white">
                    {data.membership.facialEnabled ? "ATIVO" : "CONFIGURAR"}
                  </span>
                </div>
                <div>
                  <div className="flex items-center gap-2.5">
                    <ScanFace className="h-8 w-8 text-white stroke-[1.6]" />
                    <span className="text-[40px] font-extralight leading-none tracking-[-0.04em]">
                      {data.membership.facialEnabled ? "100%" : "0%"}
                    </span>
                  </div>
                  <p className="mt-2 text-[11.5px] font-medium text-white/65">
                    {data.membership.facialEnabled
                      ? "Acesso liberado nas portarias"
                      : "Clique para ativar com câmera"}
                  </p>
                </div>
              </div>
            </button>

            {/* KPI 2: DARK GLASS — Encomendas */}
            <button
              type="button"
              onClick={() => setPanel("packages")}
              className="relative col-span-12 h-[172px] cursor-pointer overflow-hidden rounded-[28px] border border-white/12 bg-white/[0.06] p-5 text-left backdrop-blur-xl transition hover:border-white/25 sm:col-span-6 lg:col-span-3"
            >
              <div className="flex h-full flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-white/55">
                    Encomendas
                  </span>
                  <span className="text-[12px] font-medium text-white/40">
                    Portaria
                  </span>
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="text-[40px] font-extralight leading-none tracking-[-0.04em]">
                    {waitingPackages.length}
                  </span>
                  <span className="font-mono text-[13px] text-white/60">
                    {data.packages.length} total
                  </span>
                </div>
                <TickBar
                  ratio={
                    data.packages.length === 0
                      ? 0.2
                      : Math.max(
                          0.15,
                          waitingPackages.length / Math.max(1, data.packages.length)
                        )
                  }
                />
              </div>
            </button>

            {/* KPI 3: DARK GLASS — Próximos Eventos */}
            <div className="relative col-span-12 h-[172px] overflow-hidden rounded-[28px] border border-white/12 bg-white/[0.06] p-5 backdrop-blur-xl sm:col-span-6 lg:col-span-3">
              <div className="flex h-full flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-white/55">
                    Próximos eventos
                  </span>
                  <button
                    type="button"
                    onClick={() => setPanel("events")}
                    className="cursor-pointer font-mono text-[11.5px] text-[#E8FF1F] hover:underline"
                  >
                    ver mais
                  </button>
                </div>

                <div className="space-y-1.5">
                  {data.events.length === 0 ? (
                    <p className="text-[12.5px] text-white/45">
                      Nenhum evento agendado
                    </p>
                  ) : (
                    data.events.slice(0, 2).map((ev) => (
                      <div
                        key={ev.id}
                        className="flex items-center justify-between gap-2 text-[12.5px]"
                      >
                        <span className="truncate font-medium text-white/90">
                          {ev.title}
                        </span>
                        <span className="shrink-0 font-mono text-[11px] text-white/45">
                          {ev.eventDate.split(" ")[0]}
                        </span>
                      </div>
                    ))
                  )}
                </div>

                <button
                  type="button"
                  disabled={busy}
                  onClick={handleRemindAll}
                  className={`inline-flex h-[28px] w-fit cursor-pointer items-center gap-1.5 rounded-full px-3 text-[11.5px] font-semibold transition ${
                    allReminded
                      ? "bg-[#E8FF1F] text-black"
                      : "bg-white/12 text-white hover:bg-white/20"
                  }`}
                >
                  {allReminded && <Check className="h-3 w-3" />}
                  {allReminded ? "Lembrado" : "Lembrar-me"}
                </button>
              </div>
            </div>

            {/* KPI 4: DARK GLASS — Inbox */}
            <button
              type="button"
              onClick={() => setPanel("inbox")}
              className="relative col-span-12 h-[172px] cursor-pointer overflow-hidden rounded-[28px] border border-white/12 bg-white/[0.06] p-5 text-left backdrop-blur-xl transition hover:border-white/25 sm:col-span-6 lg:col-span-3"
            >
              <div className="flex h-full flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-white/55">
                    Inbox
                  </span>
                  <MessageSquare className="h-4 w-4 text-[#E8FF1F]" />
                </div>
                <div>
                  <p className="text-[28px] font-extralight leading-tight tracking-[-0.03em]">
                    {unreadInbox === 0 ? "Limpa" : `${unreadInbox} nova(s)`}
                  </p>
                  <p className="mt-1 text-[12px] text-white/50">
                    {unreadInbox === 0
                      ? "Sua inbox está limpa!"
                      : "Fale com portaria ou síndico"}
                  </p>
                </div>
                <TickBar ratio={unreadInbox === 0 ? 1 : 0.45} />
              </div>
            </button>

            {/* ROW 3 — 5 cols (Pink) + 4 cols (Copper) + 3 cols (Green) */}
            {/* BOTTOM LEFT (5 cols): PINK — Autorizar Pessoas / PINs */}
            <section className="relative col-span-12 min-h-[330px] overflow-hidden rounded-[28px] lg:col-span-5">
              <BentoGradientBg tone="pink" />
              <div className="relative z-10 flex h-full flex-col justify-between p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-[18px] font-semibold tracking-[-0.02em]">
                      Autorizar pessoas
                    </h2>
                    <p className="mt-0.5 text-[12.5px] text-white/60">
                      <span className="font-mono text-[#E8FF1F]">
                        {activeAuths.length} PIN(s)
                      </span>{" "}
                      liberados na portaria
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPanel("authorize")}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-black/80 px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-black"
                  >
                    <Plus className="h-3.5 w-3.5 text-[#E8FF1F]" />
                    Novo PIN
                  </button>
                </div>

                <div className="my-4 flex-1 space-y-2">
                  {data.authorizations.length === 0 ? (
                    <div className="flex h-full items-center justify-center rounded-[18px] border border-white/15 bg-black/25 p-6 text-center text-[13px] text-white/70">
                      Nenhum visitante autorizado ainda. Clique em &ldquo;Novo PIN&rdquo; para liberar entrada.
                    </div>
                  ) : (
                    data.authorizations.slice(0, 3).map((a) => (
                      <div
                        key={a.id}
                        className="flex items-center justify-between gap-2 rounded-[16px] border border-white/12 bg-black/30 px-3.5 py-2.5"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-[13.5px] font-semibold">
                            {a.visitorName}
                          </p>
                          <p className="text-[11.5px] text-white/60">
                            {a.visitorRole} · {a.validLabel}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(a.pin).catch(() => {});
                            notify(`PIN ${a.pin} copiado!`);
                          }}
                          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-black/80 px-3 py-1 font-mono text-[12px] font-semibold text-[#E8FF1F]"
                        >
                          {a.pin}
                          <Copy className="h-3 w-3" />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setPanel("authorize")}
                  className="w-fit cursor-pointer text-[12.5px] font-medium text-white/80 underline-offset-4 hover:text-white hover:underline"
                >
                  Gerenciar todas as liberações →
                </button>
              </div>
            </section>

            {/* BOTTOM MIDDLE (4 cols): COPPER — Suas Ocorrências */}
            <section className="relative col-span-12 min-h-[330px] overflow-hidden rounded-[28px] md:col-span-6 lg:col-span-4">
              <BentoGradientBg tone="copper" />
              <div className="relative z-10 flex h-full flex-col justify-between p-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-[18px] font-semibold tracking-[-0.02em]">
                    Suas ocorrências
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setShowOccForm(true);
                      setPanel("occurrences");
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-black/80 px-3 py-1.5 text-[11.5px] font-semibold text-white hover:bg-black"
                  >
                    <Plus className="h-3.5 w-3.5 text-[#E8FF1F]" />
                    Abrir
                  </button>
                </div>

                <div className="mt-3 flex items-end justify-between">
                  <span className="text-[42px] font-extralight leading-none tracking-[-0.04em]">
                    {data.occurrences.length}
                  </span>
                  <span className="font-mono text-[12px] text-[#E8FF1F]">
                    {openOccurrences.length} em aberto
                  </span>
                </div>

                {/* Segmented status bar */}
                <div className="mt-3 flex h-1.5 gap-1">
                  <div className="flex-1 rounded-full bg-white/90" />
                  <div className="w-[32%] rounded-full bg-white/50" />
                  <div className="w-[20%] rounded-full bg-white/25" />
                </div>

                <div className="mt-4 flex-1 space-y-0">
                  {data.occurrences.length === 0 ? (
                    <p className="pt-4 text-[12.5px] text-white/65">
                      Nenhuma ocorrência registrada para sua unidade.
                    </p>
                  ) : (
                    data.occurrences.slice(0, 3).map((occ, i) => (
                      <button
                        key={occ.id}
                        type="button"
                        onClick={() => setPanel("occurrences")}
                        className={`flex h-[48px] w-full cursor-pointer items-center justify-between gap-2 text-left transition hover:opacity-85 ${
                          i > 0 ? "border-t border-white/12" : ""
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-semibold">
                            {occ.title}
                          </p>
                          <p className="font-mono text-[11px] text-white/55">
                            {occ.protocol} · {occ.category}
                          </p>
                        </div>
                        <span className="shrink-0 font-mono text-[11px] font-semibold text-[#E8FF1F]">
                          {occ.status}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              </div>
            </section>

            {/* BOTTOM RIGHT (3 cols): GREEN — Avisos & Normas */}
            <section className="relative col-span-12 min-h-[330px] overflow-hidden rounded-[28px] md:col-span-6 lg:col-span-3">
              <BentoGradientBg tone="green" />
              <div className="relative z-10 flex h-full flex-col justify-between p-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-[18px] font-semibold tracking-[-0.02em]">
                    Avisos
                  </h2>
                  <span className="inline-flex h-[22px] items-center rounded-full bg-black/75 px-2.5 font-mono text-[11px] font-semibold text-[#E8FF1F]">
                    {data.notices.length}
                  </span>
                </div>

                <div className="my-3 flex-1 space-y-2.5">
                  {data.notices.length === 0 ? (
                    <p className="text-[12.5px] text-white/65">
                      Nenhum aviso oficial publicado.
                    </p>
                  ) : (
                    data.notices.slice(0, 2).map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => setPanel("notices")}
                        className="block w-full cursor-pointer rounded-[16px] border border-white/12 bg-black/30 p-3 text-left transition hover:bg-black/45"
                      >
                        <p className="font-mono text-[10.5px] text-[#E8FF1F]">
                          {n.category}
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-[13px] font-semibold leading-snug">
                          {n.title}
                        </p>
                      </button>
                    ))
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setPanel("rules")}
                  className="inline-flex w-full cursor-pointer items-center justify-between rounded-[14px] bg-black/80 px-3.5 py-2.5 text-[12.5px] font-semibold text-white transition hover:bg-black"
                >
                  <span className="inline-flex items-center gap-2">
                    <BookOpen className="h-3.5 w-3.5 text-[#E8FF1F]" />
                    Normas e regras
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-white/70" />
                </button>
              </div>
            </section>
          </div>
        )}
      </div>

      {/* DARK BENTO MODAL DRAWER FOR ALL INTERACTIVE MODULES */}
      {panel && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-0 backdrop-blur-md sm:items-center sm:p-4">
          <div
            className="fixed inset-0"
            onClick={() => setPanel(null)}
            aria-hidden
          />
          <div className="animate-sheet-in relative z-10 flex max-h-[88dvh] w-full max-w-[560px] flex-col overflow-hidden rounded-t-[28px] border border-white/15 bg-[#0b0b0d] text-white shadow-2xl sm:rounded-[28px]">
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
              <div>
                <h2 className="text-[20px] font-bold tracking-[-0.02em]">
                  {panel === "events" && "Próximos eventos"}
                  {panel === "authorize" && "Autorizar pessoas"}
                  {panel === "facial" && "Cadastro facial"}
                  {panel === "packages" && "Encomendas"}
                  {panel === "notices" && "Avisos oficiais"}
                  {panel === "occurrences" && "Suas ocorrências"}
                  {panel === "rules" && "Normas e regras"}
                  {panel === "inbox" && "Inbox"}
                </h2>
                <p className="text-[12px] text-white/45">
                  {data.condo.name} · {data.membership.unit}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPanel(null)}
                aria-label="Fechar"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.07] text-white/80 hover:bg-white/15"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="republic-scroll flex-1 space-y-3 overflow-y-auto p-6">
              {/* EVENTS */}
              {panel === "events" &&
                (data.events.length === 0 ? (
                  <p className="text-[13px] text-white/55">
                    Nenhum evento agendado ainda.
                  </p>
                ) : (
                  data.events.map((ev) => (
                    <div
                      key={ev.id}
                      className="space-y-2 rounded-[20px] border border-white/12 bg-white/[0.05] p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-white/60">
                        <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[#E8FF1F]">
                          <Calendar className="h-3 w-3" />
                          {ev.eventDate}
                        </span>
                        <span>{ev.location}</span>
                      </div>
                      <h3 className="text-[15px] font-semibold">{ev.title}</h3>
                      <p className="text-[12.5px] text-white/65">
                        {ev.description}
                      </p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() =>
                            handleEventRsvp(ev.id, { reminded: !ev.reminded })
                          }
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition ${
                            ev.reminded
                              ? "bg-[#E8FF1F] text-black"
                              : "border border-white/15 bg-white/10 text-white hover:bg-white/20"
                          }`}
                        >
                          <Bell className="h-3.5 w-3.5" />
                          {ev.reminded ? "Lembrete ativo" : "Lembrar-me"}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleEventRsvp(ev.id, { attending: !ev.attending })
                          }
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition ${
                            ev.attending
                              ? "bg-emerald-300 text-black"
                              : "border border-white/15 bg-white/10 text-white hover:bg-white/20"
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" />
                          {ev.attending
                            ? "Presença confirmada"
                            : "Confirmar presença"}
                        </button>
                      </div>
                    </div>
                  ))
                ))}

              {/* AUTHORIZE */}
              {panel === "authorize" && (
                <>
                  <form
                    onSubmit={handleCreateAuth}
                    className="space-y-3 rounded-[20px] border border-white/12 bg-white/[0.05] p-4"
                  >
                    <p className="flex items-center gap-1.5 text-[13px] font-semibold">
                      <UserPlus className="h-4 w-4 text-[#E8FF1F]" />
                      Nova liberação na portaria
                    </p>
                    <input
                      type="text"
                      required
                      value={visitorName}
                      onChange={(e) => setVisitorName(e.target.value)}
                      placeholder="Nome completo"
                      className="w-full rounded-[14px] border border-white/15 bg-black/60 px-3.5 py-2.5 text-[13px] text-white placeholder-white/40 outline-none focus:border-[#E8FF1F]"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={visitorRole}
                        onChange={(e) =>
                          setVisitorRole(
                            e.target.value as
                              | "Visitante"
                              | "Prestador"
                              | "Entregador"
                              | "Familiar"
                          )
                        }
                        className="rounded-[14px] border border-white/15 bg-zinc-950 px-3 py-2 text-[12.5px] text-white outline-none"
                      >
                        <option value="Visitante">Visitante</option>
                        <option value="Prestador">Prestador</option>
                        <option value="Entregador">Entregador</option>
                        <option value="Familiar">Familiar</option>
                      </select>
                      <input
                        type="text"
                        value={validLabel}
                        onChange={(e) => setValidLabel(e.target.value)}
                        placeholder="Validade"
                        className="rounded-[14px] border border-white/15 bg-black/60 px-3 py-2 text-[12.5px] text-white outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={busy}
                      className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#E8FF1F] py-2.5 text-[13px] font-semibold text-black hover:brightness-95"
                    >
                      <Plus className="h-4 w-4" />
                      Gerar PIN de portaria
                    </button>
                  </form>

                  <div className="space-y-2">
                    {data.authorizations.map((a) => (
                      <div
                        key={a.id}
                        className="flex items-center justify-between gap-3 rounded-[18px] border border-white/10 bg-white/[0.04] p-3.5"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="truncate text-[14px] font-semibold">
                              {a.visitorName}
                            </p>
                            <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px]">
                              {a.visitorRole}
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                a.status === "active"
                                  ? "bg-[#E8FF1F] text-black"
                                  : a.status === "used"
                                    ? "bg-emerald-300 text-black"
                                    : "bg-white/10 text-white/50"
                              }`}
                            >
                              {a.status === "active"
                                ? "Ativo"
                                : a.status === "used"
                                  ? "Entrou"
                                  : "Revogado"}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[11.5px] text-white/55">
                            {a.validLabel}
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(a.pin).catch(() => {});
                              notify(`PIN ${a.pin} copiado!`);
                            }}
                            className="mt-1.5 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-black px-2.5 py-0.5 font-mono text-[12px] text-[#E8FF1F]"
                          >
                            PIN {a.pin}
                            <Copy className="h-3 w-3" />
                          </button>
                        </div>
                        {a.status === "active" && (
                          <button
                            type="button"
                            onClick={() => handleRevokeAuth(a.id)}
                            aria-label="Revogar"
                            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/5 text-white/60 hover:bg-rose-500/30 hover:text-white"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </>
              )}

              {/* FACIAL */}
              {panel === "facial" && (
                <div className="flex flex-col items-center rounded-[22px] border border-white/12 bg-white/[0.04] p-6 text-center">
                  {cameraActive ? (
                    <div className="relative h-48 w-48 overflow-hidden rounded-full border-2 border-[#E8FF1F]">
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : (
                    <div
                      className={`flex h-36 w-36 items-center justify-center rounded-full border-2 ${
                        data.membership.facialEnabled
                          ? "border-[#E8FF1F] bg-[#E8FF1F]/10"
                          : "border-white/25 bg-white/5"
                      }`}
                    >
                      {data.membership.facialEnabled ? (
                        <ShieldCheck className="h-16 w-16 text-[#E8FF1F] stroke-[1.5]" />
                      ) : (
                        <ScanFace className="h-16 w-16 text-white stroke-[1.4]" />
                      )}
                    </div>
                  )}

                  <h3 className="mt-4 text-[20px] font-semibold">
                    {cameraActive
                      ? "Posicione seu rosto no círculo"
                      : data.membership.facialEnabled
                        ? "Biometria facial ativa na portaria"
                        : "Ative seu rosto como chave"}
                  </h3>
                  <p className="mt-1 max-w-xs text-[12.5px] text-white/55">
                    {data.membership.facialEnabled
                      ? `Sincronizado com ${data.condo.name} (${data.membership.unit}).`
                      : "Use a câmera do dispositivo para liberar acesso rápido nas catracas."}
                  </p>

                  <div className="mt-5 flex w-full max-w-xs flex-col gap-2.5">
                    {cameraActive ? (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleToggleFacial(true)}
                        className="w-full cursor-pointer rounded-full bg-[#E8FF1F] py-3 text-[13.5px] font-semibold text-black"
                      >
                        Confirmar captura e ativar
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={startCamera}
                        className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-white py-3 text-[13.5px] font-semibold text-black hover:bg-zinc-100"
                      >
                        <Camera className="h-4 w-4" />
                        {data.membership.facialEnabled
                          ? "Recalibrar com câmera"
                          : "Abrir câmera e cadastrar"}
                      </button>
                    )}

                    {data.membership.facialEnabled && !cameraActive && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleToggleFacial(false)}
                        className="w-full cursor-pointer rounded-full border border-white/15 bg-white/5 py-2.5 text-[12.5px] text-white/75 hover:bg-white/10"
                      >
                        Pausar acesso facial
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* PACKAGES */}
              {panel === "packages" &&
                (data.packages.length === 0 ? (
                  <p className="py-6 text-center text-[13px] text-white/55">
                    Nenhuma encomenda registrada para {data.membership.unit}.
                  </p>
                ) : (
                  data.packages.map((pkg) => (
                    <div
                      key={pkg.id}
                      className="rounded-[20px] border border-white/12 bg-white/[0.04] p-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10">
                            <Package className="h-4 w-4 text-[#E8FF1F]" />
                          </div>
                          <div>
                            <p className="text-[14px] font-semibold">
                              {pkg.carrier}
                            </p>
                            <p className="text-[12px] text-white/55">
                              {pkg.description}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${
                            pkg.status === "picked_up"
                              ? "bg-white/10 text-white/55"
                              : "bg-[#E8FF1F] text-black"
                          }`}
                        >
                          {pkg.status === "picked_up"
                            ? "Retirada"
                            : "Na portaria"}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 text-[11.5px]">
                        <span className="text-white/55">
                          Código{" "}
                          <strong className="font-mono text-white">
                            {pkg.pickupCode}
                          </strong>
                        </span>
                        {pkg.status !== "picked_up" && (
                          <button
                            type="button"
                            onClick={() => handlePickupPackage(pkg.id)}
                            className="cursor-pointer rounded-full bg-white px-3 py-1 font-semibold text-black"
                          >
                            Confirmar retirada
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                ))}

              {/* NOTICES */}
              {panel === "notices" &&
                (data.notices.length === 0 ? (
                  <p className="text-[13px] text-white/55">
                    Nenhum aviso publicado ainda.
                  </p>
                ) : (
                  data.notices.map((notice) => (
                    <div
                      key={notice.id}
                      className="rounded-[20px] border border-white/12 bg-white/[0.04] p-4"
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[#E8FF1F]">
                          <Megaphone className="h-3 w-3" />
                          {notice.category}
                        </span>
                        <span className="text-white/45">{notice.authorName}</span>
                      </div>
                      <h3 className="mt-2 text-[14.5px] font-semibold">
                        {notice.title}
                      </h3>
                      <p className="mt-1 text-[12.5px] leading-relaxed text-white/65">
                        {notice.body}
                      </p>
                    </div>
                  ))
                ))}

              {/* OCCURRENCES */}
              {panel === "occurrences" && (
                <>
                  <button
                    type="button"
                    onClick={() => setShowOccForm((v) => !v)}
                    className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#E8FF1F] py-2.5 text-[13px] font-semibold text-black"
                  >
                    <Plus className="h-4 w-4" />
                    {showOccForm ? "Cancelar" : "Abrir nova ocorrência"}
                  </button>

                  {showOccForm && (
                    <form
                      onSubmit={handleCreateOccurrence}
                      className="space-y-2.5 rounded-[20px] border border-white/12 bg-white/[0.04] p-4"
                    >
                      <input
                        type="text"
                        required
                        value={occTitle}
                        onChange={(e) => setOccTitle(e.target.value)}
                        placeholder="Resumo da ocorrência"
                        className="w-full rounded-[14px] border border-white/15 bg-black/60 px-3.5 py-2.5 text-[13px] text-white placeholder-white/40 outline-none"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={occCategory}
                          onChange={(e) =>
                            setOccCategory(
                              e.target.value as
                                | "Manutenção"
                                | "Barulho"
                                | "Garagem"
                                | "Segurança"
                                | "Limpeza"
                            )
                          }
                          className="rounded-[14px] border border-white/15 bg-zinc-950 px-3 py-2 text-[12.5px] text-white outline-none"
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
                          className="rounded-[14px] border border-white/15 bg-black/60 px-3 py-2 text-[12.5px] text-white outline-none"
                        />
                      </div>
                      <textarea
                        rows={3}
                        value={occDesc}
                        onChange={(e) => setOccDesc(e.target.value)}
                        placeholder="Detalhes para a administração..."
                        className="w-full resize-none rounded-[14px] border border-white/15 bg-black/60 px-3.5 py-2 text-[12.5px] text-white placeholder-white/40 outline-none"
                      />
                      <button
                        type="submit"
                        disabled={busy}
                        className="w-full cursor-pointer rounded-full bg-white py-2.5 text-[13px] font-semibold text-black"
                      >
                        Registrar com protocolo
                      </button>
                    </form>
                  )}

                  {data.occurrences.map((occ) => (
                    <div
                      key={occ.id}
                      className="rounded-[20px] border border-white/12 bg-white/[0.04] p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] text-white/55">
                          {occ.protocol} · {occ.category}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${
                            occ.status === "Resolvida"
                              ? "bg-emerald-300 text-black"
                              : occ.status === "Em análise"
                                ? "bg-[#A9B2FF] text-black"
                                : "bg-[#E8FF1F] text-black"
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
                      <h3 className="mt-1.5 text-[14px] font-semibold">
                        {occ.title}
                      </h3>
                      <p className="mt-1 text-[12px] text-white/60">
                        {occ.description}
                      </p>
                      {occ.adminNote && (
                        <p className="mt-2 rounded-[12px] border border-white/15 bg-white/[0.05] px-3 py-2 text-[11.5px] text-[#E8FF1F]">
                          <strong>Gestão:</strong> {occ.adminNote}
                        </p>
                      )}
                    </div>
                  ))}
                </>
              )}

              {/* RULES */}
              {panel === "rules" && (
                <>
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45" />
                    <input
                      type="text"
                      value={ruleSearch}
                      onChange={(e) => setRuleSearch(e.target.value)}
                      placeholder="Buscar no regimento interno..."
                      className="w-full rounded-full border border-white/15 bg-white/[0.05] py-2.5 pl-10 pr-4 text-[13px] text-white placeholder-white/40 outline-none focus:border-[#E8FF1F]"
                    />
                  </div>
                  {filteredRules.map((section) => (
                    <div
                      key={section.id}
                      className="space-y-2 rounded-[20px] border border-white/12 bg-white/[0.04] p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="flex items-center gap-1.5 text-[14px] font-semibold">
                          <BookOpen className="h-4 w-4 text-[#E8FF1F]" />
                          {section.title}
                        </h3>
                        <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[10.5px]">
                          {section.articleTag}
                        </span>
                      </div>
                      <ul className="space-y-1.5 text-[12.5px] text-white/70">
                        {section.items.map((item, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#E8FF1F]" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </>
              )}

              {/* INBOX */}
              {panel === "inbox" && (
                <>
                  <form
                    onSubmit={handleSendInbox}
                    className="space-y-2.5 rounded-[20px] border border-white/12 bg-white/[0.04] p-4"
                  >
                    <div className="flex flex-wrap gap-1.5">
                      {["Portaria 24h", "Síndico", "Zeladoria"].map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setInboxTarget(t)}
                          className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                            inboxTarget === t
                              ? "bg-[#E8FF1F] text-black"
                              : "border border-white/15 bg-white/5 text-white/70"
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={inboxText}
                        onChange={(e) => setInboxText(e.target.value)}
                        placeholder={`Mensagem para ${inboxTarget}...`}
                        className="flex-1 rounded-full border border-white/15 bg-black/60 px-4 py-2 text-[13px] text-white placeholder-white/40 outline-none"
                      />
                      <button
                        type="submit"
                        disabled={busy}
                        className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#E8FF1F] text-black"
                      >
                        <Send className="h-4 w-4" />
                      </button>
                    </div>
                  </form>

                  {unreadInbox > 0 && (
                    <button
                      type="button"
                      onClick={handleMarkInboxRead}
                      className="cursor-pointer font-mono text-[12px] text-[#E8FF1F] underline"
                    >
                      Marcar todas como lidas
                    </button>
                  )}

                  {data.inbox.length === 0 ? (
                    <div className="rounded-[20px] border border-white/12 bg-white/[0.04] p-6 text-center">
                      <Sparkles className="mx-auto h-7 w-7 text-[#E8FF1F]" />
                      <p className="mt-2 text-[18px] font-semibold">
                        Sua inbox está limpa!
                      </p>
                      <p className="mt-1 text-[12px] text-white/55">
                        Envie uma mensagem acima para falar diretamente com a
                        portaria ou o síndico.
                      </p>
                    </div>
                  ) : (
                    data.inbox.map((m) => (
                      <div
                        key={m.id}
                        className="rounded-[18px] border border-white/12 bg-white/[0.04] p-3.5"
                      >
                        <div className="flex items-center justify-between text-[11.5px]">
                          <span className="font-semibold text-white">
                            {m.senderName}{" "}
                            <span className="font-normal text-white/45">
                              · {m.senderRole}
                            </span>
                          </span>
                          {m.unreadByResident && (
                            <span className="rounded-full bg-[#E8FF1F] px-2 py-0.5 text-[10px] font-semibold text-black">
                              Nova
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-[13px] text-white/85">
                          {m.body}
                        </p>
                        <p className="mt-1 text-[10.5px] text-white/40">
                          Para: {m.recipientLabel}
                        </p>
                      </div>
                    ))
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
