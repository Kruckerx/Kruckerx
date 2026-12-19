"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "./motion";
import { useStore } from "./store";
import { ProductVisual } from "./product-visual";
import { OrderButtons } from "./order-buttons";
import { formatBRL } from "@/lib/money";

export function NewBurgers() {
  const { menu } = useStore();
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const items = menu.products.filter((p) => p.categorySlug === "new-burgers");

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const el = track.current!;
        const distance = () => el.scrollWidth - window.innerWidth;
        // Trilho horizontal fixo: cada burger ocupa a tela inteira
        const horizontal = gsap.to(el, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${distance()}`,
            scrub: 0.6,
            pin: true,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        });
        gsap.utils.toArray<HTMLElement>(".nb-panel").forEach((panel) => {
          const art = panel.querySelector(".nb-art");
          const name = panel.querySelector(".nb-ghost");
          if (art)
            gsap.fromTo(art, { xPercent: 18, rotate: 6, scale: 0.86 }, {
              xPercent: -8, rotate: -3, scale: 1, ease: "none",
              scrollTrigger: { trigger: panel, containerAnimation: horizontal, start: "left right", end: "right left", scrub: true },
            });
          if (name)
            gsap.fromTo(name, { xPercent: 20 }, {
              xPercent: -30, ease: "none",
              scrollTrigger: { trigger: panel, containerAnimation: horizontal, start: "left right", end: "right left", scrub: true },
            });
        });
        gsap.to(".nb-progress-bar", {
          scaleX: 1, ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: () => `+=${distance()}`, scrub: true },
        });
      });
      mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>(".nb-art").forEach((art) => {
          gsap.fromTo(art, { scale: 0.82, rotate: 5 }, {
            scale: 1, rotate: 0, ease: "none",
            scrollTrigger: { trigger: art, start: "top bottom", end: "center 55%", scrub: true },
          });
        });
      });
    },
    { scope: root, dependencies: [items.length] }
  );

  if (items.length === 0) return null;

  return (
    <section ref={root} id="new-burgers" className="relative overflow-hidden bg-graphite lg:h-[100svh]" aria-labelledby="nb-title">
      <div ref={track} className="flex flex-col lg:h-full lg:w-max lg:flex-row">
        {/* Abertura do trilho */}
        <div className="flex shrink-0 flex-col justify-end px-5 pb-10 pt-24 md:px-10 lg:h-full lg:w-[46vw] lg:pb-20">
          <h2 id="nb-title" className="display text-[clamp(4rem,12vw,11rem)] uppercase text-cream">
            New
            <br />
            Burgers
          </h2>
          <p className="serif mt-6 max-w-[26ch] text-[clamp(1.4rem,2.2vw,2rem)] leading-[1.15] text-cream/75">
            {items.length === 5 ? "Cinco lançamentos" : `${items.length} lançamentos`}, todos com burger artesanal de 150 g.
          </p>
        </div>

        {items.map((p) => (
          <article
            key={p.id}
            className="nb-panel relative flex shrink-0 flex-col gap-6 overflow-hidden border-t border-white/5 px-5 py-14 md:px-10 lg:h-full lg:w-[100vw] lg:flex-row lg:items-center lg:gap-0 lg:border-l lg:border-t-0 lg:py-0"
            aria-labelledby={`nb-${p.slug}`}
          >
            <span
              className="nb-ghost display pointer-events-none absolute -bottom-[0.12em] left-0 whitespace-nowrap text-[clamp(8rem,26vw,30rem)] uppercase text-white/[0.035]"
              aria-hidden="true"
            >
              {p.name}
            </span>

            <div className="relative z-10 order-2 lg:order-1 lg:w-[42%] lg:pl-[4vw]">
              <h3 id={`nb-${p.slug}`} className="display text-[clamp(3.2rem,8vw,8rem)] uppercase text-cream">
                {p.name}
              </h3>
              <p className="serif mt-5 max-w-[34ch] text-[clamp(1.15rem,1.6vw,1.5rem)] leading-[1.3] text-cream/80">{p.description}</p>
              <div className="mt-8 flex flex-wrap items-center gap-6">
                {p.priceCents != null && (
                  <span className="tnum display-wide text-[1.9rem] text-ember">{formatBRL(p.priceCents)}</span>
                )}
                <OrderButtons product={p} />
              </div>
            </div>

            <div className="nb-art relative z-10 order-1 mx-auto aspect-square w-[min(88vw,520px)] lg:order-2 lg:w-[min(46vw,72vh)]">
              <div className="absolute inset-[8%] rounded-full bg-[radial-gradient(closest-side,rgba(255,107,36,.22),transparent)]" aria-hidden="true" />
              <ProductVisual product={p} className="h-full w-full overflow-hidden rounded-[32px]" />
            </div>
          </article>
        ))}
      </div>

      <div className="pointer-events-none absolute inset-x-10 bottom-6 hidden h-px bg-white/10 lg:block" aria-hidden="true">
        <div className="nb-progress-bar h-full origin-left scale-x-0 bg-ember" />
      </div>
    </section>
  );
}
