"use client";

import { useRef } from "react";
import { BurgerStack, labelsFor, layersFromIngredients } from "./burger-art";
import { gsap, SplitText, useGSAP } from "./motion";
import { useStore } from "./store";
import { formatBRL } from "@/lib/money";

export function Hero() {
  const { menu, settings, openProduct } = useStore();
  const root = useRef<HTMLElement>(null);
  const hero = menu.products.find((p) => p.slug === "flamor") ?? menu.products.find((p) => p.featured && p.kind === "item");
  const layers = hero ? layersFromIngredients(hero.ingredients, hero.name) : layersFromIngredients(["Brioche", "Burger artesanal 150 g", "Cheddar"]);
  const labels = hero ? labelsFor(layers, hero.ingredients) : [];
  const photo = settings.heroImage;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const q = gsap.utils.selector(root);

      mm.add(
        {
          reduce: "(prefers-reduced-motion: reduce)",
          desktop: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
          mobile: "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
        },
        (ctx) => {
          const { reduce, desktop } = ctx.conditions as { reduce: boolean; desktop: boolean; mobile: boolean };
          if (reduce) {
            gsap.set(q(".hero-reveal, .burger-layer"), { clearProps: "all", opacity: 1 });
            return;
          }

          const split = new SplitText(q(".hero-title-line"), { type: "chars", mask: "chars" });
          const layersEls = q(".hero-burger .burger-layer");

          // Abertura: o burger se monta de baixo para cima, a tipografia sobe por máscara.
          const intro = gsap.timeline({ defaults: { ease: "expo.out" }, delay: 0.15 });
          intro
            .from(q(".hero-glow"), { opacity: 0, scale: 0.6, duration: 2.2, ease: "power2.out" }, 0)
            .from(split.chars, { yPercent: 105, duration: 1.3, stagger: 0.028 }, 0.1)
            .from(
              [...layersEls].reverse(),
              { y: () => -window.innerHeight * 0.9, opacity: 0, rotate: () => gsap.utils.random(-8, 8), duration: 1.1, stagger: 0.075, ease: "back.out(1.15)" },
              0.25
            )
            .from(q(".hero-reveal"), { y: 24, opacity: 0, duration: 1, stagger: 0.08 }, 0.9);

          // Respiração leve do burger enquanto ninguém rola
          gsap.to(q(".hero-float"), { y: -12, duration: 3.2, ease: "sine.inOut", yoyo: true, repeat: -1 });

          const n = layersEls.length;
          const mid = (n - 1) / 2;
          if (desktop) {
            // Rolagem: a seção fica fixa e o burger se abre camada por camada, com rótulos do cardápio.
            const tl = gsap.timeline({
              scrollTrigger: { trigger: root.current, start: "top top", end: "+=130%", scrub: 0.8, pin: true, anticipatePin: 1 },
            });
            tl.to(q(".hero-title"), { yPercent: -18, opacity: 0.12, ease: "none", duration: 1 }, 0)
              .to(q(".hero-burger-wrap"), { xPercent: -18, yPercent: 12, scale: 0.78, rotate: -4, ease: "power2.inOut", duration: 1 }, 0)
              .to(layersEls, { y: (i) => (i - mid) * 26, ease: "power2.inOut", duration: 1 }, 0)
              .to(q(".hero-burger .layer-label"), { opacity: 1, stagger: 0.04, duration: 0.3 }, 0.45)
              .to(q(".hero-reveal"), { opacity: 0, y: -20, duration: 0.4 }, 0)
              .from(q(".hero-caption"), { opacity: 0, y: 30, duration: 0.5 }, 0.5);
          } else {
            gsap.to(layersEls, {
              y: (i) => (i - mid) * 12,
              ease: "none",
              scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
            });
          }
          return () => split.revert();
        }
      );
    },
    { scope: root }
  );

  return (
    <section ref={root} className="grain relative isolate h-[100svh] min-h-[640px] overflow-hidden bg-coal" aria-label="Apresentação">
      <div className="hero-glow pointer-events-none absolute right-[-10%] top-[18%] -z-10 h-[90vmin] w-[90vmin] rounded-full bg-[radial-gradient(closest-side,rgba(255,107,36,.38),rgba(255,107,36,.08)_55%,transparent)] lg:right-[6%]" />

      {/* Título por trás do burger: profundidade */}
      <h1 className="hero-title display absolute inset-x-0 bottom-[22%] z-0 px-5 text-[clamp(4.2rem,17vw,15.5rem)] uppercase text-cream md:bottom-[14%] md:px-10">
        <span className="hero-title-line block">Seu próximo</span>
        <span className="hero-title-line block text-ember">favorito.</span>
      </h1>

      <div className="hero-burger-wrap absolute left-1/2 top-[19%] z-10 w-[min(72vw,400px)] -translate-x-1/2 md:top-[13%] md:w-[min(60vw,460px)] lg:left-auto lg:right-[9%] lg:top-[14%] lg:w-[min(36vw,560px)] lg:translate-x-0">
        <div className="hero-float">
          {photo ? (
            <img src={photo} alt={hero?.name ?? "Burger iFome"} className="w-full rounded-[28px] object-cover" />
          ) : (
            <BurgerStack layers={layers} annotate={labels} className="hero-burger" label={hero ? `Ilustração do ${hero.name}` : "Ilustração de burger"} />
          )}
        </div>
      </div>

      <p className="hero-reveal absolute left-5 top-[calc(var(--header-h)+1.25rem)] max-w-[22ch] text-[0.95rem] leading-snug text-cream/70 md:left-10">
        Hamburgueria artesanal em {settings.city}.
      </p>

      <div className="absolute inset-x-0 bottom-0 z-20 flex flex-wrap items-end justify-between gap-4 px-5 pb-6 md:px-10 md:pb-8">
        <div className="hero-reveal flex flex-wrap gap-3">
          <a href="#new-burgers" className="btn btn-primary">
            Pedir agora
          </a>
          <a href="#monte" className="btn btn-ghost">
            Monte o seu
          </a>
        </div>
        {hero && (
          <button type="button" onClick={() => openProduct(hero.id)} className="hero-reveal group text-right text-sm text-cream/60 hover:text-cream">
            <span className="serif block text-xl italic text-cream">{hero.name}</span>
            {hero.priceCents != null && <span className="tnum">{formatBRL(hero.priceCents)}</span>}
            {!photo && <span className="mt-1 block text-[11px] text-cream/40">Ilustração provisória</span>}
          </button>
        )}
      </div>

      <p className="hero-caption serif pointer-events-none absolute bottom-[12%] left-10 z-20 hidden max-w-[13ch] text-[clamp(2.2rem,3.6vw,3.8rem)] italic leading-[1.02] text-cream lg:block">
        Camada por camada, do brioche à ifomenese.
      </p>
    </section>
  );
}
