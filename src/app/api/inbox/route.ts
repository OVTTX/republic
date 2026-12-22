import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { inboxMessages } from "@/db/schema";
import { makeId, requireActiveCondoContext } from "@/lib/condo-server";

const createSchema = z.object({
  recipientLabel: z.string().trim().min(2).max(60),
  body: z.string().trim().min(1, "Escreva uma mensagem").max(800),
  targetUserId: z.string().optional(),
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
  const isAdminReply =
    Boolean(parsed.data.targetUserId) &&
    (ctx.membership.role === "syndic" || ctx.membership.role === "doorman");

  const [created] = await db
    .insert(inboxMessages)
    .values({
      id: makeId("msg"),
      condoId: ctx.condo.id,
      userId: isAdminReply ? parsed.data.targetUserId! : ctx.user.id,
      senderName: ctx.user.name,
      senderRole: isAdminReply
        ? ctx.membership.role === "syndic"
          ? "Síndico"
          : "Portaria 24h"
        : `Morador · ${ctx.membership.unit}`,
      recipientLabel: parsed.data.recipientLabel,
      body: parsed.data.body,
      unreadByResident: isAdminReply,
    })
    .returning();

  return NextResponse.json({ message: created }, { status: 201 });
}

export async function PATCH() {
  const ctx = await requireActiveCondoContext();
  if ("error" in ctx) return ctx.error;

  const db = getDb();
  await db
    .update(inboxMessages)
    .set({ unreadByResident: false })
    .where(
      and(
        eq(inboxMessages.condoId, ctx.condo.id),
        eq(inboxMessages.userId, ctx.user.id)
      )
    );

  return NextResponse.json({ ok: true });
}
