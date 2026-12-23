import crypto from "crypto";
import { and, desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb, isDatabaseConfigured } from "@/db";
import {
  condoRules,
  condos,
  events,
  memberships,
  notices,
} from "@/db/schema";
import { getServerSession } from "@/lib/auth";
import { CONDO_RULES } from "@/data/republicData";
import {
  isGenericSyndicEmail,
  syncGenericSyndicMemberships,
} from "@/lib/generic-syndic";

export function makeId(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(8).toString("hex")}`;
}

export function generatePin(): string {
  const a = crypto.randomInt(100, 999);
  const b = crypto.randomInt(100, 999);
  return `${a}-${b}`;
}

export function generatePickupCode(): string {
  return `REP-${crypto.randomInt(100, 999)}`;
}

export function generateProtocol(): string {
  return `#RP-${crypto.randomInt(2100, 9999)}`;
}

export async function generateUniqueCondoCode(): Promise<string> {
  const db = getDb();
  for (let i = 0; i < 12; i++) {
    const code = String(crypto.randomInt(100000, 999999));
    const existing = await db
      .select({ id: condos.id })
      .from(condos)
      .where(eq(condos.code, code))
      .limit(1);
    if (existing.length === 0) return code;
  }
  return String(Date.now()).slice(-6);
}

export async function seedNewCondoDefaults(
  condoId: string,
  condoName: string,
  creatorId: string,
  creatorName: string
) {
  const db = getDb();

  await db.insert(condoRules).values(
    CONDO_RULES.map((section, idx) => ({
      id: makeId("rule"),
      condoId,
      articleTag: section.tag,
      title: section.title,
      items: section.items,
      sortOrder: idx,
    }))
  );

  await db.insert(events).values([
    {
      id: makeId("evt"),
      condoId,
      title: "Assembleia de boas-vindas ao Republic",
      description:
        "Apresentação do novo sistema digital de portaria, encomendas e comunicação do condomínio.",
      location: "Salão de Festas · Térreo",
      eventDate: "Próximo mês · 19h30",
      type: "assembleia",
      createdByUserId: creatorId,
    },
  ]);

  await db.insert(notices).values([
    {
      id: makeId("not"),
      condoId,
      title: `Bem-vindos ao Republic no ${condoName}`,
      category: "Comunidade",
      body: "Agora moradores podem autorizar visitantes com PIN, acompanhar encomendas, abrir ocorrências com protocolo e falar diretamente com a portaria.",
      authorName: creatorName,
    },
  ]);
}

export async function requireAuthContext() {
  if (!isDatabaseConfigured()) {
    return {
      error: NextResponse.json(
        { error: "DATABASE_NOT_CONFIGURED", message: "Banco Neon não configurado." },
        { status: 503 }
      ),
    };
  }

  const session = await getServerSession();
  if (!session?.user) {
    return {
      error: NextResponse.json(
        { error: "UNAUTHORIZED", message: "Faça login para continuar." },
        { status: 401 }
      ),
    };
  }

  return { session, user: session.user };
}

export async function requireActiveCondoContext() {
  const authResult = await requireAuthContext();
  if ("error" in authResult && authResult.error) {
    return { error: authResult.error };
  }
  const { session, user } = authResult;

  if (isGenericSyndicEmail(user.email)) {
    await syncGenericSyndicMemberships(user.id);
  }

  const db = getDb();
  const rows = await db
    .select({
      membership: memberships,
      condo: condos,
    })
    .from(memberships)
    .innerJoin(condos, eq(memberships.condoId, condos.id))
    .where(eq(memberships.userId, user.id))
    .orderBy(desc(memberships.isActive), desc(memberships.createdAt));

  if (rows.length === 0) {
    return {
      error: NextResponse.json(
        {
          error: "NO_CONDO_LINKED",
          message: "Vincule-se a um condomínio com o código de 6 dígitos.",
        },
        { status: 404 }
      ),
    };
  }

  const active = rows.find((r) => r.membership.isActive) ?? rows[0];

  return {
    session,
    user,
    membership: active.membership,
    condo: active.condo,
    allMemberships: rows,
  };
}

export async function setActiveMembership(userId: string, membershipId: string) {
  const db = getDb();
  await db
    .update(memberships)
    .set({ isActive: false })
    .where(eq(memberships.userId, userId));

  await db
    .update(memberships)
    .set({ isActive: true })
    .where(
      and(eq(memberships.id, membershipId), eq(memberships.userId, userId))
    );
}
