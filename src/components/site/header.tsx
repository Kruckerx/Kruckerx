"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useStore } from "./store";
import { Wordmark } from "./wordmark";
import { formatBRL } from "@/lib/money";
import { gsap } from "./motion";

const NAV = [
  { href: "#new-burgers", label: "New Burgers" },
  { href: "#originals", label: "Originals" },
  { href: "#combos", label: "Combos" },
  { href: "#piscina", label: "Piscina de Cheddar" },
  { href: "#monte", label: "Monte o seu" },
];

export function Header() {
  const { count, subtotalCents, setDrawerOpen, lastAdded } = useStore();
  const pathname = usePathname();
  const home = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const badge = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      setHidden(y > 400 && y > last + 4 ? true : y < last - 4 ? false : (h) => h);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!lastAdded || !badge.current) return;
    setHidden(false);
    gsap.fromTo(badge.current, { scale: 1.6 }, { scale: 1, duration: 0.6, ease: "elastic.out(1, 0.4)" });
  }, [lastAdded]);

  useEffect(() => {
    document.documentElement.style.overflow = menuOpen ? "hidden" : "";
  }, [menuOpen]);

  const href = (h: string) => (home ? h : `/${h}`);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[transform,background-color,border-color] duration-500 ${
          hidden && !menuOpen ? "-translate-y-full" : "translate-y-0"
        } ${scrolled || !home ? "border-b border-white/5 bg-coal/80 backdrop-blur-xl" : "border-b border-transparent"}`}
        style={{ transitionTimingFunction: "cubic-bezier(.16,1,.3,1)" }}
      >
        <div className="mx-auto flex h-[var(--header-h)] max-w-[1600px] items-center justify-between gap-6 px-5 md:px-10">
          <Link href="/" aria-label="iFome Premium Burger, início" onClick={() => setMenuOpen(false)}>
            <Wordmark />
          </Link>
          <nav className="hidden items-center gap-8 lg:flex" aria-label="Cardápio">
            {NAV.map((n) => (
              <a key={n.href} href={href(n.href)} className="text-[0.92rem] text-cream/70 transition-colors hover:text-cream">
                {n.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="flex h-11 items-center gap-3 rounded-full border border-white/15 pl-4 pr-1.5 text-sm font-semibold transition-colors hover:border-cream/60"
              aria-label={`Abrir sacola, ${count} ${count === 1 ? "item" : "itens"}`}
            >
              <span className="tnum hidden sm:inline">{count > 0 ? formatBRL(subtotalCents) : "Sacola"}</span>
              <span className="sm:hidden">Sacola</span>
              <span ref={badge} className="tnum grid h-8 min-w-8 place-items-center rounded-full bg-ember px-2 text-[0.8rem] font-bold text-coal">
                {count}
              </span>
            </button>
            <button
              type="button"
              className="grid h-11 w-11 place-items-center rounded-full border border-white/15 lg:hidden"
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
              onClick={() => setMenuOpen((v) => !v)}
            >
              <span className="relative block h-3 w-5">
                <span className={`absolute left-0 h-[2px] w-5 bg-cream transition-transform duration-300 ${menuOpen ? "top-[5px] rotate-45" : "top-0"}`} />
                <span className={`absolute left-0 h-[2px] w-5 bg-cream transition-transform duration-300 ${menuOpen ? "top-[5px] -rotate-45" : "top-[10px]"}`} />
              </span>
            </button>
          </div>
        </div>
      </header>

      <div
        id="mobile-nav"
        className={`fixed inset-0 z-40 bg-coal transition-[opacity,visibility] duration-500 lg:hidden ${menuOpen ? "visible opacity-100" : "invisible opacity-0"}`}
      >
        <nav className="flex h-full flex-col justify-center gap-1 px-6 pt-[var(--header-h)]" aria-label="Cardápio">
          {NAV.map((n, i) => (
            <a
              key={n.href}
              href={href(n.href)}
              onClick={() => setMenuOpen(false)}
              className="display py-1 text-[clamp(2.8rem,13vw,4.5rem)] text-cream transition-[transform,opacity] duration-700"
              style={{
                transitionDelay: menuOpen ? `${80 + i * 50}ms` : "0ms",
                transform: menuOpen ? "none" : "translateY(30px)",
                opacity: menuOpen ? 1 : 0,
                transitionTimingFunction: "cubic-bezier(.16,1,.3,1)",
              }}
            >
              {n.label}
            </a>
          ))}
        </nav>
      </div>
    </>
  );
}
