import { toNextJsHandler } from "better-auth/next-js";
import { NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/db";
import { getAuth } from "@/lib/auth";

export async function GET(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        error: "DATABASE_NOT_CONFIGURED",
        message:
          "Banco Neon Postgres ainda não configurado. Adicione DATABASE_URL na Vercel ou .env.local.",
      },
      { status: 503 }
    );
  }
  return toNextJsHandler(getAuth()).GET(request);
}

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        error: "DATABASE_NOT_CONFIGURED",
        message:
          "Banco Neon Postgres ainda não configurado. Adicione DATABASE_URL na Vercel ou .env.local.",
      },
      { status: 503 }
    );
  }
  return toNextJsHandler(getAuth()).POST(request);
}
