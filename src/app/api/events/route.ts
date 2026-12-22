import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { eventRsvps, events } from "@/db/schema";
import { makeId, requireActiveCondoContext } from "@/lib/condo-server";

const createSchema = z.object({
  title: z.string().trim().min(3, "Informe o título do evento").max(120),
  description: z.string().trim().min(3).max(500),
  location: z.string().trim().min(2).max(100),
  eventDate: z.string().trim().min(3).max(60),
  type: z.enum(["assembleia", "sorteio", "eleicao"]).default("assembleia"),
});

const patchSchema = z.object({
  eventId: z.string().optional(),
  remindAll: z.boolean().optional(),
  reminded: z.boolean().optional(),
  attending: z.boolean().optional(),
});

export async function POST(request: Request) {
  const ctx = await requireActiveCondoContext();
  if ("error" in ctx) return ctx.error;

  if (ctx.membership.role !== "syndic" && ctx.membership.role !== "doorman") {
    return NextResponse.json(
      { error: "FORBIDDEN", message: "Apenas síndico ou portaria podem criar eventos." },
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
  const [created] = await db
    .insert(events)
    .values({
      id: makeId("evt"),
      condoId: ctx.condo.id,
      title: parsed.data.title,
      description: parsed.data.description,
      location: parsed.data.location,
      eventDate: parsed.data.eventDate,
      type: parsed.data.type,
      createdByUserId: ctx.user.id,
    })
    .returning();

  return NextResponse.json({ event: created }, { status: 201 });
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

  if (typeof parsed.data.remindAll === "boolean") {
    const condoEvents = await db
      .select({ id: events.id })
      .from(events)
      .where(eq(events.condoId, ctx.condo.id));

    for (const ev of condoEvents) {
      const [existing] = await db
        .select()
        .from(eventRsvps)
        .where(
          and(eq(eventRsvps.eventId, ev.id), eq(eventRsvps.userId, ctx.user.id))
        )
        .limit(1);

      if (existing) {
        await db
          .update(eventRsvps)
          .set({ reminded: parsed.data.remindAll, updatedAt: new Date() })
          .where(eq(eventRsvps.id, existing.id));
      } else {
        await db.insert(eventRsvps).values({
          id: makeId("rsvp"),
          eventId: ev.id,
          userId: ctx.user.id,
          reminded: parsed.data.remindAll,
          attending: false,
        });
      }
    }

    return NextResponse.json({ ok: true });
  }

  if (!parsed.data.eventId) {
    return NextResponse.json({ error: "MISSING_EVENT_ID" }, { status: 400 });
  }

  const [existing] = await db
    .select()
    .from(eventRsvps)
    .where(
      and(
        eq(eventRsvps.eventId, parsed.data.eventId),
        eq(eventRsvps.userId, ctx.user.id)
      )
    )
    .limit(1);

  if (existing) {
    const [updated] = await db
      .update(eventRsvps)
      .set({
        reminded:
          parsed.data.reminded !== undefined
            ? parsed.data.reminded
            : existing.reminded,
        attending:
          parsed.data.attending !== undefined
            ? parsed.data.attending
            : existing.attending,
        updatedAt: new Date(),
      })
      .where(eq(eventRsvps.id, existing.id))
      .returning();
    return NextResponse.json({ rsvp: updated });
  }

  const [created] = await db
    .insert(eventRsvps)
    .values({
      id: makeId("rsvp"),
      eventId: parsed.data.eventId,
      userId: ctx.user.id,
      reminded: parsed.data.reminded ?? false,
      attending: parsed.data.attending ?? false,
    })
    .returning();

  return NextResponse.json({ rsvp: created });
}
