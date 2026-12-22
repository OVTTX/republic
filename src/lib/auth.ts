import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";
import { getDb, isDatabaseConfigured } from "@/db";
import * as schema from "@/db/schema";

function createAuth() {
  const db = getDb();

  return betterAuth({
    database: drizzleAdapter(db, {
      provider: "pg",
      schema,
    }),
    secret:
      process.env.BETTER_AUTH_SECRET ||
      "republic-dev-fallback-secret-change-in-production",
    baseURL: process.env.BETTER_AUTH_URL || undefined,
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 6,
    },
    session: {
      cookieCache: {
        enabled: true,
        maxAge: 5 * 60,
      },
    },
    trustedOrigins: ["https://*.vercel.app", "http://localhost:3000"],
    plugins: [nextCookies()],
  });
}

let _auth: ReturnType<typeof createAuth> | null = null;

export function getAuth() {
  if (!_auth) {
    _auth = createAuth();
  }
  return _auth;
}

export async function getServerSession() {
  if (!isDatabaseConfigured()) return null;
  try {
    return await getAuth().api.getSession({
      headers: await headers(),
    });
  } catch {
    return null;
  }
}
