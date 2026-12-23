import { desc, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { getDb, isDatabaseConfigured } from "@/db";
import { condos, memberships } from "@/db/schema";
import { getServerSession } from "@/lib/auth";
import {
  isGenericSyndicEmail,
  syncGenericSyndicMemberships,
} from "@/lib/generic-syndic";
import { CondoOnboardingClient } from "@/components/condo/CondoOnboardingClient";

export const dynamic = "force-dynamic";

export default async function CondominioPage() {
  if (!isDatabaseConfigured()) {
    redirect("/entrar");
  }

  const session = await getServerSession();
  if (!session?.user) {
    redirect("/entrar");
  }

  if (isGenericSyndicEmail(session.user.email)) {
    await syncGenericSyndicMemberships(session.user.id);
  }

  const db = getDb();
  const rows = await db
    .select({
      membership: memberships,
      condo: condos,
    })
    .from(memberships)
    .innerJoin(condos, eq(memberships.condoId, condos.id))
    .where(eq(memberships.userId, session.user.id))
    .orderBy(desc(memberships.isActive), desc(memberships.createdAt));

  return (
    <CondoOnboardingClient
      userName={session.user.name}
      existingMemberships={rows.map((r) => ({
        id: r.membership.id,
        role: r.membership.role,
        unit: r.membership.unit,
        isActive: r.membership.isActive,
        condo: {
          id: r.condo.id,
          code: r.condo.code,
          name: r.condo.name,
          neighborhood: r.condo.neighborhood,
        },
      }))}
    />
  );
}
