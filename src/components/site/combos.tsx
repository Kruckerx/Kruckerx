"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "./motion";
import { useStore } from "./store";
import { OrderButtons } from "./order-buttons";
import { formatBRL } from "@/lib/money";

export function Combos() {
  const { menu } = useStore();
  const root = useRef<HTMLElement>(null);
  const combos = menu.products.filter((p) => p.categorySlug === "combos");
  const build = combos.find((p) => p.slug === "monte-seu-combo");
  const others = combos.filter((p) => p !== build);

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
      <div className="mx-auto max-w-[1600px] px-5 py-24 md:px-10 md:py-36">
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
              <div className="[&_.btn-ghost]:border-coal/30 [&_.btn-ghost]:text-coal [&_.text-cream\/50]:text-coal/60">
                <OrderButtons product={build} />
              </div>
            </div>
          </div>
        )}

        {others.length > 0 && (
          <ul className="mt-20 grid gap-px overflow-hidden rounded-[28px] bg-coal/15 md:mt-28 md:grid-cols-3">
            {others.map((p) => (
              <li key={p.id} className="flex min-h-[280px] flex-col justify-between gap-10 bg-cream p-7 md:p-9">
                <div>
                  <h3 className="display text-[clamp(2.4rem,4vw,3.6rem)] uppercase leading-[0.9]">{p.name}</h3>
                  {p.description && <p className="mt-4 max-w-[34ch] text-coal/75">{p.description}</p>}
                  {p.comboSlots.length > 0 && (
                    <p className="mt-4 text-coal/75">{p.comboSlots.map((s) => s.label).join(" + ")}</p>
                  )}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-4 [&_.btn-ghost]:border-coal/30 [&_.btn-ghost]:text-coal [&_.text-cream\/50]:text-coal/60">
                  {p.priceCents != null ? (
                    <span className="tnum display-wide text-2xl">{formatBRL(p.priceCents)}</span>
                  ) : (
                    <span />
                  )}
                  <OrderButtons product={p} compact />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
