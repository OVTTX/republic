import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { memberships } from "@/db/schema";
import { requireActiveCondoContext } from "@/lib/condo-server";

const facialSchema = z.object({
  enabled: z.boolean(),
});

export async function PATCH(request: Request) {
  const ctx = await requireActiveCondoContext();
  if ("error" in ctx) return ctx.error;

  const body = await request.json().catch(() => null);
  const parsed = facialSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
  }

  const db = getDb();
  const [updated] = await db
    .update(memberships)
    .set({
      facialEnabled: parsed.data.enabled,
      facialUpdatedAt: parsed.data.enabled ? new Date() : null,
    })
    .where(eq(memberships.id, ctx.membership.id))
    .returning();

  return NextResponse.json({ membership: updated });
}
