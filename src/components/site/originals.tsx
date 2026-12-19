"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "./motion";
import { useStore } from "./store";
import { ProductVisual } from "./product-visual";
import { OrderButtons } from "./order-buttons";
import { formatBRL } from "@/lib/money";

/** Lista editorial de produtos (Originals, Acompanhamentos e bebidas). */
export function Originals({
  id = "originals",
  categories = ["originals"],
  title = ["iFome", "Originals"],
  lede = "Os smash e os X-Gourmet do cardápio da casa.",
  tone = "bg-coal",
}: {
  id?: string;
  categories?: string[];
  title?: string[];
  lede?: string;
  tone?: string;
}) {
  const { menu } = useStore();
  const items = menu.products
    .filter((p) => categories.includes(p.categorySlug))
    .sort((a, b) => Number(b.available) - Number(a.available));
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>(".og-row").forEach((row) => {
          gsap.from(row.querySelectorAll(".og-line"), {
            yPercent: 100,
            duration: 1.1,
            ease: "expo.out",
            stagger: 0.05,
            scrollTrigger: { trigger: row, start: "top 88%" },
          });
        });
      });
    },
    { scope: root, dependencies: [items.length] }
  );

  if (items.length === 0) return null;

  return (
    <section ref={root} id={id} className={`relative ${tone} px-5 py-16 md:px-10 md:py-28`} aria-labelledby={`${id}-title`}>
      <div className="mx-auto max-w-[1600px]">
        <div className="mb-10 grid gap-4 md:mb-16 md:grid-cols-[1.2fr_1fr] md:items-end">
          <h2 id={`${id}-title`} className="display text-[clamp(3rem,10vw,9.5rem)] uppercase text-cream">
            {title.map((t, i) => (
              <span key={i} className="block">{t}</span>
            ))}
          </h2>
          <p className="serif max-w-[30ch] text-[clamp(1.2rem,2vw,1.8rem)] leading-[1.2] text-cream/70 md:justify-self-end">{lede}</p>
        </div>

        <ul className="border-t border-white/10">
          {items.map((p) => (
            <li key={p.id} className={`og-row group relative border-b border-white/10 ${p.available ? "" : "opacity-55"}`}>
              <div className="grid grid-cols-[84px_1fr] gap-4 py-5 md:grid-cols-[128px_1fr_auto] md:items-center md:gap-8 md:py-7">
                <ProductVisual product={p} className="aspect-square w-full rounded-2xl [&_.display]:text-[0.8rem] md:[&_.display]:text-base" showTag={false} sizes="128px" />
                <div className="min-w-0 overflow-hidden">
                  <h3 className="og-line display text-[clamp(1.6rem,4.6vw,4.2rem)] uppercase text-cream transition-colors duration-300 group-hover:text-ember">
                    {p.name}
                  </h3>
                  {p.description && (
                    <p className="og-line mt-1.5 max-w-[62ch] text-[0.92rem] leading-relaxed text-cream/60 md:text-[0.98rem]">{p.description}</p>
                  )}
                </div>
                <div className="col-span-2 flex flex-wrap items-center gap-4 md:col-span-1 md:justify-end">
                  {p.priceCents != null && <span className="tnum display-wide text-xl text-cream md:text-2xl">{formatBRL(p.priceCents)}</span>}
                  <OrderButtons product={p} compact />
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
