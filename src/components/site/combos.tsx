"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "./motion";
import { useStore } from "./store";
import { OrderButtons, priceLabel } from "./order-buttons";
import { ProductVisual } from "./product-visual";
import { formatBRL } from "@/lib/money";

export function Combos() {
  const { menu, groups } = useStore();
  const root = useRef<HTMLElement>(null);
  const combos = menu.products.filter((p) => p.categorySlug === "combos");
  const build = combos.find((p) => p.slug === "monte-seu-combo");
  const others = combos.filter((p) => p !== build).sort((a, b) => Number(b.available) - Number(a.available));

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".combo-plus", {
          scale: 0, rotate: -90, duration: 0.9, ease: "back.out(2)", stagger: 0.12,
          scrollTrigger: { trigger: ".combo-build", start: "top 75%" },
        });
        gsap.from(".combo-word", {
          yPercent: 110, duration: 1.1, ease: "expo.out", stagger: 0.1,
          scrollTrigger: { trigger: ".combo-build", start: "top 75%" },
        });
      });
    },
    { scope: root }
  );

  if (combos.length === 0) return null;

  return (
    <section ref={root} id="combos" className="relative bg-cream text-coal" aria-labelledby="combos-title">
      <div className="mx-auto max-w-[1600px] px-5 py-16 md:px-10 md:py-28">
        <h2 id="combos-title" className="display text-[clamp(4rem,12vw,11rem)] uppercase">
          Combos
        </h2>

        {build && (
          <div className="combo-build mt-12 md:mt-16">
            <p className="display flex flex-wrap items-center gap-x-[0.25em] text-[clamp(2.6rem,8.5vw,8.5rem)] uppercase leading-[0.9]">
              {build.comboSlots.map((s, i) => (
                <span key={s.label} className="flex items-center gap-x-[0.25em]">
                  {i > 0 && <span className="combo-plus inline-block text-ember">+</span>}
                  <span className="inline-block overflow-hidden pb-[0.04em]">
                    <span className="combo-word inline-block">{s.label}</span>
                  </span>
                </span>
              ))}
            </p>
            <div className="mt-8 flex flex-col gap-6 border-t border-coal/15 pt-8 md:flex-row md:items-center md:justify-between">
              <div>
                <h3 className="display-wide text-2xl">{build.name}</h3>
                <p className="mt-1 max-w-[46ch] text-coal/70">
                  {build.description || "Escolha cada item. O valor é a soma dos itens escolhidos."}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-5 [&_.btn-ghost]:border-coal/30 [&_.btn-ghost]:text-coal [&_.text-cream\/50]:text-coal/60">
                {priceLabel(build, { groups, menu }) && <span className="tnum display-wide text-xl">{priceLabel(build, { groups, menu })}</span>}
                <OrderButtons product={build} />
              </div>
            </div>
          </div>
        )}

        {others.length > 0 && (
          <ul className="mt-14 grid gap-5 md:mt-20 md:grid-cols-2 xl:grid-cols-4">
            {others.map((p) => {
              const picks = p.groupIds.flatMap((g) => groups.get(g)?.options ?? []);
              const price = priceLabel(p, { groups, menu });
              return (
                <li key={p.id} className={`flex flex-col overflow-hidden rounded-[28px] bg-coal text-cream ${p.available ? "" : "opacity-60"}`}>
                  <ProductVisual product={p} className="aspect-[4/3] w-full" sizes="(max-width: 768px) 92vw, 25vw" />
                  <div className="flex flex-1 flex-col gap-5 p-6">
                    <div>
                      <h3 className="display text-[clamp(1.9rem,3vw,2.6rem)] uppercase leading-[0.92]">{p.name}</h3>
                      {p.description && (
                        <p className="mt-3 text-[0.95rem] leading-relaxed text-cream/70">
                          <span className="text-cream">O que vem: </span>
                          {p.description}
                        </p>
                      )}
                      {picks.length > 0 && (
                        <ul className="mt-3 space-y-1 text-sm text-cream/70">
                          {picks.map((o) => (
                            <li key={o.id} className="flex justify-between gap-3 border-b border-white/10 pb-1">
                              <span>{o.name}</span>
                              <span className="tnum">{formatBRL(o.priceCents ?? 0)}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
                      {price ? <span className="tnum display-wide text-xl">{price}</span> : <span />}
                      <OrderButtons product={p} compact />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
