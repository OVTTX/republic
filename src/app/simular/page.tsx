import Link from "next/link";
import { ArrowRight, ChevronLeft } from "lucide-react";
import { RepublicApp } from "@/components/RepublicApp";

export default function SimularPage() {
  return (
    <div className="relative min-h-[100dvh] w-full bg-[#010224]">
      {/* Floating Return / Real Account Bar */}
      <div className="fixed right-4 top-4 z-50 hidden items-center gap-2 sm:flex">
        <Link
          href="/"
          className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[12px] text-white/85 backdrop-blur-md transition hover:bg-white/20"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Voltar ao site
        </Link>
        <Link
          href="/cadastro"
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-[12px] font-semibold text-[#020856] shadow transition hover:bg-blue-50"
        >
          Criar conta real
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <RepublicApp />
    </div>
  );
}
