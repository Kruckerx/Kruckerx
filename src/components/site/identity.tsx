"use client";

import { useRef } from "react";
import { gsap, SplitText, useGSAP } from "./motion";
import { useStore } from "./store";

const SAUCES = ["ifomenese Original", "ifomenese Smoke", "ifomenese de alho com ervas", "ifomenese caseira"];

export function Identity() {
  const { settings } = useStore();
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const split = new SplitText(".identity-statement", { type: "words" });
        gsap.fromTo(
          split.words,
          { opacity: 0.14 },
          {
            opacity: 1,
            stagger: 0.08,
            ease: "none",
            scrollTrigger: { trigger: ".identity-statement", start: "top 78%", end: "bottom 45%", scrub: true },
          }
        );
        // a faixa de molhos anda mais rápido que a página: sensação de profundidade
        gsap.fromTo(
          ".identity-band",
          { xPercent: 0 },
          { xPercent: -22, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } }
        );
        return () => split.revert();
      });
    },
    { scope: root }
  );

  return (
    <section ref={root} id="marca" className="relative overflow-hidden bg-coal pb-16 pt-20 md:pb-32 md:pt-40" aria-labelledby="marca-titulo">
      <h2 id="marca-titulo" className="sr-only">
        A iFome
      </h2>
      <div className="mx-auto max-w-[1600px] px-5 md:px-10">
        <p className="identity-statement display-wide max-w-[22ch] text-[clamp(2rem,5.2vw,5.4rem)] font-semibold leading-[1.02] text-cream">
          Hamburgueria artesanal em {settings.city.replace(/,.*$/, "")}. Burger de 150 g em todos os New Burgers e a ifomenese em quatro versões.
        </p>
      </div>

      <div className="mt-12 md:mt-24" aria-label="Versões de ifomenese">
        <div className="identity-band flex w-max gap-10 whitespace-nowrap">
          {[...SAUCES, ...SAUCES].map((s, i) => (
            <span key={i} className="display flex items-center gap-10 text-[clamp(3.5rem,11vw,10rem)] uppercase">
              <span className={i % 2 ? "text-cream/25" : "text-cream"}>{s}</span>
              <span className="inline-block h-[0.32em] w-[0.32em] rounded-full bg-ember" aria-hidden="true" />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
