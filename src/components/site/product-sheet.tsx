"use client";

import { useEffect, useRef, useState } from "react";
import { useStore } from "./store";
import { ProductVisual } from "./product-visual";
import { OptionGroupPicker, selectionToOptions, type Selection } from "./option-picker";
import { priceLine } from "@/lib/pricing";
import { formatBRL } from "@/lib/money";
import { gsap } from "./motion";

export function ProductSheet() {
  const { sheetProductId, closeProduct, products, groups, menu, add, canOrder, setDrawerOpen } = useStore();
  const product = sheetProductId != null ? products.get(sheetProductId) : undefined;
  const panel = useRef<HTMLDivElement>(null);
  const [sel, setSel] = useState<Selection>({});
  const [removed, setRemoved] = useState<string[]>([]);
  const [picks, setPicks] = useState<Record<number, number>>({});
  const [note, setNote] = useState("");
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (!product) return;
    setSel({});
    setRemoved([]);
    setPicks({});
    setNote("");
    setQty(1);
    document.documentElement.style.overflow = "hidden";
    window.__lenis?.stop();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (panel.current && !reduce) {
      const desktop = window.matchMedia("(min-width: 768px)").matches;
      gsap.fromTo(panel.current, desktop ? { xPercent: 100 } : { yPercent: 100 }, { xPercent: 0, yPercent: 0, duration: 0.7, ease: "expo.out" });
    }
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeProduct();
    window.addEventListener("keydown", onKey);
    panel.current?.focus();
    return () => {
      document.documentElement.style.overflow = "";
      window.__lenis?.start();
      window.removeEventListener("keydown", onKey);
    };
  }, [product, closeProduct]);

  if (!product) return null;

  const productGroups = product.groupIds.map((id) => groups.get(id)!).filter((g) => g && g.options.length > 0);
  const line = {
    productId: product.id,
    qty,
    options: selectionToOptions(sel),
    removed,
    comboPicks: Object.entries(picks).map(([slot, productId]) => ({ slot: Number(slot), productId })),
    note,
  };
  const result = priceLine(line, products, groups);
  const orderable = canOrder(product);

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-end md:items-stretch" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
      <button type="button" className="absolute inset-0 bg-black/70 backdrop-blur-sm" aria-label="Fechar" onClick={closeProduct} />
      <div
        ref={panel}
        tabIndex={-1}
        data-lenis-prevent
        className="relative flex max-h-[92svh] w-full flex-col overflow-hidden rounded-t-[28px] bg-graphite outline-none md:max-h-none md:w-[min(560px,100vw)] md:rounded-none md:rounded-l-[28px]"
      >
        <div className="flex-1 overflow-y-auto overscroll-contain">
          <div className="relative">
            <ProductVisual product={product} className={`${product.imageUrl ? "aspect-[4/3]" : "aspect-[16/7]"} w-full bg-coal`} sizes="560px" />
            <button
              type="button"
              onClick={closeProduct}
              className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-black/60 text-xl text-cream backdrop-blur"
              aria-label="Fechar"
            >
              ×
            </button>
          </div>
          <div className="space-y-8 p-6 md:p-8">
            <div>
              <h2 id="sheet-title" className="display text-[clamp(2.6rem,7vw,3.6rem)] uppercase text-cream">
                {product.name}
              </h2>
              {product.description && <p className="serif mt-3 text-xl leading-snug text-cream/80">{product.description}</p>}
              {product.priceCents != null && product.pricingMode === "fixed" && (
                <p className="tnum display-wide mt-4 text-2xl text-ember">{formatBRL(product.priceCents)}</p>
              )}
            </div>

            {product.comboSlots.map((slot, i) => {
              const choices = menu.products.filter(
                (c) => slot.categories.includes(c.categorySlug) && c.kind === "item" && c.available && (product.pricingMode === "fixed" || c.priceCents != null)
              );
              return (
                <fieldset key={i}>
                  <legend className="display-wide text-lg text-cream">{slot.label}</legend>
                  {choices.length === 0 ? (
                    <p className="mt-2 text-sm text-cream/50">Nenhuma opção disponível agora.</p>
                  ) : (
                    <ul className="mt-3 divide-y divide-white/5 rounded-2xl border border-white/10">
                      {choices.map((c) => (
                        <li key={c.id}>
                          <label className="flex min-h-14 cursor-pointer items-center justify-between gap-3 px-4 py-2">
                            <span className="flex items-center gap-3">
                              <input
                                type="radio"
                                name={`slot-${i}`}
                                className="h-5 w-5 accent-[#FF6B24]"
                                checked={picks[i] === c.id}
                                onChange={() => setPicks((p) => ({ ...p, [i]: c.id }))}
                              />
                              <span className="text-cream">{c.name}</span>
                            </span>
                            {product.pricingMode === "sum" && c.priceCents != null && (
                              <span className="tnum text-sm text-cream/60">{formatBRL(c.priceCents)}</span>
                            )}
                          </label>
                        </li>
                      ))}
                    </ul>
                  )}
                </fieldset>
              );
            })}

            {product.ingredients.length > 0 && product.kind === "item" && (
              <fieldset>
                <legend className="display-wide text-lg text-cream">Tirar algum ingrediente?</legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {product.ingredients.map((ing) => {
                    const off = removed.includes(ing);
                    return (
                      <button
                        key={ing}
                        type="button"
                        aria-pressed={off}
                        onClick={() => setRemoved((r) => (off ? r.filter((x) => x !== ing) : [...r, ing]))}
                        className={`min-h-10 rounded-full border px-4 text-sm transition-colors ${
                          off ? "border-ember/60 bg-ember/10 text-cream/50 line-through" : "border-white/15 text-cream/85"
                        }`}
                      >
                        {ing}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}

            {productGroups.map((g) => (
              <OptionGroupPicker key={g.id} group={g} selection={sel} onChange={setSel} />
            ))}

            <div>
              <label htmlFor="sheet-note" className="label">
                Observação para a cozinha
              </label>
              <textarea
                id="sheet-note"
                className="field min-h-24"
                maxLength={200}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Ex.: ponto da carne, molho à parte"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 border-t border-white/10 bg-graphite p-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:p-6">
          <div className="flex items-center rounded-full border border-white/15">
            <button type="button" className="grid h-12 w-12 place-items-center" aria-label="Diminuir quantidade" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
            <span className="tnum w-6 text-center">{qty}</span>
            <button type="button" className="grid h-12 w-12 place-items-center" aria-label="Aumentar quantidade" onClick={() => setQty((q) => Math.min(30, q + 1))}>+</button>
          </div>
          <button
            type="button"
            className="btn btn-primary flex-1 justify-between"
            disabled={!orderable || !result.ok}
            onClick={() => {
              if (!result.ok) return;
              add(line);
              closeProduct();
              setDrawerOpen(true);
            }}
          >
            <span>Adicionar</span>
            <span className="tnum">{result.ok ? formatBRL(result.line.totalCents) : ""}</span>
          </button>
        </div>
        {!result.ok && orderable && (
          <p className="bg-graphite px-6 pb-4 text-sm text-ember" role="status">
            {result.error}
          </p>
        )}
      </div>
    </div>
  );
}
