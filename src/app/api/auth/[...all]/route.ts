import { toNextJsHandler } from "better-auth/next-js";
import { NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/db";
import { getAuth } from "@/lib/auth";
import {
  ensureGenericSyndicUser,
  isGenericSyndicEmail,
} from "@/lib/generic-syndic";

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

  // Auto-provision the generic Syndic account on first sign-in attempt
  if (request.url.includes("/sign-in/email")) {
    try {
      const cloned = request.clone();
      const body = (await cloned.json()) as { email?: string } | null;
      if (isGenericSyndicEmail(body?.email)) {
        await ensureGenericSyndicUser();
      }
    } catch {
      // Let Better Auth handle malformed JSON
    }
  }

  return toNextJsHandler(getAuth()).POST(request);
}
