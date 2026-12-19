"use client";

import type { Product } from "@/lib/repo";
import { useStore } from "./store";

export function hasCustomization(p: Product, groups: ReturnType<typeof useStore>["groups"]) {
  return (
    p.ingredients.length > 0 ||
    p.comboSlots.length > 0 ||
    p.groupIds.some((g) => (groups.get(g)?.options.length ?? 0) > 0)
  );
}

export function OrderButtons({ product, compact = false }: { product: Product; compact?: boolean }) {
  const { canOrder, add, openProduct, askLink, groups, settings } = useStore();
  const orderable = canOrder(product);

  if (!orderable) {
    const link = askLink(product.name);
    if (!product.available) return <span className="text-sm text-cream/50">Indisponível hoje</span>;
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
