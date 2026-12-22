import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { authorizations } from "@/db/schema";
import {
  generatePin,
  makeId,
  requireActiveCondoContext,
} from "@/lib/condo-server";

const createSchema = z.object({
  visitorName: z.string().trim().min(2, "Informe o nome completo").max(80),
  visitorRole: z.enum(["Visitante", "Prestador", "Entregador", "Familiar"]),
  validLabel: z.string().trim().min(2).max(60),
});

const patchSchema = z.object({
  id: z.string().optional(),
  pin: z.string().optional(),
  action: z.enum(["revoke", "checkin"]),
});

export async function POST(request: Request) {
  const ctx = await requireActiveCondoContext();
  if ("error" in ctx) return ctx.error;

  const body = await request.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message },
      { status: 400 }
    );
  }

  const db = getDb();
  const [created] = await db
    .insert(authorizations)
    .values({
      id: makeId("auth"),
      condoId: ctx.condo.id,
      userId: ctx.user.id,
      unit: ctx.membership.unit,
      visitorName: parsed.data.visitorName,
      visitorRole: parsed.data.visitorRole,
      validLabel: parsed.data.validLabel,
      pin: generatePin(),
      status: "active",
    })
    .returning();

  return NextResponse.json({ authorization: created }, { status: 201 });
}

export async function PATCH(request: Request) {
  const ctx = await requireActiveCondoContext();
  if ("error" in ctx) return ctx.error;

  const body = await request.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
  }

  const db = getDb();

  if (parsed.data.action === "revoke" && parsed.data.id) {
    const isAdmin =
      ctx.membership.role === "syndic" || ctx.membership.role === "doorman";

    const whereClause = isAdmin
      ? and(
          eq(authorizations.id, parsed.data.id),
          eq(authorizations.condoId, ctx.condo.id)
        )
      : and(
          eq(authorizations.id, parsed.data.id),
          eq(authorizations.userId, ctx.user.id)
        );

    const [updated] = await db
      .update(authorizations)
      .set({ status: "revoked" })
      .where(whereClause)
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
    }
    return NextResponse.json({ authorization: updated });
  }

  if (parsed.data.action === "checkin") {
    if (ctx.membership.role !== "syndic" && ctx.membership.role !== "doorman") {
      return NextResponse.json(
        { error: "FORBIDDEN", message: "Apenas síndico ou portaria podem validar PIN." },
        { status: 403 }
      );
    }

    const cleanPin = (parsed.data.pin || "").trim();
    const whereClause = parsed.data.id
      ? and(
          eq(authorizations.id, parsed.data.id),
          eq(authorizations.condoId, ctx.condo.id)
        )
      : and(
          eq(authorizations.pin, cleanPin),
          eq(authorizations.condoId, ctx.condo.id),
          eq(authorizations.status, "active")
        );

    const [updated] = await db
      .update(authorizations)
      .set({ status: "used", checkedInAt: new Date() })
      .where(whereClause)
      .returning();

    if (!updated) {
      return NextResponse.json(
        { error: "NOT_FOUND", message: "PIN não encontrado ou já utilizado/revogado." },
        { status: 404 }
      );
    }
    return NextResponse.json({ authorization: updated });
  }

  return NextResponse.json({ error: "INVALID_ACTION" }, { status: 400 });
}
