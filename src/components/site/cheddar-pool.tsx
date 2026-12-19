"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "./motion";
import { useStore } from "./store";
import { OrderButtons } from "./order-buttons";
import { formatBRL } from "@/lib/money";

function Barca() {
  // Barca de madeira vista em 3/4; o nível do cheddar é animado pela rolagem.
  const wave = "M0,18 C60,0 120,36 200,18 C280,0 340,36 400,18 C460,0 520,36 600,18 C680,0 740,36 800,18 C860,0 920,36 1000,18 C1080,0 1140,36 1200,18 C1260,0 1320,36 1400,18 C1480,0 1540,36 1600,18 L1600,400 L0,400Z";
  return (
    <svg viewBox="0 0 800 420" className="h-auto w-full overflow-visible" role="img" aria-label="Ilustração provisória da barca com cheddar">
      <defs>
        <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#A86A3A" />
          <stop offset=".55" stopColor="#7A4722" />
          <stop offset="1" stopColor="#4B2A12" />
        </linearGradient>
        <linearGradient id="woodIn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2E1809" />
          <stop offset="1" stopColor="#4A2A12" />
        </linearGradient>
        <linearGradient id="ched" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFD25A" />
          <stop offset=".4" stopColor="#FFB020" />
          <stop offset="1" stopColor="#E9780A" />
        </linearGradient>
        <clipPath id="well">
          <path d="M104,182 Q400,138 696,182 L656,302 Q400,352 144,302Z" />
        </clipPath>
        <radialGradient id="pshadow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#000" stopOpacity=".7" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="400" cy="372" rx="330" ry="34" fill="url(#pshadow)" />
      {/* casco */}
      <path d="M52,168 Q400,112 748,168 L694,334 Q400,398 106,334Z" fill="url(#wood)" />
      {[0.25, 0.5, 0.75].map((t) => (
        <path key={t} d={`M${70 + t * 30},${170 + t * 160} Q400,${130 + t * 200} ${730 - t * 30},${170 + t * 160}`} stroke="#3B200C" strokeOpacity=".35" strokeWidth="2" fill="none" />
      ))}
      <path d="M52,168 Q400,112 748,168" stroke="#C88A52" strokeWidth="6" fill="none" strokeLinecap="round" />
      {/* poço interno */}
      <path d="M104,182 Q400,138 696,182 L656,302 Q400,352 144,302Z" fill="url(#woodIn)" />
      <g clipPath="url(#well)">
        <g className="cheddar-level">
          <g className="cheddar-wave">
            <path d={wave} transform="translate(-400 150)" fill="url(#ched)" />
            <path d={wave} transform="translate(-300 158) scale(1 .6)" fill="#FFE08A" opacity=".35" />
          </g>
          {[180, 260, 380, 470, 560, 620].map((x, i) => (
            <circle key={x} className="cheddar-bubble" cx={x} cy={196 + (i % 3) * 18} r={4 + (i % 3) * 2} fill="#FFE7A6" opacity=".55" />
          ))}
        </g>
      </g>
      <path d="M104,182 Q400,138 696,182" stroke="#2A1406" strokeWidth="3" fill="none" />
    </svg>
  );
}

export function CheddarPool() {
  const { menu, settings } = useStore();
  const sizes = menu.products.filter((p) => p.categorySlug === "piscina-de-cheddar");
  const product = sizes.find((p) => p.imageUrl) ?? sizes[0];
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        {
          desktop: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
          mobile: "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
          reduce: "(prefers-reduced-motion: reduce)",
        },
        (ctx) => {
          const { desktop, reduce } = ctx.conditions as Record<string, boolean>;
          if (reduce) {
            gsap.set(".cheddar-level", { y: 0 });
            return;
          }
          gsap.to(".cheddar-wave", { x: 400, duration: 6, ease: "none", repeat: -1 });
          gsap.to(".cheddar-bubble", { y: -10, opacity: 0, duration: 2.4, ease: "sine.in", repeat: -1, stagger: { each: 0.4, repeat: -1 } });

          const tl = gsap.timeline({
            scrollTrigger: desktop
              ? { trigger: root.current, start: "top 75%", end: "center 45%", scrub: 0.8 }
              : { trigger: root.current, start: "top 70%", end: "center 40%", scrub: 0.8 },
          });
          tl.fromTo(".cheddar-level", { y: 190 }, { y: 0, ease: "power1.inOut", duration: 1 }, 0)
            .from(".pool-word", { yPercent: 115, stagger: 0.08, ease: "expo.out", duration: 0.6 }, 0)
            .from(".pool-serif", { opacity: 0, y: 30, duration: 0.4 }, 0.35)
            .from(".pool-barca", { scale: 0.8, rotate: -4, ease: "power2.out", duration: 1 }, 0)
            .from(".pool-cta", { opacity: 0, y: 20, duration: 0.3 }, 0.7);
        }
      );
    },
    { scope: root }
  );

  if (!product) return null;

  return (
    <section ref={root} id="piscina" className="grain relative isolate flex items-center lg:min-h-[100svh] overflow-hidden bg-[#140A04]" aria-labelledby="pool-title">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_70%,rgba(255,140,30,.35),transparent_60%)]" aria-hidden="true" />
      <div className="mx-auto grid w-full max-w-[1600px] gap-10 px-5 py-16 md:px-10 lg:grid-cols-[1fr_1.15fr] lg:items-center lg:py-20">
        <div className="relative z-10">
          <h2 id="pool-title" className="display text-[clamp(3.8rem,10.5vw,10rem)] uppercase text-[#FFC23A]">
            <span className="block overflow-hidden"><span className="pool-word block">Piscina</span></span>
            <span className="block overflow-hidden"><span className="pool-word block">de cheddar</span></span>
          </h2>
          <p className="pool-serif serif mt-4 text-[clamp(2rem,4vw,3.6rem)] italic leading-none text-cream">na barca.</p>
          <ul className="pool-cta mt-8 divide-y divide-white/10 border-y border-white/10">
            {sizes.map((p) => (
              <li key={p.id} className="grid gap-3 py-5 sm:grid-cols-[1fr_auto] sm:items-start sm:gap-6">
                <div className="min-w-0">
                  <div className="flex items-baseline justify-between gap-4 sm:block">
                    <h3 className="display-wide text-2xl text-cream">{p.name}</h3>
                    {p.priceCents != null && <span className="tnum display-wide text-xl text-[#FFC23A] sm:hidden">{formatBRL(p.priceCents)}</span>}
                  </div>
                  {p.description && <p className="mt-1.5 max-w-[52ch] text-[0.93rem] leading-relaxed text-cream/70">{p.description}</p>}
                </div>
                <div className="flex flex-wrap items-center gap-4 sm:flex-col sm:items-end">
                  {p.priceCents != null && <span className="tnum display-wide hidden text-2xl text-[#FFC23A] sm:block">{formatBRL(p.priceCents)}</span>}
                  <OrderButtons product={p} compact />
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="pool-barca relative">
          {settings.specialImage || product.imageUrl ? (
            <img
              src={settings.specialImage || product.imageUrl!}
              alt={product.name}
              className="aspect-[4/3] w-full rounded-[32px] object-cover"
              loading="lazy"
            />
          ) : (
            <>
              <Barca />
              <span className="absolute bottom-0 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/50 px-3 py-1 text-[11px] text-cream/70">
                Ilustração. Foto oficial pendente.
              </span>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
