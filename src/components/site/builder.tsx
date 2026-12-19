"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { BurgerStack, layersFromIngredients, type LayerKey } from "./burger-art";
import { gsap, useGSAP } from "./motion";
import { useStore } from "./store";
import { OptionGroupPicker, selectionToOptions, type Selection } from "./option-picker";
import { priceLine } from "@/lib/pricing";
import { ProductVisual } from "./product-visual";
import type { Product } from "@/lib/repo";
import { formatBRL } from "@/lib/money";

/** Converte as escolhas do montador em camadas da ilustração. */
function builderLayers(chosen: { name: string; qty: number }[]): LayerKey[] {
  const lower = (s: string) => s.toLowerCase();
  const meats = chosen.filter((c) => /burger|carne|smash/.test(lower(c.name)));
  const cheeses = chosen.filter((c) => /cheddar|queijo|mussarela|parmes/.test(lower(c.name)));
  const rest = chosen.filter((c) => !meats.includes(c) && !cheeses.includes(c)).map((c) => c.name);
  const top = layersFromIngredients(rest).filter((l) => !["bunTop", "bunBottom", "patty", "smash", "cheese", "melt"].includes(l));
  const pattyCount = meats.reduce((s, m) => s + m.qty, 0);
  const cheeseCount = cheeses.reduce((s, c) => s + c.qty, 0);
  const stack: LayerKey[] = ["bunTop", ...top.filter((l) => l !== "egg" && l !== "bacon")];
  if (top.includes("egg")) stack.push("egg");
  if (top.includes("bacon")) stack.push("bacon");
  for (let i = 0; i < Math.max(pattyCount, cheeseCount); i++) {
    if (i < cheeseCount) stack.push("cheese");
    if (i < pattyCount) stack.push(meats.some((m) => /smash/.test(lower(m.name))) ? "smash" : "patty");
  }
  stack.push("bunBottom");
  return stack;
}

function AnimatedPrice({ cents }: { cents: number }) {
  const el = useRef<HTMLSpanElement>(null);
  const val = useRef({ v: cents });
  useEffect(() => {
    const tween = gsap.to(val.current, {
      v: cents,
      duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 0.6,
      ease: "power3.out",
      onUpdate: () => {
        if (el.current) el.current.textContent = formatBRL(Math.round(val.current.v));
      },
    });
    return () => {
      tween.kill();
    };
  }, [cents]);
  return (
    <span ref={el} className="tnum" aria-live="polite">
      {formatBRL(cents)}
    </span>
  );
}

export function Builder() {
  const { menu } = useStore();
  const builds = menu.products.filter((p) => p.kind === "build");
  const [active, setActive] = useState(0);
  const product = builds[active] ?? builds[0];
  if (!product) return null;
  return (
    <BuilderPanel
      key={product.id}
      product={product}
      tabs={
        builds.length > 1 ? (
          <div className="mt-8 inline-flex rounded-full border border-white/15 p-1" role="tablist" aria-label="O que montar">
            {builds.map((b, i) => (
              <button
                key={b.id}
                type="button"
                role="tab"
                aria-selected={i === active}
                onClick={() => setActive(i)}
                className={`h-11 rounded-full px-5 text-sm transition-colors ${i === active ? "bg-cream text-coal" : "text-cream/75 hover:text-cream"}`}
              >
                {b.name}
              </button>
            ))}
          </div>
        ) : null
      }
    />
  );
}

const NON_VISUAL = /sach|guardanap|bebida|palito/i;

function BuilderPanel({ product, tabs }: { product: Product; tabs: React.ReactNode }) {
  const { products, groups, add, setDrawerOpen, canOrder, settings } = useStore();
  const isBurger = product.slug.includes("burger");
  const productGroups = useMemo(
    () => (product ? product.groupIds.map((id) => groups.get(id)).filter((g) => g && g.options.length > 0) : []),
    [product, groups]
  ) as NonNullable<ReturnType<typeof groups.get>>[];
  const [sel, setSel] = useState<Selection>({});
  const [step, setStep] = useState(0);
  const [qty, setQty] = useState(1);
  const stackRef = useRef<HTMLDivElement>(null);
  const prevLayers = useRef<string[]>([]);
  const root = useRef<HTMLElement>(null);

  // pré-seleciona o primeiro item dos grupos obrigatórios de escolha única
  useEffect(() => {
    setSel((s) => {
      const next = { ...s };
      for (const g of productGroups) {
        if (g.minSelect > 0 && !g.options.some((o) => next[o.id])) next[g.options[0].id] = g.minSelect;
      }
      return next;
    });
  }, [productGroups]);

  const chosenAll = productGroups.flatMap((g) => g.options.filter((o) => sel[o.id]).map((o) => ({ name: o.name, qty: sel[o.id], group: g.name, cents: o.priceCents ?? 0 })));
  const chosen = chosenAll.filter((c) => !NON_VISUAL.test(c.group));
  const layers = builderLayers(chosen);
  const line = product ? { productId: product.id, qty, options: selectionToOptions(sel), removed: [], comboPicks: [], note: "" } : null;
  const result = line ? priceLine(line, products, groups) : null;
  const orderable = product ? canOrder(product) : false;

  // Camada nova cai no lugar
  useEffect(() => {
    const els = stackRef.current?.querySelectorAll<HTMLElement>(".burger-layer");
    if (!els) return;
    const keys = layers.map((l, i) => `${l}-${layers.slice(0, i).filter((x) => x === l).length}`);
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      keys.forEach((k, i) => {
        if (prevLayers.current.length && !prevLayers.current.includes(k)) {
          gsap.fromTo(els[i], { y: -140, opacity: 0, rotate: gsap.utils.random(-6, 6) }, { y: 0, opacity: 1, rotate: 0, duration: 0.7, ease: "back.out(1.6)" });
        }
      });
    }
    prevLayers.current = keys;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layers.join(",")]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".builder-title-line", {
          yPercent: 110, duration: 1.2, ease: "expo.out", stagger: 0.08,
          scrollTrigger: { trigger: root.current, start: "top 70%" },
        });
      });
    },
    { scope: root }
  );

  const currentGroup = productGroups[step];
  const subtotal = result && result.ok ? result.line.totalCents : 0;

  return (
    <section ref={root} id="monte" className="relative overflow-x-clip bg-graphite px-5 py-16 md:px-10 md:py-28" aria-labelledby="builder-title">
      <div className="mx-auto grid max-w-[1600px] gap-12 lg:grid-cols-[1fr_1fr] lg:gap-20">
        <div className="min-w-0 lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:self-start">
          <h2 id="builder-title" className="display text-[clamp(3.6rem,10vw,9rem)] uppercase text-cream">
            <span className="block overflow-hidden"><span className="builder-title-line block">Monte</span></span>
            <span className="block overflow-hidden"><span className="builder-title-line block text-ember">o seu.</span></span>
          </h2>
          {tabs}
          <p className="mt-5 max-w-[44ch] text-cream/65">
            {product.description} Base {formatBRL(product.priceCents ?? 0)}, mais os itens escolhidos.
          </p>
          {isBurger ? (
            <>
              <div ref={stackRef} className="relative mx-auto mt-8 w-[min(72vw,380px)] pb-4">
                <BurgerStack layers={layers} label="Prévia do seu burger" />
              </div>
              <p className="text-center text-[11px] text-cream/40">Prévia ilustrativa, não é foto do produto</p>
            </>
          ) : (
            <ProductVisual product={product} className="mt-8 aspect-[16/10] w-full rounded-[28px]" />
          )}
          {chosenAll.length > 0 && (
            <ul className="mt-6 space-y-1.5 text-sm text-cream/70" aria-label="Itens escolhidos">
              {chosenAll.map((c) => (
                <li key={c.group + c.name} className="flex justify-between gap-4 border-b border-white/10 pb-1.5">
                  <span>{c.qty > 1 ? `${c.qty}× ` : ""}{c.name}</span>
                  <span className="tnum">{c.cents ? `+ ${formatBRL(c.cents * c.qty)}` : "incluso"}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="min-w-0">
          {productGroups.length === 0 ? (
            <div className="rounded-[28px] border border-white/10 p-8">
              <p className="display-wide text-2xl text-cream">As opções deste item ainda não foram publicadas.</p>
              <p className="mt-3 text-cream/60">Enquanto isso, você pode tirar ingredientes de qualquer New Burger em Personalizar.</p>
              <a href="#new-burgers" className="btn btn-ghost mt-6">
                Ver New Burgers
              </a>
            </div>
          ) : (
            <>
              <ol className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-2 md:mx-0 md:px-0" aria-label="Etapas">
                {productGroups.map((g, i) => (
                  <li key={g.id}>
                    <button
                      type="button"
                      onClick={() => setStep(i)}
                      aria-current={i === step ? "step" : undefined}
                      className={`flex h-11 items-center gap-2 whitespace-nowrap rounded-full border px-4 text-sm transition-colors ${
                        i === step ? "border-ember bg-ember text-coal" : "border-white/15 text-cream/75 hover:border-white/40"
                      }`}
                    >
                      <span className="tnum font-bold">{i + 1}</span> {g.name}
                    </button>
                  </li>
                ))}
              </ol>

              <div className="mt-6 md:min-h-[320px]">
                {currentGroup && <OptionGroupPicker key={currentGroup.id} group={currentGroup} selection={sel} onChange={setSel} />}
              </div>

              <div className="mt-6 flex justify-between">
                <button type="button" className="btn btn-ghost" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
                  Voltar
                </button>
                <button type="button" className="btn btn-ghost" disabled={step >= productGroups.length - 1} onClick={() => setStep((s) => s + 1)}>
                  Próxima etapa
                </button>
              </div>

              <div className="mt-10 flex flex-col gap-4 border-t border-white/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <span className="block text-sm text-cream/60">{isBurger ? "Seu burger" : "Sua batata"}</span>
                  <span className="display-wide text-4xl text-cream">
                    <AnimatedPrice cents={subtotal} />
                  </span>
                  {result && !result.ok && <span className="mt-1 block text-sm text-ember">{result.error}</span>}
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center rounded-full border border-white/15">
                    <button type="button" className="grid h-12 w-12 place-items-center" aria-label="Diminuir quantidade" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
                    <span className="tnum w-6 text-center">{qty}</span>
                    <button type="button" className="grid h-12 w-12 place-items-center" aria-label="Aumentar quantidade" onClick={() => setQty((q) => Math.min(30, q + 1))}>+</button>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={!result?.ok || !orderable}
                    onClick={() => {
                      if (!line || !result?.ok) return;
                      add(line);
                      setDrawerOpen(true);
                    }}
                  >
                    {orderable ? "Adicionar à sacola" : settings.whatsapp ? "Indisponível" : "Pedidos online em breve"}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
