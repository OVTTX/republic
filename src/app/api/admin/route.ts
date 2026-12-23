import { and, desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import {
  authorizations,
  events,
  inboxMessages,
  memberships,
  notices,
  occurrences,
  packages,
  user,
} from "@/db/schema";
import { requireActiveCondoContext } from "@/lib/condo-server";

export async function GET() {
  const ctx = await requireActiveCondoContext();
  if ("error" in ctx) return ctx.error;

  if (ctx.membership.role !== "syndic" && ctx.membership.role !== "doorman") {
    return NextResponse.json(
      {
        error: "FORBIDDEN",
        message: "Acesso restrito ao Síndico e à Portaria deste condomínio.",
      },
      { status: 403 }
    );
  }

  const db = getDb();
  const condoId = ctx.condo.id;

  const [
    memberRows,
    allAuths,
    allPackages,
    allOccurrences,
    allEvents,
    allNotices,
    allInbox,
  ] = await Promise.all([
    db
      .select({
        id: memberships.id,
        userId: memberships.userId,
        role: memberships.role,
        unit: memberships.unit,
        facialEnabled: memberships.facialEnabled,
        createdAt: memberships.createdAt,
        name: user.name,
        email: user.email,
      })
      .from(memberships)
      .innerJoin(user, eq(memberships.userId, user.id))
      .where(eq(memberships.condoId, condoId))
      .orderBy(desc(memberships.createdAt)),
    db
      .select()
      .from(authorizations)
      .where(eq(authorizations.condoId, condoId))
      .orderBy(desc(authorizations.createdAt)),
    db
      .select()
      .from(packages)
      .where(eq(packages.condoId, condoId))
      .orderBy(desc(packages.arrivedAt)),
    db
      .select()
      .from(occurrences)
      .where(eq(occurrences.condoId, condoId))
      .orderBy(desc(occurrences.createdAt)),
    db
      .select()
      .from(events)
      .where(eq(events.condoId, condoId))
      .orderBy(desc(events.createdAt)),
    db
      .select()
      .from(notices)
      .where(eq(notices.condoId, condoId))
      .orderBy(desc(notices.createdAt)),
    db
      .select()
      .from(inboxMessages)
      .where(eq(inboxMessages.condoId, condoId))
      .orderBy(desc(inboxMessages.createdAt)),
  ]);

  return NextResponse.json({
    condo: ctx.condo,
    membership: ctx.membership,
    allMemberships: ctx.allMemberships.map((m) => ({
      id: m.membership.id,
      role: m.membership.role,
      unit: m.membership.unit,
      isActive: m.membership.isActive,
      condo: m.condo,
    })),
    members: memberRows,
    authorizations: allAuths,
    packages: allPackages,
    occurrences: allOccurrences,
    events: allEvents,
    notices: allNotices,
    inbox: allInbox,
  });
}

const roleSchema = z.object({
  membershipId: z.string().min(1),
  role: z.enum(["resident", "doorman", "syndic"]),
});

export async function PATCH(request: Request) {
  const ctx = await requireActiveCondoContext();
  if ("error" in ctx) return ctx.error;

  if (ctx.membership.role !== "syndic") {
    return NextResponse.json(
      { error: "FORBIDDEN", message: "Apenas o síndico pode alterar funções." },
      { status: 403 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = roleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
  }

  const db = getDb();
  const [updated] = await db
    .update(memberships)
    .set({ role: parsed.data.role })
    .where(
      and(
        eq(memberships.id, parsed.data.membershipId),
        eq(memberships.condoId, ctx.condo.id)
      )
    )
    .returning();

  if (!updated) {
    return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  }

  return NextResponse.json({ membership: updated });
}
