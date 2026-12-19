"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP } from "./motion";
import { useStore } from "./store";
import { ProductVisual } from "./product-visual";
import { OrderButtons } from "./order-buttons";
import { formatBRL } from "@/lib/money";

export function Originals() {
  const { menu } = useStore();
  const items = menu.products.filter((p) => p.categorySlug === "originals");
  const root = useRef<HTMLElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const mover = useRef<{ x: (v: number) => void; y: (v: number) => void } | null>(null);

  useGSAP(
    () => {
      if (preview.current) {
        mover.current = {
          x: gsap.quickTo(preview.current, "x", { duration: 0.6, ease: "power3" }),
          y: gsap.quickTo(preview.current, "y", { duration: 0.6, ease: "power3" }),
        };
      }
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
  const activeProduct = items.find((p) => p.id === active);

  return (
    <section
      ref={root}
      id="originals"
      className="relative bg-coal px-5 py-24 md:px-10 md:py-36"
      aria-labelledby="og-title"
      onMouseMove={(e) => {
        const r = root.current!.getBoundingClientRect();
        mover.current?.x(e.clientX - r.left);
        mover.current?.y(e.clientY - r.top);
      }}
      onMouseLeave={() => setActive(null)}
    >
      <div className="mx-auto max-w-[1600px]">
        <div className="mb-14 grid gap-6 md:mb-20 md:grid-cols-[1.2fr_1fr] md:items-end">
          <h2 id="og-title" className="display text-[clamp(3.6rem,10vw,9.5rem)] uppercase text-cream">
            iFome
            <br />
            Originals
          </h2>
          <p className="serif max-w-[30ch] text-[clamp(1.3rem,2vw,1.8rem)] leading-[1.2] text-cream/70 md:justify-self-end">
            Os smash e os X-Gourmet do cardápio da casa.
          </p>
        </div>

        <ul className="border-t border-white/10">
          {items.map((p) => (
            <li
              key={p.id}
              className="og-row group relative border-b border-white/10"
              onMouseEnter={() => setActive(p.id)}
            >
              <div className="grid gap-4 py-6 md:grid-cols-[1fr_auto] md:items-center md:gap-10 md:py-8">
                <div className="overflow-hidden">
                  <h3 className="og-line display text-[clamp(2.2rem,5.6vw,5.2rem)] uppercase text-cream transition-colors duration-300 group-hover:text-ember">
                    {p.name}
                  </h3>
                  {p.description && (
                    <p className="og-line mt-2 max-w-[60ch] text-[0.98rem] leading-relaxed text-cream/60">{p.description}</p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-5 md:justify-end">
                  {p.priceCents != null && <span className="tnum display-wide text-2xl text-cream">{formatBRL(p.priceCents)}</span>}
                  <OrderButtons product={p} compact />
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Prévia que acompanha o cursor (apenas desktop) */}
      <div
        ref={preview}
        className={`pointer-events-none absolute left-0 top-0 z-20 hidden h-[300px] w-[260px] -translate-x-1/2 -translate-y-1/2 transition-[opacity,scale] duration-300 lg:block ${
          activeProduct ? "scale-100 opacity-100" : "scale-75 opacity-0"
        }`}
        style={{ marginLeft: 0 }}
        aria-hidden="true"
      >
        {activeProduct && (
          <ProductVisual product={activeProduct} className="h-full w-full rounded-[24px] bg-graphite" showTag={false} />
        )}
      </div>
    </section>
  );
}
