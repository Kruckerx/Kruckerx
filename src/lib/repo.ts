import { DEFAULT_SETTINGS, getDb } from "./db.ts";

export type Category = {
  id: number;
  slug: string;
  name: string;
  description: string;
  section: string;
  sort: number;
  active: boolean;
};

export type ComboSlot = { label: string; categories: string[] };

export type Product = {
  id: number;
  categoryId: number;
  categorySlug: string;
  slug: string;
  name: string;
  description: string;
  ingredients: string[];
  priceCents: number | null;
  imageUrl: string | null;
  available: boolean;
  featured: boolean;
  needsReview: boolean;
  kind: "item" | "combo" | "build";
  pricingMode: "fixed" | "sum";
  comboSlots: ComboSlot[];
  sort: number;
  groupIds: number[];
};

export type OptionItem = { id: number; groupId: number; name: string; priceCents: number | null; available: boolean; sort: number };
export type OptionGroup = {
  id: number;
  name: string;
  minSelect: number;
  maxSelect: number;
  allowQty: boolean;
  sort: number;
  options: OptionItem[];
};

export type DeliveryZone = { id: number; name: string; feeCents: number; active: boolean; sort: number };
export type HoursRow = { day: number; open: string; close: string };

export type StoreSettings = {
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
  hours: HoursRow[];
  heroImage: string;
  specialImage: string;
  deliveryEta: string;
};

type ProductRow = {
  id: number;
  category_id: number;
  category_slug: string;
  slug: string;
  name: string;
  description: string;
  ingredients: string;
  price_cents: number | null;
  image_url: string | null;
  available: number;
  featured: number;
  needs_review: number;
  kind: Product["kind"];
  pricing_mode: Product["pricingMode"];
  combo_slots: string;
  sort: number;
  group_ids: string | null;
};

function safeJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function mapProduct(r: ProductRow): Product {
  return {
    id: r.id,
    categoryId: r.category_id,
    categorySlug: r.category_slug,
    slug: r.slug,
    name: r.name,
    description: r.description,
    ingredients: safeJson<string[]>(r.ingredients, []),
    priceCents: r.price_cents,
    imageUrl: r.image_url,
    available: !!r.available,
    featured: !!r.featured,
    needsReview: !!r.needs_review,
    kind: r.kind,
    pricingMode: r.pricing_mode,
    comboSlots: safeJson<ComboSlot[]>(r.combo_slots, []),
    sort: r.sort,
    groupIds: r.group_ids ? r.group_ids.split(",").map(Number) : [],
  };
}

const PRODUCT_SELECT = `
  SELECT p.*, c.slug AS category_slug,
    (SELECT group_concat(group_id) FROM product_option_groups pog WHERE pog.product_id = p.id) AS group_ids
  FROM products p JOIN categories c ON c.id = p.category_id`;

export async function listCategories(): Promise<Category[]> {
  const rows = (await (await getDb()).prepare("SELECT * FROM categories ORDER BY sort, id").all()) as (Omit<Category, "active"> & { active: number })[];
  return rows.map((r) => ({ ...r, active: !!r.active }));
}

export async function listProducts(): Promise<Product[]> {
  const rows = (await (await getDb()).prepare(`${PRODUCT_SELECT} ORDER BY c.sort, p.sort, p.id`).all()) as ProductRow[];
  return rows.map(mapProduct);
}

export async function getProduct(id: number): Promise<Product | null> {
  const r = (await (await getDb()).prepare(`${PRODUCT_SELECT} WHERE p.id = ?`).get(id)) as ProductRow | undefined;
  return r ? mapProduct(r) : null;
}

export async function listOptionGroups(): Promise<OptionGroup[]> {
  const db = await getDb();
  const groups = (await db.prepare("SELECT * FROM option_groups ORDER BY sort, id").all()) as {
    id: number; name: string; min_select: number; max_select: number; allow_qty: number; sort: number;
  }[];
  const opts = (await db.prepare("SELECT * FROM options ORDER BY sort, id").all()) as {
    id: number; group_id: number; name: string; price_cents: number | null; available: number; sort: number;
  }[];
  return groups.map((g) => ({
    id: g.id,
    name: g.name,
    minSelect: g.min_select,
    maxSelect: g.max_select,
    allowQty: !!g.allow_qty,
    sort: g.sort,
    options: opts
      .filter((o) => o.group_id === g.id)
      .map((o) => ({ id: o.id, groupId: o.group_id, name: o.name, priceCents: o.price_cents, available: !!o.available, sort: o.sort })),
  }));
}

export async function listZones(): Promise<DeliveryZone[]> {
  const rows = (await (await getDb()).prepare("SELECT * FROM delivery_zones ORDER BY sort, name").all()) as {
    id: number; name: string; fee_cents: number; active: number; sort: number;
  }[];
  return rows.map((r) => ({ id: r.id, name: r.name, feeCents: r.fee_cents, active: !!r.active, sort: r.sort }));
}

export async function getRawSettings(): Promise<Record<string, string>> {
  const rows = (await (await getDb()).prepare("SELECT key, value FROM settings").all()) as { key: string; value: string }[];
  const out: Record<string, string> = { ...DEFAULT_SETTINGS };
  for (const r of rows) out[r.key] = r.value;
  return out;
}

export async function getSettings(): Promise<StoreSettings> {
  const s = await getRawSettings();
  return {
    storeName: s.store_name,
    city: s.city,
    address: s.address,
    whatsapp: s.whatsapp.replace(/\D/g, ""),
    instagram: s.instagram,
    acceptingOrders: s.accepting_orders === "1",
    deliveryEnabled: s.delivery_enabled === "1",
    pickupEnabled: s.pickup_enabled === "1",
    minOrderCents: Number(s.min_order_cents) || 0,
    paymentMethods: safeJson<string[]>(s.payment_methods, []),
    hours: safeJson<HoursRow[]>(s.hours, []),
    heroImage: s.hero_image,
    specialImage: s.special_image,
    deliveryEta: s.delivery_eta ?? "",
  };
}

export async function setSettings(values: Record<string, string>) {
  const db = await getDb();
  const sql = "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value";
  await db.batch(Object.entries(values).map(([k, v]) => ({ sql, args: [k, v] })));
}

/** Visão pública do cardápio: somente o que pode ser exibido ao cliente. */
export type PublicMenu = {
  categories: Category[];
  products: Product[];
  groups: OptionGroup[];
};

export async function getPublicMenu(): Promise<PublicMenu> {
  const [allCats, allProducts, allGroups] = await Promise.all([listCategories(), listProducts(), listOptionGroups()]);
  const categories = allCats.filter((c) => c.active);
  const activeCats = new Set(categories.map((c) => c.id));
  const products = allProducts.filter((p) => activeCats.has(p.categoryId));
  const groups = allGroups.map((g) => ({
    ...g,
    // Opções sem preço definido nunca são exibidas.
    options: g.options.filter((o) => o.available && o.priceCents != null),
  }));
  return { categories, products, groups };
}
