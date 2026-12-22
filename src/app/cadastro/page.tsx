import { redirect } from "next/navigation";
import { AuthFormView } from "@/components/auth/AuthFormView";
import { isDatabaseConfigured } from "@/db";
import { getServerSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function CadastroPage() {
  const session = await getServerSession();
  if (session?.user) {
    redirect("/condominio");
  }
  return (
    <AuthFormView
      mode="signup"
      databaseConfigured={isDatabaseConfigured()}
    />
  );
}
