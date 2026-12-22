import { redirect } from "next/navigation";
import { AuthFormView } from "@/components/auth/AuthFormView";
import { isDatabaseConfigured } from "@/db";
import { getServerSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function EntrarPage() {
  const session = await getServerSession();
  if (session?.user) {
    redirect("/app");
  }
  return (
    <AuthFormView
      mode="signin"
      databaseConfigured={isDatabaseConfigured()}
    />
  );
}
