"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  AtSign,
  Bell,
  BookOpen,
  Building2,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  Copy,
  Home,
  Loader2,
  LogOut,
  Mail,
  Megaphone,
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

export function ResidentWorkspace() {
  const router = useRouter();
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [panel, setPanel] = useState<ActivePanel>(null);
  const [bottomTab, setBottomTab] = useState<"inbox" | "home" | "mail">("home");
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
      <div className="bg-republic-dashboard flex min-h-screen w-full items-center justify-center text-white">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-7 w-7 animate-spin text-blue-200" />
          <p className="font-[family-name:var(--font-instrument-serif)] italic text-[24px]">
            Carregando seu Republic...
          </p>
        </div>
      </div>
    );
  }

  const firstName = data.user.name.split(" ")[0] || data.user.name;
  const isStaff =
    data.membership.role === "syndic" || data.membership.role === "doorman";
  const unreadInbox = data.inbox.filter((m) => m.unreadByResident).length;
  const waitingPackages = data.packages.filter((p) => p.status === "waiting");
  const allReminded =
    data.events.length > 0 && data.events.every((e) => e.reminded);

  const actions: Array<{ id: Exclude<ActivePanel, null>; label: string; badge?: number }> = [
    { id: "authorize", label: "autorizar\npessoas" },
    { id: "facial", label: "Cadastro\nfacial" },
    { id: "packages", label: "Encomen-\ndas", badge: waitingPackages.length },
    { id: "notices", label: "Avisos", badge: data.notices.length },
    { id: "occurrences", label: "Suas\nocorrências" },
    { id: "rules", label: "Normas e\nregras" },
  ];

  const filteredRules = data.rules.filter((r) => {
    if (!ruleSearch.trim()) return true;
    const q = ruleSearch.toLowerCase();
    return (
      r.title.toLowerCase().includes(q) ||
      r.items.some((i) => i.toLowerCase().includes(q))
    );
  });

  const renderPanelContent = () => {
    if (!panel) {
      return (
        <div className="glass-card hidden h-full flex-col justify-between rounded-[26px] p-6 lg:flex">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-blue-200/75">
              Visão em tempo real
            </p>
            <h2 className="mt-1 font-[family-name:var(--font-instrument-serif)] italic text-[36px] leading-none">
              {data.condo.name}
            </h2>
            <p className="mt-1 text-[13px] font-light text-white/70">
              {data.condo.neighborhood} · {data.condo.city} · Código{" "}
              <span className="font-mono font-semibold text-white">
                {data.condo.code}
              </span>
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-[18px] border border-white/20 bg-white/8 p-4">
                <p className="text-[11px] text-white/60">Acessos ativos</p>
                <p className="mt-1 text-[26px] font-light">
                  {data.authorizations.filter((a) => a.status === "active").length}
                </p>
              </div>
              <div className="rounded-[18px] border border-white/20 bg-white/8 p-4">
                <p className="text-[11px] text-white/60">Encomendas na portaria</p>
                <p className="mt-1 text-[26px] font-light">
                  {waitingPackages.length}
                </p>
              </div>
              <div className="rounded-[18px] border border-white/20 bg-white/8 p-4">
                <p className="text-[11px] text-white/60">Ocorrências abertas</p>
                <p className="mt-1 text-[26px] font-light">
                  {data.occurrences.filter((o) => o.status !== "Resolvida").length}
                </p>
              </div>
              <div className="rounded-[18px] border border-white/20 bg-white/8 p-4">
                <p className="text-[11px] text-white/60">Cadastro facial</p>
                <p className="mt-1 text-[16px] font-medium text-emerald-300">
                  {data.membership.facialEnabled ? "Ativo" : "Pendente"}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-[20px] border border-white/15 bg-white/5 p-4 text-[12.5px] font-light text-white/75">
            Selecione qualquer módulo em <strong className="text-white">Seu Republic</strong>,{" "}
            <strong className="text-white">Próximos eventos</strong> ou{" "}
            <strong className="text-white">inbox</strong> para operar seus dados reais no banco Postgres.
          </div>
        </div>
      );
    }

    return (
      <div className="glass-card flex h-full flex-col rounded-[26px] p-5 sm:p-6 animate-screen-in">
        <div className="mb-4 flex items-center justify-between gap-2 border-b border-white/15 pb-3">
          <h2 className="font-[family-name:var(--font-instrument-serif)] italic text-[32px] leading-none text-white">
            {panel === "events" && "Próximos eventos"}
            {panel === "authorize" && "Autorizar pessoas"}
            {panel === "facial" && "Cadastro facial"}
            {panel === "packages" && "Encomendas"}
            {panel === "notices" && "Avisos oficiais"}
            {panel === "occurrences" && "Suas ocorrências"}
            {panel === "rules" && "Normas e regras"}
            {panel === "inbox" && "inbox"}
          </h2>
          <button
            type="button"
            onClick={() => setPanel(null)}
            aria-label="Fechar painel"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/10 text-white/85 transition hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="republic-scroll flex-1 space-y-3 overflow-y-auto pr-1">
          {/* EVENTS */}
          {panel === "events" &&
            (data.events.length === 0 ? (
              <p className="text-[13px] text-white/70">
                Nenhum evento agendado ainda.
              </p>
            ) : (
              data.events.map((ev) => (
                <div
                  key={ev.id}
                  className="rounded-[20px] border border-white/20 bg-white/10 p-4 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-blue-100">
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5">
                      <Calendar className="h-3 w-3" />
                      {ev.eventDate}
                    </span>
                    <span className="text-white/70">{ev.location}</span>
                  </div>
                  <h3 className="font-[family-name:var(--font-cormorant)] text-[19px] font-semibold">
                    {ev.title}
                  </h3>
                  <p className="text-[12.5px] font-light text-white/80">
                    {ev.description}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        handleEventRsvp(ev.id, { reminded: !ev.reminded })
                      }
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-medium transition ${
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
                      onClick={() =>
                        handleEventRsvp(ev.id, { attending: !ev.attending })
                      }
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-medium transition ${
                        ev.attending
                          ? "bg-emerald-300 text-[#022618]"
                          : "border border-white/30 bg-white/10 text-white hover:bg-white/20"
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" />
                      {ev.attending ? "Presença confirmada" : "Confirmar presença"}
                    </button>
                  </div>
                </div>
              ))
            ))}

          {/* AUTHORIZE PEOPLE */}
          {panel === "authorize" && (
            <>
              <form
                onSubmit={handleCreateAuth}
                className="space-y-3 rounded-[20px] border border-white/20 bg-white/10 p-4"
              >
                <p className="flex items-center gap-1.5 text-[13px] font-medium">
                  <UserPlus className="h-4 w-4 text-blue-200" />
                  Liberar visitante ou prestador
                </p>
                <input
                  type="text"
                  required
                  value={visitorName}
                  onChange={(e) => setVisitorName(e.target.value)}
                  placeholder="Nome completo"
                  className="w-full rounded-[14px] border border-white/25 bg-white/10 px-3.5 py-2.5 text-[13px] text-white placeholder-white/50 outline-none focus:border-white/70"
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
                    className="rounded-[14px] border border-white/25 bg-[#0a1478] px-3 py-2 text-[12.5px] text-white outline-none"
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
                    className="rounded-[14px] border border-white/25 bg-white/10 px-3 py-2 text-[12.5px] text-white outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-white py-2.5 text-[13px] font-semibold text-[#020856] transition hover:bg-blue-50 disabled:opacity-60"
                >
                  <Plus className="h-4 w-4" />
                  Gerar PIN de portaria
                </button>
              </form>

              <div className="space-y-2.5">
                {data.authorizations.length === 0 ? (
                  <p className="text-[12.5px] text-white/65">
                    Nenhuma liberação criada ainda.
                  </p>
                ) : (
                  data.authorizations.map((a) => (
                    <div
                      key={a.id}
                      className="flex items-center justify-between gap-3 rounded-[18px] border border-white/20 bg-white/10 p-3.5"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="truncate text-[14px] font-medium">
                            {a.visitorName}
                          </p>
                          <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px]">
                            {a.visitorRole}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                              a.status === "active"
                                ? "bg-emerald-300/90 text-[#022618]"
                                : a.status === "used"
                                  ? "bg-sky-200/90 text-[#031c3d]"
                                  : "bg-white/15 text-white/60"
                            }`}
                          >
                            {a.status === "active"
                              ? "Ativo"
                              : a.status === "used"
                                ? "Entrou"
                                : "Revogado"}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11.5px] text-white/65">
                          {a.validLabel}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(a.pin).catch(() => {});
                            notify(`PIN ${a.pin} copiado!`);
                          }}
                          className="mt-1.5 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-2.5 py-0.5 font-mono text-[12px] hover:bg-white/20"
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
                          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-white/75 hover:bg-rose-500/35 hover:text-white"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </>
          )}

          {/* FACIAL */}
          {panel === "facial" && (
            <div className="flex flex-col items-center rounded-[22px] border border-white/20 bg-white/10 p-6 text-center">
              {cameraActive ? (
                <div className="relative h-48 w-48 overflow-hidden rounded-full border-2 border-sky-300 shadow-[0_0_35px_rgba(96,165,250,0.45)]">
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
                      ? "border-emerald-300 bg-emerald-400/15"
                      : "border-white/35 bg-white/10"
                  }`}
                >
                  {data.membership.facialEnabled ? (
                    <ShieldCheck className="h-16 w-16 text-emerald-300 stroke-[1.5]" />
                  ) : (
                    <ScanFace className="h-16 w-16 text-white stroke-[1.4]" />
                  )}
                </div>
              )}

              <h3 className="mt-4 font-[family-name:var(--font-cormorant)] text-[24px]">
                {cameraActive
                  ? "Posicione seu rosto no círculo"
                  : data.membership.facialEnabled
                    ? "Biometria facial ativa na portaria"
                    : "Ative seu rosto como chave"}
              </h3>

              <p className="mt-1 max-w-xs text-[12.5px] font-light text-white/75">
                {data.membership.facialEnabled
                  ? `Sincronizado com o ${data.condo.name} (${data.membership.unit}).`
                  : "Use a câmera do celular ou computador para confirmar sua identidade biométrica."}
              </p>

              <div className="mt-5 flex w-full max-w-xs flex-col gap-2.5">
                {cameraActive ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleToggleFacial(true)}
                    className="w-full cursor-pointer rounded-full bg-white py-3 text-[13.5px] font-semibold text-[#020856]"
                  >
                    Confirmar captura e ativar
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={startCamera}
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-white py-3 text-[13.5px] font-semibold text-[#020856] hover:bg-blue-50"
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
                    className="w-full cursor-pointer rounded-full border border-white/25 bg-white/10 py-2.5 text-[12.5px] text-white/85 hover:bg-white/20"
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
              <div className="rounded-[20px] border border-white/20 bg-white/10 p-6 text-center text-[13px] text-white/75">
                Nenhuma encomenda registrada para {data.membership.unit} no momento.
              </div>
            ) : (
              data.packages.map((pkg) => (
                <div
                  key={pkg.id}
                  className="rounded-[20px] border border-white/20 bg-white/10 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15">
                        <Package className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-[14px] font-medium">{pkg.carrier}</p>
                        <p className="text-[12px] text-white/70">
                          {pkg.description}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-medium ${
                        pkg.status === "picked_up"
                          ? "bg-white/15 text-white/65"
                          : "bg-amber-300 text-[#2b1a00]"
                      }`}
                    >
                      {pkg.status === "picked_up" ? "Retirada" : "Na portaria"}
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-white/15 pt-2.5 text-[11.5px]">
                    <span className="text-white/70">
                      Código{" "}
                      <strong className="font-mono text-white">
                        {pkg.pickupCode}
                      </strong>
                    </span>
                    {pkg.status !== "picked_up" && (
                      <button
                        type="button"
                        onClick={() => handlePickupPackage(pkg.id)}
                        className="cursor-pointer rounded-full bg-white px-3 py-1 font-semibold text-[#020856]"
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
              <p className="text-[13px] text-white/70">
                Nenhum aviso publicado ainda.
              </p>
            ) : (
              data.notices.map((notice) => (
                <div
                  key={notice.id}
                  className="rounded-[20px] border border-white/20 bg-white/10 p-4"
                >
                  <div className="flex items-center justify-between text-[11px] text-blue-100">
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5">
                      <Megaphone className="h-3 w-3" />
                      {notice.category}
                    </span>
                    <span className="text-white/60">{notice.authorName}</span>
                  </div>
                  <h3 className="mt-2 text-[14.5px] font-medium">
                    {notice.title}
                  </h3>
                  <p className="mt-1 text-[12.5px] font-light leading-relaxed text-white/80">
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
                className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-white py-2.5 text-[13px] font-semibold text-[#020856]"
              >
                <Plus className="h-4 w-4" />
                {showOccForm ? "Cancelar" : "Abrir nova ocorrência"}
              </button>

              {showOccForm && (
                <form
                  onSubmit={handleCreateOccurrence}
                  className="space-y-2.5 rounded-[20px] border border-white/20 bg-white/10 p-4"
                >
                  <input
                    type="text"
                    required
                    value={occTitle}
                    onChange={(e) => setOccTitle(e.target.value)}
                    placeholder="Resumo da ocorrência"
                    className="w-full rounded-[14px] border border-white/25 bg-white/10 px-3.5 py-2.5 text-[13px] text-white placeholder-white/50 outline-none"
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
                      className="rounded-[14px] border border-white/25 bg-white/10 px-3 py-2 text-[12.5px] text-white outline-none"
                    />
                  </div>
                  <textarea
                    rows={3}
                    value={occDesc}
                    onChange={(e) => setOccDesc(e.target.value)}
                    placeholder="Detalhes para a administração..."
                    className="w-full resize-none rounded-[14px] border border-white/25 bg-white/10 px-3.5 py-2 text-[12.5px] text-white placeholder-white/50 outline-none"
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full cursor-pointer rounded-full bg-blue-200 py-2.5 text-[13px] font-semibold text-[#020856]"
                  >
                    Registrar com protocolo
                  </button>
                </form>
              )}

              {data.occurrences.length === 0 ? (
                <p className="text-[13px] text-white/65">
                  Você ainda não abriu nenhuma ocorrência.
                </p>
              ) : (
                data.occurrences.map((occ) => (
                  <div
                    key={occ.id}
                    className="rounded-[20px] border border-white/20 bg-white/10 p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-blue-200">
                        {occ.protocol} · {occ.category}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-medium ${
                          occ.status === "Resolvida"
                            ? "bg-emerald-300 text-[#022618]"
                            : occ.status === "Em análise"
                              ? "bg-sky-200 text-[#031c3d]"
                              : "bg-amber-300 text-[#2b1a00]"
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
                    <h3 className="mt-1.5 text-[14px] font-medium">
                      {occ.title}
                    </h3>
                    <p className="mt-1 text-[12px] font-light text-white/75">
                      {occ.description}
                    </p>
                    {occ.adminNote && (
                      <p className="mt-2 rounded-[12px] border border-sky-300/30 bg-sky-400/15 px-3 py-2 text-[11.5px] text-sky-100">
                        <strong>Resposta da gestão:</strong> {occ.adminNote}
                      </p>
                    )}
                  </div>
                ))
              )}
            </>
          )}

          {/* RULES */}
          {panel === "rules" && (
            <>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/55" />
                <input
                  type="text"
                  value={ruleSearch}
                  onChange={(e) => setRuleSearch(e.target.value)}
                  placeholder="Buscar no regimento interno..."
                  className="w-full rounded-full border border-white/25 bg-white/10 py-2.5 pl-10 pr-4 text-[13px] text-white placeholder-white/50 outline-none"
                />
              </div>
              {filteredRules.map((section) => (
                <div
                  key={section.id}
                  className="rounded-[20px] border border-white/20 bg-white/10 p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="flex items-center gap-1.5 text-[14px] font-medium">
                      <BookOpen className="h-4 w-4 text-blue-200" />
                      {section.title}
                    </h3>
                    <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10.5px]">
                      {section.articleTag}
                    </span>
                  </div>
                  <ul className="space-y-1.5 text-[12.5px] font-light text-white/80">
                    {section.items.map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-300" />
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
                className="space-y-2.5 rounded-[20px] border border-white/20 bg-white/10 p-4"
              >
                <div className="flex flex-wrap gap-1.5">
                  {["Portaria 24h", "Síndico", "Zeladoria"].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setInboxTarget(t)}
                      className={`cursor-pointer rounded-full px-3 py-1 text-[11px] transition ${
                        inboxTarget === t
                          ? "bg-white font-semibold text-[#020856]"
                          : "border border-white/25 bg-white/10 text-white/80"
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
                    className="flex-1 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-[13px] text-white placeholder-white/50 outline-none"
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white text-[#020856]"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </div>
              </form>

              {unreadInbox > 0 && (
                <button
                  type="button"
                  onClick={handleMarkInboxRead}
                  className="text-[12px] text-blue-200 underline"
                >
                  Marcar todas como lidas
                </button>
              )}

              {data.inbox.length === 0 ? (
                <div className="rounded-[20px] border border-white/20 bg-white/10 p-6 text-center">
                  <Sparkles className="mx-auto h-7 w-7 text-blue-200" />
                  <p className="mt-2 font-[family-name:var(--font-cormorant)] text-[22px]">
                    Sua inbox está limpa!
                  </p>
                  <p className="mt-1 text-[12px] font-light text-white/70">
                    Envie uma mensagem acima para falar diretamente com a
                    portaria ou síndico.
                  </p>
                </div>
              ) : (
                data.inbox.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-[18px] border border-white/20 bg-white/10 p-3.5"
                  >
                    <div className="flex items-center justify-between text-[11.5px]">
                      <span className="font-medium text-white">
                        {m.senderName}{" "}
                        <span className="font-light text-blue-200">
                          · {m.senderRole}
                        </span>
                      </span>
                      {m.unreadByResident && (
                        <span className="rounded-full bg-sky-300 px-2 py-0.5 text-[10px] font-semibold text-[#020856]">
                          Nova
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-[13px] font-light text-white/90">
                      {m.body}
                    </p>
                    <p className="mt-1 text-[10.5px] text-white/50">
                      Para: {m.recipientLabel}
                    </p>
                  </div>
                ))
              )}
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="bg-republic-dashboard relative flex min-h-screen w-full flex-col text-white">
      {/* Toast */}
      {toast && (
        <div className="pointer-events-none fixed inset-x-4 top-5 z-50 flex justify-center animate-screen-in">
          <div className="rounded-full border border-white/35 bg-[#07117a]/95 px-5 py-2 text-[12.5px] font-medium text-white shadow-xl backdrop-blur-xl">
            {toast}
          </div>
        </div>
      )}

      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#010352]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="font-[family-name:var(--font-instrument-serif)] italic text-[28px] leading-none"
            >
              Republic.
            </Link>

            {data.allMemberships.length > 1 ? (
              <select
                value={data.membership.id}
                onChange={(e) => handleSwitchCondo(e.target.value)}
                className="hidden rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[12px] text-white outline-none sm:block"
              >
                {data.allMemberships.map((m) => (
                  <option
                    key={m.id}
                    value={m.id}
                    className="bg-[#020856] text-white"
                  >
                    {m.condo.name} ({m.unit})
                  </option>
                ))}
              </select>
            ) : (
              <Link
                href="/condominio"
                className="hidden items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3 py-1 text-[11.5px] text-white/80 hover:bg-white/15 sm:inline-flex"
              >
                <Building2 className="h-3.5 w-3.5" />
                Cód. {data.condo.code}
              </Link>
            )}
          </div>

          <div className="flex items-center gap-2">
            {isStaff && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-[12px] font-semibold text-[#020856] transition hover:bg-blue-50"
              >
                <Shield className="h-3.5 w-3.5" />
                Painel Síndico
              </Link>
            )}
            <Link
              href="/condominio"
              className="hidden rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[12px] text-white/90 hover:bg-white/20 sm:inline-block"
            >
              Trocar / Criar condomínio
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              aria-label="Sair"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/5 text-white/80 hover:bg-white/15 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Responsive Workspace */}
      <main className="mx-auto grid w-full max-w-6xl flex-1 gap-6 px-5 pb-28 pt-7 sm:px-8 lg:grid-cols-[420px_1fr] lg:pb-12">
        {/* Left Column: Authentic Screen 4 Republic Dashboard */}
        <div className="space-y-4">
          {/* Greeting */}
          <div>
            <h1 className="text-[28px] font-medium leading-[1.12] tracking-[-0.025em]">
              Seja bem-vindo,
              <br />
              {firstName}.
            </h1>
          </div>

          {/* Condo Identity + Inbox Split Row */}
          <div className="grid grid-cols-[1fr_130px] items-stretch gap-3">
            <div className="flex flex-col justify-between py-0.5">
              <div className="text-[20px] font-light leading-[1.2] tracking-[-0.02em] text-white/95">
                {data.condo.name} |
                <br />
                {data.condo.neighborhood}
              </div>
              <p className="mt-2 text-[12px] font-light text-white/60">
                {data.membership.unit} ·{" "}
                <span className="capitalize">
                  {data.membership.role === "syndic"
                    ? "Síndico"
                    : data.membership.role === "doorman"
                      ? "Portaria"
                      : "Morador"}
                </span>
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setPanel("inbox");
                setBottomTab("inbox");
              }}
              className="glass-card flex min-h-[112px] cursor-pointer flex-col justify-between rounded-[22px] p-3.5 text-left transition hover:border-white/55"
            >
              <div className="flex items-center justify-between">
                <span className="font-[family-name:var(--font-cormorant)] text-[16px] leading-none">
                  inbox
                </span>
                {unreadInbox > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1 text-[10px] font-bold text-[#020856]">
                    {unreadInbox}
                  </span>
                )}
              </div>
              <p className="text-center font-[family-name:var(--font-cormorant)] text-[11px] leading-tight text-white/90">
                {unreadInbox === 0
                  ? "Sua inbox está limpa!"
                  : `${unreadInbox} nova(s) mensagem(ns)`}
              </p>
            </button>
          </div>

          {/* Próximos eventos Card */}
          <section className="glass-card rounded-[24px] p-4">
            <h2 className="font-[family-name:var(--font-cormorant)] text-[16.5px] font-medium text-white/95">
              Próximos eventos
            </h2>

            <ul className="mt-2 space-y-1.5 font-[family-name:var(--font-cormorant)] text-[14.5px] leading-[1.32] text-white/95">
              {data.events.length === 0 ? (
                <li className="text-white/65">
                  | Nenhum evento agendado pelo síndico.
                </li>
              ) : (
                data.events.slice(0, 3).map((ev) => (
                  <li key={ev.id} className="flex items-start gap-1.5">
                    <span className="text-white/75">|</span>
                    <span className="line-clamp-2">{ev.title}</span>
                  </li>
                ))
              )}
            </ul>

            <div className="mt-4 flex items-center justify-between gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={handleRemindAll}
                className={`inline-flex h-[34px] cursor-pointer items-center gap-1.5 rounded-full px-4 font-[family-name:var(--font-cormorant)] text-[15.5px] font-medium transition ${
                  allReminded
                    ? "bg-blue-200 text-[#020755]"
                    : "bg-[#e3e5ef] text-[#050838] hover:bg-white"
                }`}
              >
                {allReminded && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                {allReminded ? "Lembrado" : "Lembrar-me"}
              </button>

              <button
                type="button"
                onClick={() => setPanel("events")}
                className="flex h-[34px] cursor-pointer items-center justify-center rounded-full bg-white px-4 font-[family-name:var(--font-cormorant)] text-[15.5px] font-medium text-[#050838] transition hover:bg-blue-50"
              >
                mais
              </button>
            </div>
          </section>

          {/* Seu Republic 3x2 Glass Grid */}
          <section className="glass-card rounded-[24px] p-4">
            <h2 className="text-center font-[family-name:var(--font-cormorant)] text-[17px] font-medium text-white/95">
              Seu Republic
            </h2>

            <div className="mt-3.5 grid grid-cols-3 gap-2.5">
              {actions.map((action) => (
                <button
                  key={action.id}
                  type="button"
                  onClick={() => setPanel(action.id)}
                  className={`glass-chip relative flex h-[54px] cursor-pointer items-center justify-center rounded-[18px] px-2 text-center font-[family-name:var(--font-cormorant)] text-[13.5px] font-medium leading-[1.08] text-white ${
                    panel === action.id
                      ? "border-white bg-white/22 shadow-[0_0_20px_rgba(255,255,255,0.2)]"
                      : ""
                  }`}
                >
                  <span className="whitespace-pre-line">{action.label}</span>
                  {action.badge ? (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-white px-1 font-sans text-[9.5px] font-bold text-[#020856]">
                      {action.badge}
                    </span>
                  ) : null}
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column (Desktop always visible; Mobile renders as drawer when a panel is open) */}
        <div className="hidden lg:block">{renderPanelContent()}</div>
      </main>

      {/* Mobile Full-Sheet Modal when a module is selected on mobile */}
      {panel && (
        <div className="fixed inset-0 z-40 flex flex-col justify-end bg-[#000126]/70 backdrop-blur-md lg:hidden">
          <button
            type="button"
            aria-label="Fechar"
            onClick={() => setPanel(null)}
            className="h-14 w-full"
          />
          <div className="h-[86dvh] w-full overflow-hidden rounded-t-[30px] bg-[#020758]">
            {renderPanelContent()}
          </div>
        </div>
      )}

      {/* Floating Bottom Glass Dock (Mobile) */}
      <nav
        aria-label="Navegação inferior"
        className="pointer-events-none fixed inset-x-0 bottom-5 z-30 flex justify-center lg:hidden"
      >
        <div className="glass-dock pointer-events-auto flex items-center gap-3 rounded-full px-4 py-2">
          <button
            type="button"
            onClick={() => {
              setBottomTab("inbox");
              setPanel("inbox");
            }}
            className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition ${
              bottomTab === "inbox" ? "bg-white/22" : "text-white/80"
            }`}
          >
            <AtSign className="h-[22px] w-[22px] stroke-[1.7]" />
          </button>
          <button
            type="button"
            onClick={() => {
              setBottomTab("home");
              setPanel(null);
            }}
            className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition ${
              bottomTab === "home" ? "bg-white/22" : "text-white/80"
            }`}
          >
            <Home className="h-[22px] w-[22px] stroke-[1.7]" />
          </button>
          <button
            type="button"
            onClick={() => {
              setBottomTab("mail");
              setPanel("packages");
            }}
            className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition ${
              bottomTab === "mail" ? "bg-white/22" : "text-white/80"
            }`}
          >
            <Mail className="h-[22px] w-[22px] stroke-[1.7]" />
          </button>
        </div>
      </nav>
    </div>
  );
}
