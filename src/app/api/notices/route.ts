import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { notices } from "@/db/schema";
import { makeId, requireActiveCondoContext } from "@/lib/condo-server";

const createSchema = z.object({
  title: z.string().trim().min(3, "Informe o título do aviso").max(120),
  category: z.enum(["Manutenção", "Financeiro", "Segurança", "Comunidade"]),
  body: z.string().trim().min(5, "Escreva o conteúdo do aviso").max(1000),
});

export async function POST(request: Request) {
  const ctx = await requireActiveCondoContext();
  if ("error" in ctx) return ctx.error;

  if (ctx.membership.role !== "syndic" && ctx.membership.role !== "doorman") {
    return NextResponse.json(
      { error: "FORBIDDEN", message: "Apenas síndico ou portaria podem publicar avisos." },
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
    .insert(notices)
    .values({
      id: makeId("not"),
      condoId: ctx.condo.id,
      title: parsed.data.title,
      category: parsed.data.category,
      body: parsed.data.body,
      authorName: `${ctx.user.name} (${ctx.membership.role === "syndic" ? "Síndico" : "Portaria"})`,
    })
    .returning();

  return NextResponse.json({ notice: created }, { status: 201 });
}
