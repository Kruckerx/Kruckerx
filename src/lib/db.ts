import { createClient, type Client, type ResultSet } from "@libsql/client";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { MENU_VERSION, seedPhotos, seedPngPhotos, seedCategories, seedGroups, seedProducts, seedSettings } from "./seed-data.ts";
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
  delivery_eta: "",
};

type Arg = string | number | null | bigint;
type Stmt = { sql: string; args: Arg[] };

/** Camada fina sobre o libSQL (SQLite local ou Turso na nuvem), com a mesma forma do better-sqlite3, porém assíncrona. */
export class Db {
  readonly client: Client;
  constructor(client: Client) {
    this.client = client;
  }

  private async exec1(sql: string, args: Arg[]) {
    return this.client.execute({ sql, args });
  }

  prepare(sql: string) {
    return {
      get: async <T = Record<string, unknown>>(...args: Arg[]): Promise<T | undefined> => toObjects<T>(await this.exec1(sql, args))[0],
      all: async <T = Record<string, unknown>>(...args: Arg[]): Promise<T[]> => toObjects<T>(await this.exec1(sql, args)),
      run: async (...args: Arg[]) => {
        const r = await this.exec1(sql, args);
        return { changes: r.rowsAffected, lastInsertRowid: Number(r.lastInsertRowid ?? 0) };
      },
    };
  }

  /** Vários comandos de escrita de forma atômica. */
  async batch(stmts: Stmt[]) {
    if (stmts.length) await this.client.batch(stmts, "write");
  }

  async exec(sql: string) {
    await this.client.executeMultiple(sql);
  }
}

function toObjects<T>(rs: ResultSet): T[] {
  return rs.rows.map((row) => Object.fromEntries(rs.columns.map((c, i) => [c, row[i]])) as T);
}

const st = (sql: string, ...args: Arg[]): Stmt => ({ sql, args });

/** Cardápio inicial com ids fixos, num único lote atômico. */
function seedStatements(): Stmt[] {
  const out: Stmt[] = [
    st("DELETE FROM product_option_groups"),
    st("DELETE FROM options"),
    st("DELETE FROM option_groups"),
    st("DELETE FROM products"),
    st("DELETE FROM categories"),
  ];
  const catIds = new Map<string, number>();
  seedCategories.forEach((c, i) => {
    catIds.set(c.slug, i + 1);
    out.push(st("INSERT INTO categories (id, slug, name, description, section, sort) VALUES (?, ?, ?, ?, ?, ?)", i + 1, c.slug, c.name, c.description, c.section, i));
  });
  const prodIds = new Map<string, number>();
  seedProducts.forEach((p, i) => {
    prodIds.set(p.slug, i + 1);
    out.push(
      st(
        `INSERT INTO products (id, category_id, slug, name, description, ingredients, price_cents, kind, pricing_mode, combo_slots, needs_review, featured, available, sort, image_url)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        i + 1, catIds.get(p.category)!, p.slug, p.name, p.description, JSON.stringify(p.ingredients ?? []), p.priceCents,
        p.kind ?? "item", p.pricingMode ?? "fixed", JSON.stringify(p.comboSlots ?? []), p.needsReview ? 1 : 0, p.featured ? 1 : 0,
        p.available === false ? 0 : 1, i, seedPhotos.has(p.slug) ? `/fotos/${p.slug}.${seedPngPhotos.has(p.slug) ? "png" : "webp"}` : null
      )
    );
  });
  seedGroups.forEach((g, gi) => {
    const gid = gi + 1;
    out.push(st("INSERT INTO option_groups (id, name, min_select, max_select, allow_qty, sort) VALUES (?, ?, ?, ?, ?, ?)", gid, g.name, g.minSelect, g.maxSelect, g.allowQty ? 1 : 0, gi));
    g.options.forEach(([name, cents], oi) => out.push(st("INSERT INTO options (group_id, name, price_cents, available, sort) VALUES (?, ?, ?, 1, ?)", gid, name, cents, oi)));
    g.attachTo.forEach((slug) => out.push(st("INSERT OR IGNORE INTO product_option_groups (product_id, group_id) VALUES (?, ?)", prodIds.get(slug)!, gid)));
  });
  const up = "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value";
  for (const [k, v] of Object.entries(seedSettings)) out.push(st(up, k, v));
  out.push(st(up, "menu_version", MENU_VERSION));
  return out;
}

async function ensureAdmin(db: Db) {
  const count = (await db.prepare("SELECT COUNT(*) AS n FROM admins").get<{ n: number }>())!.n;
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (count === 0 && email && password) {
    if (password.length < 10) {
      console.warn("[ifome] ADMIN_PASSWORD precisa ter ao menos 10 caracteres. Administrador não criado.");
      return;
    }
    await db.prepare("INSERT OR IGNORE INTO admins (email, password_hash) VALUES (?, ?)").run(email, hashPassword(password));
  }
}

export async function openDatabase(url: string, authToken?: string): Promise<Db> {
  if (url.startsWith("file:")) fs.mkdirSync(path.dirname(url.slice(5)), { recursive: true });
  const db = new Db(createClient({ url, authToken }));
  await db.exec("PRAGMA foreign_keys = ON;");
  await db.exec(SCHEMA);
  await db.batch(Object.entries(DEFAULT_SETTINGS).map(([k, v]) => st("INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)", k, v)));
  // Cardápio versionado: ao mudar MENU_VERSION o cardápio é recarregado (pedidos e configurações da loja são preservados).
  const version = (await db.prepare("SELECT value FROM settings WHERE key = 'menu_version'").get<{ value: string }>())?.value;
  if (version !== MENU_VERSION) await db.batch(seedStatements());
  await ensureAdmin(db);
  return db;
}

/** Turso na nuvem quando configurado; senão um arquivo SQLite local. */
function databaseUrl() {
  const env = process.env;
  const remote = env.TURSO_DATABASE_URL || env.IFOME_TURSO_DATABASE_URL || env.LIBSQL_URL;
  if (remote) {
    return { url: remote, authToken: env.TURSO_AUTH_TOKEN || env.IFOME_TURSO_AUTH_TOKEN || env.LIBSQL_AUTH_TOKEN };
  }
  if (process.env.VERCEL) console.warn("[ifome] Banco permanente não configurado: usando /tmp (os dados podem ser perdidos).");
  const file = process.env.DATABASE_PATH || (process.env.VERCEL ? "/tmp/ifome/ifome.db" : path.join(process.cwd(), "data", "ifome.db"));
  return { url: `file:${file}` };
}

const globalForDb = globalThis as unknown as { __ifomeDb?: Promise<Db> };

export function getDb(): Promise<Db> {
  if (!globalForDb.__ifomeDb) {
    const { url, authToken } = databaseUrl();
    globalForDb.__ifomeDb = openDatabase(url, authToken).catch((e) => {
      globalForDb.__ifomeDb = undefined;
      throw e;
    });
  }
  return globalForDb.__ifomeDb;
}

export function setDbForTests(db: Db | Promise<Db>) {
  globalForDb.__ifomeDb = Promise.resolve(db);
}

export function randomToken(bytes = 16) {
  return crypto.randomBytes(bytes).toString("base64url");
}
