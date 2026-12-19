// Cálculo de preço compartilhado entre cliente (exibição) e servidor (fonte da verdade).
// Puro: recebe o cardápio e a linha do carrinho, devolve preço ou erro.

export type MenuProduct = {
  id: number;
  name: string;
  categorySlug: string;
  priceCents: number | null;
  available: boolean;
  kind: "item" | "combo" | "build";
  pricingMode: "fixed" | "sum";
  comboSlots: { label: string; categories: string[] }[];
  ingredients: string[];
  groupIds: number[];
};

export type MenuGroup = {
  id: number;
  name: string;
  minSelect: number;
  maxSelect: number;
  allowQty: boolean;
  options: { id: number; name: string; priceCents: number | null; available: boolean }[];
};

export type CartLineInput = {
  productId: number;
  qty: number;
  options: { id: number; qty: number }[];
  removed: string[];
  comboPicks: { slot: number; productId: number }[];
  note: string;
};

export type PricedLine = {
  productId: number;
  name: string;
  qty: number;
  unitCents: number;
  totalCents: number;
  details: string[];
  note: string;
};

export type PriceResult = { ok: true; line: PricedLine } | { ok: false; error: string };

export const MAX_LINE_QTY = 30;

export function priceLine(
  line: CartLineInput,
  products: Map<number, MenuProduct>,
  groups: Map<number, MenuGroup>
): PriceResult {
  const product = products.get(line.productId);
  if (!product) return { ok: false, error: "Produto não encontrado no cardápio." };
  if (!product.available) return { ok: false, error: `${product.name} está indisponível no momento.` };
  if (!Number.isInteger(line.qty) || line.qty < 1 || line.qty > MAX_LINE_QTY)
    return { ok: false, error: `Quantidade inválida para ${product.name}.` };

  const details: string[] = [];
  let unit = 0;

  if (product.pricingMode === "fixed") {
    if (product.priceCents == null) return { ok: false, error: `${product.name} ainda não tem preço publicado.` };
    unit = product.priceCents;
  } else {
    unit = product.priceCents ?? 0;
  }

  // Combos: uma escolha por slot, dentro das categorias permitidas.
  if (product.kind === "combo" && product.comboSlots.length > 0) {
    if (line.comboPicks.length !== product.comboSlots.length)
      return { ok: false, error: `Escolha todos os itens do ${product.name}.` };
    for (let i = 0; i < product.comboSlots.length; i++) {
      const slot = product.comboSlots[i];
      const pick = line.comboPicks.find((p) => p.slot === i);
      const chosen = pick ? products.get(pick.productId) : undefined;
      if (!chosen || !slot.categories.includes(chosen.categorySlug) || chosen.kind !== "item")
        return { ok: false, error: `Escolha válida para "${slot.label}" em ${product.name}.` };
      if (!chosen.available) return { ok: false, error: `${chosen.name} está indisponível no momento.` };
      if (product.pricingMode === "sum") {
        if (chosen.priceCents == null) return { ok: false, error: `${chosen.name} ainda não tem preço publicado.` };
        unit += chosen.priceCents;
      }
      details.push(`${slot.label}: ${chosen.name}`);
    }
  } else if (line.comboPicks.length > 0) {
    return { ok: false, error: "Escolhas de combo inválidas." };
  }

  // Adicionais / personalização
  const allowedGroups = product.groupIds.map((id) => groups.get(id)).filter((g): g is MenuGroup => !!g);
  const perGroupCount = new Map<number, number>();
  const seen = new Set<number>();
  for (const sel of line.options) {
    if (seen.has(sel.id)) return { ok: false, error: "Opção repetida." };
    seen.add(sel.id);
    const group = allowedGroups.find((g) => g.options.some((o) => o.id === sel.id));
    const opt = group?.options.find((o) => o.id === sel.id);
    if (!group || !opt) return { ok: false, error: `Opção inválida para ${product.name}.` };
    if (!opt.available || opt.priceCents == null) return { ok: false, error: `${opt.name} está indisponível no momento.` };
    const q = sel.qty;
    if (!Number.isInteger(q) || q < 1 || (!group.allowQty && q !== 1) || q > group.maxSelect)
      return { ok: false, error: `Quantidade inválida para ${opt.name}.` };
    perGroupCount.set(group.id, (perGroupCount.get(group.id) ?? 0) + q);
    unit += opt.priceCents * q;
    details.push(q > 1 ? `${q}x ${opt.name}` : opt.name);
  }
  for (const g of allowedGroups) {
    const n = perGroupCount.get(g.id) ?? 0;
    const selectable = g.options.filter((o) => o.available && o.priceCents != null).length;
    // Grupo obrigatório sem opções publicadas bloqueia o produto (não dá para montar).
    if (n < g.minSelect) {
      return {
        ok: false,
        error: selectable === 0 ? `${product.name} ainda não está disponível para pedido.` : `Escolha ${g.name.toLowerCase()} em ${product.name}.`,
      };
    }
    if (n > g.maxSelect) return { ok: false, error: `Máximo de ${g.maxSelect} em ${g.name}.` };
  }

  if (product.kind === "build" && line.options.length === 0)
    return { ok: false, error: "Monte seu burger escolhendo os ingredientes." };

  // Retirar ingredientes (sem custo) — só ingredientes que existem no produto.
  for (const r of line.removed) {
    if (!product.ingredients.includes(r)) return { ok: false, error: "Ingrediente inválido." };
    details.push(`Sem ${r.toLowerCase()}`);
  }

  if (unit <= 0) return { ok: false, error: `${product.name} ainda não tem preço publicado.` };

  const note = line.note.trim().slice(0, 200);
  return {
    ok: true,
    line: { productId: product.id, name: product.name, qty: line.qty, unitCents: unit, totalCents: unit * line.qty, details, note },
  };
}

export function isOrderable(product: MenuProduct, groups: Map<number, MenuGroup>): boolean {
  if (!product.available) return false;
  if (product.pricingMode === "fixed" && product.priceCents == null) return false;
  for (const gid of product.groupIds) {
    const g = groups.get(gid);
    if (!g) continue;
    const selectable = g.options.filter((o) => o.available && o.priceCents != null).length;
    if (g.minSelect > 0 && selectable === 0) return false;
  }
  if (product.kind === "build") {
    const any = product.groupIds.some((gid) => (groups.get(gid)?.options ?? []).some((o) => o.available && o.priceCents != null));
    if (!any) return false;
  }
  return true;
}
