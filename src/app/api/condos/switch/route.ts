import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { memberships } from "@/db/schema";
import { requireAuthContext, setActiveMembership } from "@/lib/condo-server";

const switchSchema = z.object({
  membershipId: z.string().min(1),
});

export async function POST(request: Request) {
  const ctx = await requireAuthContext();
  if ("error" in ctx) return ctx.error;

  const body = await request.json().catch(() => null);
  const parsed = switchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
  }

  const db = getDb();
  const [found] = await db
    .select()
    .from(memberships)
    .where(
      and(
        eq(memberships.id, parsed.data.membershipId),
        eq(memberships.userId, ctx.user.id)
      )
    )
    .limit(1);

  if (!found) {
    return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  }

  await setActiveMembership(ctx.user.id, found.id);
  return NextResponse.json({ ok: true });
}
