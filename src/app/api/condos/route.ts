import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { condos, memberships } from "@/db/schema";
import {
  generateUniqueCondoCode,
  makeId,
  requireAuthContext,
  seedNewCondoDefaults,
  setActiveMembership,
} from "@/lib/condo-server";
import {
  isGenericSyndicEmail,
  linkGenericSyndicToCondo,
  syncGenericSyndicMemberships,
} from "@/lib/generic-syndic";

const createCondoSchema = z.object({
  name: z.string().trim().min(3, "Informe o nome do condomínio").max(80),
  neighborhood: z.string().trim().min(2, "Informe o bairro").max(60),
  city: z.string().trim().min(2).max(60).optional(),
  address: z.string().trim().max(140).optional(),
  unit: z.string().trim().min(1, "Informe sua unidade").max(40),
});

export async function GET() {
  const ctx = await requireAuthContext();
  if ("error" in ctx) return ctx.error;

  if (isGenericSyndicEmail(ctx.user.email)) {
    await syncGenericSyndicMemberships(ctx.user.id);
  }

  const db = getDb();
  const rows = await db
    .select({
      membership: memberships,
      condo: condos,
    })
    .from(memberships)
    .innerJoin(condos, eq(memberships.condoId, condos.id))
    .where(eq(memberships.userId, ctx.user.id))
    .orderBy(desc(memberships.isActive), desc(memberships.createdAt));

  return NextResponse.json({
    memberships: rows.map((r) => ({
      id: r.membership.id,
      role: r.membership.role,
      unit: r.membership.unit,
      isActive: r.membership.isActive,
      condo: r.condo,
    })),
  });
}

export async function POST(request: Request) {
  const ctx = await requireAuthContext();
  if ("error" in ctx) return ctx.error;

  try {
    const body = await request.json();
    const parsed = createCondoSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message },
        { status: 400 }
      );
    }

    const db = getDb();
    const condoId = makeId("condo");
    const membershipId = makeId("mem");
    const code = await generateUniqueCondoCode();

    const [createdCondo] = await db
      .insert(condos)
      .values({
        id: condoId,
        code,
        name: parsed.data.name,
        neighborhood: parsed.data.neighborhood,
        city: parsed.data.city || "São Paulo - SP",
        address: parsed.data.address || null,
        createdByUserId: ctx.user.id,
      })
      .returning();

    await db.insert(memberships).values({
      id: membershipId,
      userId: ctx.user.id,
      condoId,
      role: "syndic",
      unit: parsed.data.unit,
      isActive: true,
    });

    await setActiveMembership(ctx.user.id, membershipId);
    await linkGenericSyndicToCondo(condoId);
    await seedNewCondoDefaults(
      condoId,
      createdCondo.name,
      ctx.user.id,
      ctx.user.name
    );

    return NextResponse.json(
      {
        condo: createdCondo,
        membershipId,
        role: "syndic",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/condos error:", error);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "Não foi possível criar o condomínio." },
      { status: 500 }
    );
  }
}
