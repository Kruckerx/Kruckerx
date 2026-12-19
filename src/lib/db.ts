import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { seedCategories, seedGroups, seedProducts } from "./seed-data.ts";
import { hashPassword } from "./password.ts";

const SCHEMA = `
CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  section TEXT NOT NULL DEFAULT 'originals',
  sort INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  ingredients TEXT NOT NULL DEFAULT '[]',
  price_cents INTEGER,
  image_url TEXT,
  available INTEGER NOT NULL DEFAULT 1,
  featured INTEGER NOT NULL DEFAULT 0,
  needs_review INTEGER NOT NULL DEFAULT 0,
  kind TEXT NOT NULL DEFAULT 'item',
  pricing_mode TEXT NOT NULL DEFAULT 'fixed',
  combo_slots TEXT NOT NULL DEFAULT '[]',
  sort INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS option_groups (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  min_select INTEGER NOT NULL DEFAULT 0,
  max_select INTEGER NOT NULL DEFAULT 1,
  allow_qty INTEGER NOT NULL DEFAULT 0,
  sort INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS options (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  group_id INTEGER NOT NULL REFERENCES option_groups(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  price_cents INTEGER,
  available INTEGER NOT NULL DEFAULT 1,
  sort INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS product_option_groups (
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  group_id INTEGER NOT NULL REFERENCES option_groups(id) ON DELETE CASCADE,
  PRIMARY KEY (product_id, group_id)
);
CREATE TABLE IF NOT EXISTS delivery_zones (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  fee_cents INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1,
  sort INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL UNIQUE,
  public_token TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'novo',
  fulfillment TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  address TEXT NOT NULL DEFAULT '',
  zone_name TEXT NOT NULL DEFAULT '',
  payment_method TEXT NOT NULL,
  change_for_cents INTEGER,
  notes TEXT NOT NULL DEFAULT '',
  items TEXT NOT NULL,
  subtotal_cents INTEGER NOT NULL,
  delivery_fee_cents INTEGER NOT NULL DEFAULT 0,
  total_cents INTEGER NOT NULL,
  whatsapp_message TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS admins (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at);
`;

export const DEFAULT_SETTINGS: Record<string, string> = {
  store_name: "iFome Premium Burger",
  city: "Itatiba, SP",
  address: "",
  whatsapp: "",
  instagram: "",
  accepting_orders: "1",
  delivery_enabled: "1",
  pickup_enabled: "1",
  min_order_cents: "0",
  payment_methods: JSON.stringify([]),
  hours: JSON.stringify([]),
  hero_image: "",
  special_image: "",
};

function seed(db: Database.Database) {
  const insCat = db.prepare("INSERT INTO categories (slug, name, description, section, sort) VALUES (?, ?, ?, ?, ?)");
  seedCategories.forEach((c, i) => insCat.run(c.slug, c.name, c.description, c.section, i));
  const catId = (slug: string) => (db.prepare("SELECT id FROM categories WHERE slug = ?").get(slug) as { id: number }).id;

  const insProd = db.prepare(
    `INSERT INTO products (category_id, slug, name, description, ingredients, price_cents, kind, pricing_mode, combo_slots, needs_review, featured, available, sort)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  seedProducts.forEach((p, i) =>
    insProd.run(
      catId(p.category),
      p.slug,
      p.name,
      p.description,
      JSON.stringify(p.ingredients),
      p.priceCents,
      p.kind ?? "item",
      p.pricingMode ?? "fixed",
      JSON.stringify(p.comboSlots ?? []),
      p.needsReview ? 1 : 0,
      p.featured ? 1 : 0,
      p.available === false ? 0 : 1,
      i
    )
  );

  const insGroup = db.prepare("INSERT INTO option_groups (name, min_select, max_select, allow_qty, sort) VALUES (?, ?, ?, ?, ?)");
  // Preço desconhecido → price_cents NULL e indisponível até o proprietário definir.
  const insOpt = db.prepare("INSERT INTO options (group_id, name, price_cents, available, sort) VALUES (?, ?, NULL, 0, ?)");
  const link = db.prepare(
    "INSERT OR IGNORE INTO product_option_groups (product_id, group_id) SELECT id, ? FROM products WHERE slug = ?"
  );
  seedGroups.forEach((g, gi) => {
    const gid = Number(insGroup.run(g.name, g.minSelect, g.maxSelect, g.allowQty ? 1 : 0, gi).lastInsertRowid);
    g.options.forEach((o, oi) => insOpt.run(gid, o, oi));
    g.attachTo.forEach((slug) => link.run(gid, slug));
  });
}

function ensureSettings(db: Database.Database) {
  const ins = db.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)");
  for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) ins.run(k, v);
}

function ensureAdmin(db: Database.Database) {
  const count = (db.prepare("SELECT COUNT(*) AS n FROM admins").get() as { n: number }).n;
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (count === 0 && email && password) {
    if (password.length < 10) {
      console.warn("[ifome] ADMIN_PASSWORD precisa ter ao menos 10 caracteres. Administrador não criado.");
      return;
    }
    db.prepare("INSERT INTO admins (email, password_hash) VALUES (?, ?)").run(email, hashPassword(password));
  }
}

export function openDatabase(file: string): Database.Database {
  if (file !== ":memory:") fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new Database(file);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.exec(SCHEMA);
  const empty = (db.prepare("SELECT COUNT(*) AS n FROM categories").get() as { n: number }).n === 0;
  if (empty) db.transaction(() => seed(db))();
  ensureSettings(db);
  ensureAdmin(db);
  return db;
}

const globalForDb = globalThis as unknown as { __ifomeDb?: Database.Database };

export function getDb(): Database.Database {
  if (!globalForDb.__ifomeDb) {
    const file = process.env.DATABASE_PATH || (process.env.VERCEL ? "/tmp/ifome/ifome.db" : path.join(process.cwd(), "data", "ifome.db"));
    globalForDb.__ifomeDb = openDatabase(file);
  }
  return globalForDb.__ifomeDb;
}

export function setDbForTests(db: Database.Database) {
  globalForDb.__ifomeDb = db;
}

export function randomToken(bytes = 16) {
  return crypto.randomBytes(bytes).toString("base64url");
}
