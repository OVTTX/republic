import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { memberships, packages } from "@/db/schema";
import {
  generatePickupCode,
  makeId,
  requireActiveCondoContext,
} from "@/lib/condo-server";

const createSchema = z.object({
  unit: z.string().trim().min(1, "Informe a unidade").max(40),
  carrier: z.string().trim().min(2, "Informe a transportadora").max(60),
  description: z.string().trim().min(2).max(160),
});

const patchSchema = z.object({
  id: z.string().min(1),
});

export async function POST(request: Request) {
  const ctx = await requireActiveCondoContext();
  if ("error" in ctx) return ctx.error;

  if (ctx.membership.role !== "syndic" && ctx.membership.role !== "doorman") {
    return NextResponse.json(
      { error: "FORBIDDEN", message: "Apenas portaria ou síndico podem registrar encomendas." },
      { status: 403 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message },
      { status: 400 }
    );
  }

  const db = getDb();
  const [recipient] = await db
    .select({ userId: memberships.userId })
    .from(memberships)
    .where(
      and(
        eq(memberships.condoId, ctx.condo.id),
        eq(memberships.unit, parsed.data.unit)
      )
    )
    .limit(1);

  const [created] = await db
    .insert(packages)
    .values({
      id: makeId("pkg"),
      condoId: ctx.condo.id,
      recipientUserId: recipient?.userId ?? null,
      unit: parsed.data.unit,
      carrier: parsed.data.carrier,
      description: parsed.data.description,
      pickupCode: generatePickupCode(),
      status: "waiting",
    })
    .returning();

  return NextResponse.json({ package: created }, { status: 201 });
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
  const [updated] = await db
    .update(packages)
    .set({ status: "picked_up", pickedUpAt: new Date() })
    .where(
      and(eq(packages.id, parsed.data.id), eq(packages.condoId, ctx.condo.id))
    )
    .returning();

  if (!updated) {
    return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  }

  return NextResponse.json({ package: updated });
}
