"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/admin", label: "Pedidos" },
  { href: "/admin/produtos", label: "Produtos" },
  { href: "/admin/categorias", label: "Categorias" },
  { href: "/admin/adicionais", label: "Adicionais" },
  { href: "/admin/entrega", label: "Entrega" },
  { href: "/admin/horarios", label: "Horários" },
  { href: "/admin/loja", label: "Loja" },
];

export function AdminNav() {
  const path = usePathname();
  return (
    <nav className="no-scrollbar -mx-4 mt-4 flex gap-1 overflow-x-auto px-4 lg:mx-0 lg:mt-10 lg:flex-col lg:px-0" aria-label="Painel">
      {LINKS.map((l) => {
        const active = l.href === "/admin" ? path === "/admin" : path.startsWith(l.href);
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active ? "page" : undefined}
            className={`whitespace-nowrap rounded-full px-4 py-2.5 text-sm transition-colors ${active ? "bg-ember font-semibold text-coal" : "text-cream/70 hover:bg-white/5 hover:text-cream"}`}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
