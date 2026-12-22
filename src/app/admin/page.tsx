import { redirect } from "next/navigation";
import { isDatabaseConfigured } from "@/db";
import { getServerSession } from "@/lib/auth";
import { AdminConsole } from "@/components/admin/AdminConsole";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!isDatabaseConfigured()) {
    redirect("/entrar");
  }

  const session = await getServerSession();
  if (!session?.user) {
    redirect("/entrar");
  }

  return <AdminConsole />;
}
