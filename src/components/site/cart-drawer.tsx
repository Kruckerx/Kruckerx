"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { useStore } from "./store";
import { formatBRL } from "@/lib/money";
import { BurgerStack, layersFromIngredients } from "./burger-art";
import { gsap } from "./motion";

export function CartDrawer() {
  const { drawerOpen, setDrawerOpen, priced, subtotalCents, setQty, remove, products, settings, count } = useStore();
  const panel = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (!drawerOpen) return;
    document.documentElement.style.overflow = "hidden";
    window.__lenis?.stop();
    if (panel.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.fromTo(panel.current, { xPercent: 100 }, { xPercent: 0, duration: 0.7, ease: "expo.out" });
      gsap.from(panel.current.querySelectorAll(".cart-row"), { x: 40, opacity: 0, stagger: 0.05, duration: 0.6, ease: "expo.out", delay: 0.1 });
    }
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrawerOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.__lenis?.start();
      window.removeEventListener("keydown", onKey);
    };
  }, [drawerOpen, setDrawerOpen]);

  useEffect(() => setDrawerOpen(false), [pathname, setDrawerOpen]);

  if (!drawerOpen) return null;
  const belowMin = settings.minOrderCents > 0 && subtotalCents < settings.minOrderCents;
  const hasInvalid = priced.some((p) => !p.result.ok);

  return (
    <div className="fixed inset-0 z-[60] flex justify-end" role="dialog" aria-modal="true" aria-labelledby="cart-title">
      <button type="button" className="absolute inset-0 bg-black/70 backdrop-blur-sm" aria-label="Fechar sacola" onClick={() => setDrawerOpen(false)} />
      <div ref={panel} tabIndex={-1} data-lenis-prevent className="relative flex h-full w-full flex-col bg-graphite outline-none sm:w-[min(500px,100vw)]">
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <h2 id="cart-title" className="display text-4xl uppercase text-cream">
            Sacola
          </h2>
          <button type="button" onClick={() => setDrawerOpen(false)} className="grid h-11 w-11 place-items-center rounded-full border border-white/15 text-xl" aria-label="Fechar sacola">
            ×
          </button>
        </div>

        {count === 0 ? (
          <div className="flex flex-1 flex-col items-start justify-center gap-5 px-6">
            <p className="display-wide text-3xl text-cream">Sua sacola está vazia.</p>
            <p className="text-cream/60">Escolha um burger no cardápio para começar o pedido.</p>
            <Link href="/#new-burgers" className="btn btn-primary" onClick={() => setDrawerOpen(false)}>
              Ver cardápio
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 overflow-y-auto overscroll-contain px-6">
              {priced.map(({ line, result }) => {
                const p = products.get(line.productId);
                if (!p) return null;
                const isBurger = ["new-burgers", "originals", "monte-o-seu"].includes(p.categorySlug);
                return (
                  <li key={line.key} className="cart-row flex gap-4 border-b border-white/5 py-5">
                    <div className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-2xl bg-coal">
                      {p.imageUrl ? (
                        <img src={p.imageUrl.replace(/\.webp$/, "-640.webp")} alt="" className="h-full w-full object-cover" />
                      ) : isBurger ? (
                        <BurgerStack layers={layersFromIngredients(p.ingredients, p.name)} className="w-[72%]" shadow={false} label="" />
                      ) : (
                        <span className="display text-2xl text-ember" aria-hidden="true">{p.name[0]}</span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-semibold leading-tight text-cream">{p.name}</h3>
                        <span className="tnum shrink-0 text-cream">{result.ok ? formatBRL(result.line.totalCents) : ""}</span>
                      </div>
                      {result.ok ? (
                        <>
                          {result.line.details.length > 0 && <p className="mt-1 text-sm leading-snug text-cream/55">{result.line.details.join(", ")}</p>}
                          {result.line.note && <p className="mt-1 text-sm italic text-cream/55">“{result.line.note}”</p>}
                        </>
                      ) : (
                        <p className="mt-1 text-sm text-ember">{result.error} Remova o item para continuar.</p>
                      )}
                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center rounded-full border border-white/15">
                          <button type="button" className="grid h-10 w-10 place-items-center" aria-label={`Diminuir ${p.name}`} onClick={() => setQty(line.key, line.qty - 1)}>−</button>
                          <span className="tnum w-6 text-center text-sm">{line.qty}</span>
                          <button type="button" className="grid h-10 w-10 place-items-center" aria-label={`Aumentar ${p.name}`} onClick={() => setQty(line.key, line.qty + 1)}>+</button>
                        </div>
                        <button type="button" className="text-sm text-cream/50 underline-offset-4 hover:text-cream hover:underline" onClick={() => remove(line.key)}>
                          Remover
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="border-t border-white/10 px-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-5">
              <div className="flex items-baseline justify-between">
                <span className="text-cream/70">Subtotal</span>
                <span className="tnum display-wide text-3xl text-cream">{formatBRL(subtotalCents)}</span>
              </div>
              <p className="mt-1 text-sm text-cream/50">A taxa de entrega é calculada na próxima etapa, pelo bairro.</p>
              {belowMin && (
                <p className="mt-3 text-sm text-ember">
                  Pedido mínimo de {formatBRL(settings.minOrderCents)}. Faltam {formatBRL(settings.minOrderCents - subtotalCents)}.
                </p>
              )}
              <Link
                href="/pedido"
                aria-disabled={belowMin || hasInvalid}
                onClick={(e) => {
                  if (belowMin || hasInvalid) e.preventDefault();
                  else setDrawerOpen(false);
                }}
                className={`btn btn-primary mt-5 w-full ${belowMin || hasInvalid ? "pointer-events-none opacity-45" : ""}`}
              >
                Continuar para entrega
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export function MobileCartBar() {
  const { count, subtotalCents, setDrawerOpen, drawerOpen } = useStore();
  const pathname = usePathname();
  if (count === 0 || drawerOpen || pathname.startsWith("/pedido")) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 p-3 pb-[max(.75rem,env(safe-area-inset-bottom))] md:hidden">
      <button type="button" onClick={() => setDrawerOpen(true)} className="btn btn-primary w-full justify-between px-6 shadow-[0_20px_40px_-10px_rgba(0,0,0,.8)]">
        <span>Ver sacola ({count})</span>
        <span className="tnum">{formatBRL(subtotalCents)}</span>
      </button>
    </div>
  );
}
