import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { getDb, isDatabaseConfigured } from "@/db";
import { memberships } from "@/db/schema";
import { getServerSession } from "@/lib/auth";
import { ResidentWorkspace } from "@/components/app/ResidentWorkspace";

export const dynamic = "force-dynamic";

export default async function AppPage() {
  if (!isDatabaseConfigured()) {
    redirect("/entrar");
  }

  const session = await getServerSession();
  if (!session?.user) {
    redirect("/entrar");
  }

  const db = getDb();
  const existing = await db
    .select({ id: memberships.id })
    .from(memberships)
    .where(eq(memberships.userId, session.user.id))
    .limit(1);

  if (existing.length === 0) {
    redirect("/condominio");
  }

  return <ResidentWorkspace />;
}
