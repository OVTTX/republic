import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { condos, memberships } from "@/db/schema";
import {
  makeId,
  requireAuthContext,
  setActiveMembership,
} from "@/lib/condo-server";

const joinSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "O código deve conter exatamente 6 dígitos."),
  unit: z.string().trim().min(1, "Informe sua unidade (ex: Ap. 82 · Torre A)").max(40),
});

export async function POST(request: Request) {
  const ctx = await requireAuthContext();
  if ("error" in ctx) return ctx.error;

  try {
    const body = await request.json();
    const parsed = joinSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message },
        { status: 400 }
      );
    }

    const db = getDb();
    const [condo] = await db
      .select()
      .from(condos)
      .where(eq(condos.code, parsed.data.code))
      .limit(1);

    if (!condo) {
      return NextResponse.json(
        {
          error: "CONDO_NOT_FOUND",
          message:
            "Nenhum condomínio encontrado com esse código. Peça o código ao síndico ou crie um novo condomínio.",
        },
        { status: 404 }
      );
    }

    const [existing] = await db
      .select()
      .from(memberships)
      .where(
        and(
          eq(memberships.userId, ctx.user.id),
          eq(memberships.condoId, condo.id)
        )
      )
      .limit(1);

    if (existing) {
      await db
        .update(memberships)
        .set({ unit: parsed.data.unit })
        .where(eq(memberships.id, existing.id));
      await setActiveMembership(ctx.user.id, existing.id);

      return NextResponse.json({
        condo,
        membershipId: existing.id,
        role: existing.role,
      });
    }

    const membershipId = makeId("mem");
    await db.insert(memberships).values({
      id: membershipId,
      userId: ctx.user.id,
      condoId: condo.id,
      role: "resident",
      unit: parsed.data.unit,
      isActive: true,
    });

    await setActiveMembership(ctx.user.id, membershipId);

    return NextResponse.json(
      {
        condo,
        membershipId,
        role: "resident",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/condos/join error:", error);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "Erro ao vincular condomínio." },
      { status: 500 }
    );
  }
}
