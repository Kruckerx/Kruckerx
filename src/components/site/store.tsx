"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { OptionGroup, Product } from "@/lib/repo";
import { isOrderable, priceLine, type CartLineInput, type MenuGroup, type MenuProduct, type PricedLine } from "@/lib/pricing";

export type PublicSettings = {
  storeName: string;
  city: string;
  address: string;
  whatsapp: string;
  instagram: string;
  acceptingOrders: boolean;
  deliveryEnabled: boolean;
  pickupEnabled: boolean;
  minOrderCents: number;
  paymentMethods: string[];
  hours: { day: string; ranges: string[] }[];
  openNow: boolean | null;
  zones: { id: number; name: string; feeCents: number }[];
  heroImage: string;
  specialImage: string;
  deliveryEta: string;
};

export type ClientMenu = {
  categories: { id: number; slug: string; name: string; section: string }[];
  products: Product[];
  groups: OptionGroup[];
};

export type CartLine = CartLineInput & { key: string };

type Ctx = {
  menu: ClientMenu;
  settings: PublicSettings;
  products: Map<number, MenuProduct & Product>;
  groups: Map<number, MenuGroup>;
  lines: CartLine[];
  priced: { line: CartLine; result: ReturnType<typeof priceLine> }[];
  subtotalCents: number;
  count: number;
  add: (line: CartLineInput) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  drawerOpen: boolean;
  setDrawerOpen: (v: boolean) => void;
  sheetProductId: number | null;
  openProduct: (id: number) => void;
  closeProduct: () => void;
  canOrder: (p: Product) => boolean;
  askLink: (productName: string) => string | null;
  lastAdded: number;
};

const StoreContext = createContext<Ctx | null>(null);
const STORAGE_KEY = "ifome.cart.v1";

export function StoreProvider({ menu, settings, children }: { menu: ClientMenu; settings: PublicSettings; children: ReactNode }) {
  const products = useMemo(() => new Map(menu.products.map((p) => [p.id, p])), [menu.products]);
  const groups = useMemo(() => new Map<number, MenuGroup>(menu.groups.map((g) => [g.id, g])), [menu.groups]);
  const [lines, setLines] = useState<CartLine[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sheetProductId, setSheet] = useState<number | null>(null);
  const [lastAdded, setLastAdded] = useState(0);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartLine[];
        if (Array.isArray(parsed)) setLines(parsed.filter((l) => products.has(l.productId)));
      }
    } catch {
      /* sacola corrompida: começa vazia */
    }
    setHydrated(true);
  }, [products]);

  useEffect(() => {
    if (hydrated) localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines, hydrated]);

  const priced = useMemo(() => lines.map((line) => ({ line, result: priceLine(line, products, groups) })), [lines, products, groups]);
  const subtotalCents = priced.reduce((s, p) => s + (p.result.ok ? p.result.line.totalCents : 0), 0);
  const count = lines.reduce((s, l) => s + l.qty, 0);

  const add = useCallback((line: CartLineInput) => {
    const signature = (l: CartLineInput) =>
      JSON.stringify([l.productId, [...l.options].sort((a, b) => a.id - b.id), [...l.removed].sort(), l.comboPicks, l.note.trim()]);
    setLines((prev) => {
      const sig = signature(line);
      const existing = prev.find((l) => signature(l) === sig);
      if (existing) return prev.map((l) => (l === existing ? { ...l, qty: Math.min(30, l.qty + line.qty) } : l));
      return [...prev, { ...line, key: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}` }];
    });
    setLastAdded(Date.now());
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setLines((prev) => (qty <= 0 ? prev.filter((l) => l.key !== key) : prev.map((l) => (l.key === key ? { ...l, qty: Math.min(30, qty) } : l))));
  }, []);
  const remove = useCallback((key: string) => setLines((prev) => prev.filter((l) => l.key !== key)), []);
  const clear = useCallback(() => {
    setLines([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* armazenamento indisponível */
    }
  }, []);

  const canOrder = useCallback(
    (p: Product) => {
      if (!settings.whatsapp) return false;
      if (!isOrderable(p, groups)) return false;
      // Combos: cada slot precisa de pelo menos um item pedível
      if (p.kind === "combo" && p.comboSlots.length > 0) {
        return p.comboSlots.every((slot) =>
          menu.products.some(
            (c) => slot.categories.includes(c.categorySlug) && c.kind === "item" && c.available && (p.pricingMode === "fixed" || c.priceCents != null)
          )
        );
      }
      if (p.kind === "combo" && p.comboSlots.length === 0 && p.priceCents == null) return false;
      return true;
    },
    [groups, menu.products, settings.whatsapp]
  );

  const askLink = useCallback(
    (productName: string) =>
      settings.whatsapp
        ? `https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(`Olá! Gostaria de saber mais sobre: ${productName}`)}`
        : null,
    [settings.whatsapp]
  );

  const value: Ctx = {
    menu, settings, products: products as Ctx["products"], groups, lines, priced, subtotalCents, count,
    add, setQty, remove, clear, drawerOpen, setDrawerOpen,
    sheetProductId, openProduct: setSheet, closeProduct: () => setSheet(null),
    canOrder, askLink, lastAdded,
  };
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore fora do StoreProvider");
  return ctx;
}

export type { PricedLine };
