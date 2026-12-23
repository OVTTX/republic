import { eq } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/db";
import { condos, memberships, user } from "@/db/schema";
import { getAuth } from "@/lib/auth";
import crypto from "crypto";

export const GENERIC_SYNDIC_EMAIL = (
  process.env.GENERIC_SYNDIC_EMAIL || "sindico@meetrepublic.app"
)
  .trim()
  .toLowerCase();

export const GENERIC_SYNDIC_PASSWORD =
  process.env.GENERIC_SYNDIC_PASSWORD || "Republic@2026";

export const GENERIC_SYNDIC_NAME = "Síndico Republic";

export function isGenericSyndicEmail(email?: string | null): boolean {
  if (!email) return false;
  return email.trim().toLowerCase() === GENERIC_SYNDIC_EMAIL;
}

export async function ensureGenericSyndicUser(): Promise<string | null> {
  if (!isDatabaseConfigured()) return null;

  const db = getDb();
  const existing = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.email, GENERIC_SYNDIC_EMAIL))
    .limit(1);

  let userId = existing[0]?.id ?? null;

  if (!userId) {
    try {
      const created = await getAuth().api.signUpEmail({
        body: {
          email: GENERIC_SYNDIC_EMAIL,
          password: GENERIC_SYNDIC_PASSWORD,
          name: GENERIC_SYNDIC_NAME,
        },
      });
      userId = created?.user?.id ?? null;
    } catch {
      const retry = await db
        .select({ id: user.id })
        .from(user)
        .where(eq(user.email, GENERIC_SYNDIC_EMAIL))
        .limit(1);
      userId = retry[0]?.id ?? null;
    }
  }

  if (userId) {
    await syncGenericSyndicMemberships(userId);
  }

  return userId;
}

export async function syncGenericSyndicMemberships(userId: string) {
  if (!isDatabaseConfigured()) return;

  const db = getDb();
  const [allCondos, existingMemberships] = await Promise.all([
    db.select({ id: condos.id }).from(condos),
    db
      .select({
        id: memberships.id,
        condoId: memberships.condoId,
        isActive: memberships.isActive,
        role: memberships.role,
      })
      .from(memberships)
      .where(eq(memberships.userId, userId)),
  ]);

  if (allCondos.length === 0) return;

  const existingByCondo = new Map(
    existingMemberships.map((m) => [m.condoId, m])
  );
  let hasActive = existingMemberships.some((m) => m.isActive);

  for (const condo of allCondos) {
    const found = existingByCondo.get(condo.id);
    if (!found) {
      const makeActive = !hasActive;
      hasActive = true;
      await db
        .insert(memberships)
        .values({
          id: `mem_${crypto.randomBytes(8).toString("hex")}`,
          userId,
          condoId: condo.id,
          role: "syndic",
          unit: "Administração · Síndico",
          isActive: makeActive,
        })
        .onConflictDoNothing();
    } else if (found.role !== "syndic") {
      await db
        .update(memberships)
        .set({ role: "syndic" })
        .where(eq(memberships.id, found.id));
    }
  }
}

export async function linkGenericSyndicToCondo(condoId: string) {
  if (!isDatabaseConfigured()) return;

  const db = getDb();
  const [syndic] = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.email, GENERIC_SYNDIC_EMAIL))
    .limit(1);

  if (!syndic) return;

  await db
    .insert(memberships)
    .values({
      id: `mem_${crypto.randomBytes(8).toString("hex")}`,
      userId: syndic.id,
      condoId,
      role: "syndic",
      unit: "Administração · Síndico",
      isActive: false,
    })
    .onConflictDoNothing();
}
