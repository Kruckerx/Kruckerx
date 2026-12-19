"use client";

import type { Product } from "@/lib/repo";
import { useStore } from "./store";
import { formatBRL } from "@/lib/money";

export function hasCustomization(p: Product, groups: ReturnType<typeof useStore>["groups"]) {
  return (
    p.ingredients.length > 0 ||
    p.comboSlots.length > 0 ||
    p.groupIds.some((g) => (groups.get(g)?.options.length ?? 0) > 0)
  );
}

/** Preço exibido: fixo, ou "a partir de" (base + escolhas obrigatórias mais baratas) para produtos montados. */
export function priceLabel(p: Product, store: Pick<ReturnType<typeof useStore>, "groups" | "menu">): string | null {
  if (p.pricingMode !== "sum") return p.priceCents != null ? formatBRL(p.priceCents) : null;
  let min = p.priceCents ?? 0;
  for (const gid of p.groupIds) {
    const g = store.groups.get(gid);
    if (!g || g.minSelect === 0 || g.options.length === 0) continue;
    const prices = g.options.map((o) => o.priceCents ?? 0).sort((a, b) => a - b);
    min += g.allowQty ? prices[0] * g.minSelect : prices.slice(0, g.minSelect).reduce((a, b) => a + b, 0);
  }
  for (const slot of p.comboSlots) {
    const prices = store.menu.products
      .filter((x) => slot.categories.includes(x.categorySlug) && x.available && x.priceCents != null)
      .map((x) => x.priceCents!);
    if (prices.length) min += Math.min(...prices);
  }
  return min > 0 ? `a partir de ${formatBRL(min)}` : null;
}

export function OrderButtons({ product, compact = false }: { product: Product; compact?: boolean }) {
  const { canOrder, add, openProduct, askLink, groups, settings } = useStore();
  const orderable = canOrder(product);

  if (!orderable) {
    const link = askLink(product.name);
    if (!product.available) return <span className="rounded-full border border-current/30 px-3 py-1 text-sm opacity-60">Esgotado</span>;
    if (link && product.priceCents == null)
      return (
        <a href={link} target="_blank" rel="noopener noreferrer" className={`btn btn-ghost ${compact ? "min-h-10 px-4 text-sm" : ""}`}>
          Consultar no WhatsApp
        </a>
      );
    return (
      <span className="text-sm text-cream/50">
        {product.priceCents == null && product.pricingMode === "fixed" ? "Valor em breve" : !settings.whatsapp ? "Pedidos online em breve" : "Em breve"}
      </span>
    );
  }

  // Produtos com escolhas obrigatórias (combos, monte o seu) sempre abrem a personalização.
  const needsChoice =
    product.comboSlots.length > 0 ||
    product.kind === "build" ||
    product.groupIds.some((g) => (groups.get(g)?.minSelect ?? 0) > 0);
  const custom = hasCustomization(product, groups);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        className={`btn btn-primary ${compact ? "min-h-10 px-4 text-sm" : ""}`}
        onClick={() =>
          needsChoice ? openProduct(product.id) : add({ productId: product.id, qty: 1, options: [], removed: [], comboPicks: [], note: "" })
        }
      >
        {needsChoice ? "Escolher" : "Adicionar"}
      </button>
      {custom && !needsChoice && (
        <button type="button" className={`btn btn-ghost ${compact ? "min-h-10 px-4 text-sm" : ""}`} onClick={() => openProduct(product.id)}>
          Personalizar
        </button>
      )}
    </div>
  );
}
