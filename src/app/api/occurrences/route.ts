import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { occurrences } from "@/db/schema";
import {
  generateProtocol,
  makeId,
  requireActiveCondoContext,
} from "@/lib/condo-server";

const createSchema = z.object({
  title: z.string().trim().min(3, "Descreva o resumo da ocorrência").max(120),
  category: z.enum(["Manutenção", "Barulho", "Garagem", "Segurança", "Limpeza"]),
  location: z.string().trim().min(2).max(80),
  description: z.string().trim().min(3).max(800),
});

const patchSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["Aberta", "Em análise", "Resolvida"]),
  adminNote: z.string().trim().max(400).optional(),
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
    .insert(occurrences)
    .values({
      id: makeId("occ"),
      condoId: ctx.condo.id,
      userId: ctx.user.id,
      unit: ctx.membership.unit,
      protocol: generateProtocol(),
      title: parsed.data.title,
      category: parsed.data.category,
      location: parsed.data.location,
      description: parsed.data.description,
      status: "Aberta",
    })
    .returning();

  return NextResponse.json({ occurrence: created }, { status: 201 });
}

export async function PATCH(request: Request) {
  const ctx = await requireActiveCondoContext();
  if ("error" in ctx) return ctx.error;

  if (ctx.membership.role !== "syndic" && ctx.membership.role !== "doorman") {
    return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
  }

  const db = getDb();
  const [updated] = await db
    .update(occurrences)
    .set({
      status: parsed.data.status,
      adminNote: parsed.data.adminNote ?? null,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(occurrences.id, parsed.data.id),
        eq(occurrences.condoId, ctx.condo.id)
      )
    )
    .returning();

  if (!updated) {
    return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  }

  return NextResponse.json({ occurrence: updated });
}
