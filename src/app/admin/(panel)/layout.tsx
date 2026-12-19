import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { logoutAction } from "../actions";
import { Wordmark } from "@/components/site/wordmark";
import { AdminNav } from "./nav";

export const dynamic = "force-dynamic";
export const metadata = { title: "Painel · iFome", robots: { index: false } };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="min-h-[100svh] bg-coal lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="border-b border-white/10 p-4 lg:sticky lg:top-0 lg:h-[100svh] lg:border-b-0 lg:border-r lg:p-6">
        <div className="flex items-center justify-between lg:block">
          <Link href="/admin"><Wordmark /></Link>
          <Link href="/" className="text-sm text-cream/60 hover:text-cream lg:mt-2 lg:block" target="_blank">
            Ver site
          </Link>
        </div>
        <AdminNav />
        <form action={logoutAction} className="mt-4 lg:absolute lg:bottom-6">
          <button className="text-sm text-cream/50 hover:text-cream">Sair</button>
        </form>
      </aside>
      <main className="min-w-0 p-5 md:p-10">{children}</main>
    </div>
  );
}
