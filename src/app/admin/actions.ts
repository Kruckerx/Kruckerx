"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import { login, logout, requireAdmin } from "@/lib/auth";
import { getProduct, setSettings } from "@/lib/repo";
import { parseBRL } from "@/lib/money";
import { isValidTime } from "@/lib/hours";
import { deleteImage, saveImage } from "@/lib/uploads";
import { setOrderStatus } from "@/lib/orders";
import { hashPassword, verifyPassword } from "@/lib/password";

export type FormState = { ok?: boolean; error?: string; message?: string } | undefined;

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const bool = (fd: FormData, k: string) => fd.get(k) === "on" || fd.get(k) === "1";

function slugify(s: string) {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

function refresh() {
  revalidatePath("/", "layout");
}

/* ---------- Sessão ---------- */

export async function loginAction(_: FormState, fd: FormData): Promise<FormState> {
  const r = await login(str(fd, "email"), String(fd.get("password") ?? ""));
  if (!r.ok) return { error: r.error };
  redirect("/admin");
}

export async function logoutAction() {
  await logout();
  redirect("/admin/login");
}

export async function changePasswordAction(_: FormState, fd: FormData): Promise<FormState> {
  const id = await requireAdmin();
  const current = String(fd.get("current") ?? "");
  const next = String(fd.get("next") ?? "");
  const row = (await (await getDb()).prepare("SELECT password_hash FROM admins WHERE id = ?").get(id)) as { password_hash: string };
  if (!verifyPassword(current, row.password_hash)) return { error: "Senha atual incorreta." };
  if (next.length < 10) return { error: "A nova senha precisa ter ao menos 10 caracteres." };
  await (await getDb()).prepare("UPDATE admins SET password_hash = ? WHERE id = ?").run(hashPassword(next), id);
  return { ok: true, message: "Senha alterada." };
}

/* ---------- Produtos ---------- */

export async function saveProductAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const db = await getDb();
  const id = Number(fd.get("id")) || null;
  const name = str(fd, "name");
  if (name.length < 2) return { error: "Informe o nome do produto." };
  const categoryId = Number(fd.get("categoryId"));
  if (!(await db.prepare("SELECT id FROM categories WHERE id = ?").get(categoryId))) return { error: "Escolha uma categoria." };
  const priceRaw = str(fd, "price");
  const price = priceRaw ? parseBRL(priceRaw) : null;
  if (priceRaw && price == null) return { error: "Preço inválido. Use o formato 29,90." };
  const kind = ["item", "combo", "build"].includes(str(fd, "kind")) ? str(fd, "kind") : "item";
  const pricingMode = str(fd, "pricingMode") === "sum" ? "sum" : "fixed";
  const ingredients = str(fd, "ingredients")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 20);

  let comboSlots: { label: string; categories: string[] }[] = [];
  const slotsRaw = str(fd, "comboSlots");
  if (slotsRaw) {
    // Uma linha por item do combo: "Rótulo: slug-categoria, outra-categoria"
    const cats = new Set(((await db.prepare("SELECT slug FROM categories").all()) as { slug: string }[]).map((c) => c.slug));
    for (const line of slotsRaw.split("\n").map((l) => l.trim()).filter(Boolean)) {
      const [label, rest] = line.split(":");
      const categories = (rest ?? "").split(",").map((c) => c.trim()).filter(Boolean);
      if (!label?.trim() || categories.length === 0 || categories.some((c) => !cats.has(c)))
        return { error: `Linha de combo inválida: "${line}". Use "Rótulo: slug-da-categoria".` };
      comboSlots.push({ label: label.trim(), categories });
    }
  }
  if (kind !== "combo") comboSlots = [];

  const description = str(fd, "description").slice(0, 600);
  const available = bool(fd, "available") ? 1 : 0;
  const featured = bool(fd, "featured") ? 1 : 0;
  const needsReview = bool(fd, "needsReview") ? 1 : 0;
  const sort = Number(fd.get("sort")) || 0;
  const groupIds = fd.getAll("groupIds").map(Number).filter(Boolean);

  let imageUrl: string | null | undefined;
  const file = fd.get("image");
  try {
    if (file instanceof File && file.size > 0) imageUrl = await saveImage(file);
  } catch (e) {
    return { error: (e as Error).message };
  }
  const removeImage = bool(fd, "removeImage");

  let productId = id;
  const tx = async () => {
    if (id) {
      const current = await getProduct(id);
      if (!current) throw new Error("Produto não encontrado.");
      const nextImage = imageUrl !== undefined ? imageUrl : removeImage ? null : current.imageUrl;
      (await db.prepare(
        `UPDATE products SET category_id=?, name=?, description=?, ingredients=?, price_cents=?, kind=?, pricing_mode=?,
          combo_slots=?, available=?, featured=?, needs_review=?, sort=?, image_url=?, updated_at=datetime('now') WHERE id=?`
      ).run(categoryId, name, description, JSON.stringify(ingredients), price, kind, pricingMode, JSON.stringify(comboSlots),
        available, featured, needsReview, sort, nextImage, id));
      if ((imageUrl !== undefined || removeImage) && current.imageUrl) void deleteImage(current.imageUrl);
    } else {
      let slug = slugify(name) || `produto-${Date.now()}`;
      while ((await db.prepare("SELECT id FROM products WHERE slug = ?").get(slug))) slug = `${slug}-${Math.floor(Math.random() * 1000)}`;
      productId = Number(
        (await db
          .prepare(
            `INSERT INTO products (category_id, slug, name, description, ingredients, price_cents, kind, pricing_mode, combo_slots,
              available, featured, needs_review, sort, image_url) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
          )
          .run(categoryId, slug, name, description, JSON.stringify(ingredients), price, kind, pricingMode, JSON.stringify(comboSlots),
            available, featured, needsReview, sort, imageUrl ?? null)).lastInsertRowid
      );
    }
    await db.prepare("DELETE FROM product_option_groups WHERE product_id = ?").run(productId);
    const link = db.prepare("INSERT OR IGNORE INTO product_option_groups (product_id, group_id) VALUES (?, ?)");
    for (const g of groupIds) await link.run(productId, g);
  };
  try {
    await tx();
  } catch (e) {
    return { error: (e as Error).message };
  }
  refresh();
  if (!id) redirect(`/admin/produtos/${productId}?salvo=1`);
  return { ok: true, message: "Produto salvo." };
}

export async function toggleProductAction(fd: FormData) {
  await requireAdmin();
  const id = Number(fd.get("id"));
  await (await getDb()).prepare("UPDATE products SET available = 1 - available, updated_at = datetime('now') WHERE id = ?").run(id);
  refresh();
}

export async function deleteProductAction(fd: FormData) {
  await requireAdmin();
  const id = Number(fd.get("id"));
  const p = await getProduct(id);
  if (p) {
    await (await getDb()).prepare("DELETE FROM products WHERE id = ?").run(id);
    await deleteImage(p.imageUrl);
  }
  refresh();
  redirect("/admin/produtos");
}

/* ---------- Categorias ---------- */

const SECTIONS = ["new", "originals", "combos", "special", "sides", "drinks", "build"];

export async function saveCategoryAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const db = await getDb();
  const id = Number(fd.get("id")) || null;
  const name = str(fd, "name");
  if (name.length < 2) return { error: "Informe o nome da categoria." };
  const section = SECTIONS.includes(str(fd, "section")) ? str(fd, "section") : "originals";
  const sort = Number(fd.get("sort")) || 0;
  const active = bool(fd, "active") ? 1 : 0;
  if (id) {
    await db.prepare("UPDATE categories SET name=?, section=?, sort=?, active=? WHERE id=?").run(name, section, sort, active, id);
  } else {
    let slug = slugify(name);
    if ((await db.prepare("SELECT id FROM categories WHERE slug = ?").get(slug))) slug = `${slug}-${Date.now().toString(36)}`;
    await db.prepare("INSERT INTO categories (slug, name, section, sort, active) VALUES (?,?,?,?,?)").run(slug, name, section, sort, active);
  }
  refresh();
  return { ok: true, message: "Categoria salva." };
}

export async function deleteCategoryAction(fd: FormData) {
  await requireAdmin();
  const id = Number(fd.get("id"));
  const used = ((await (await getDb()).prepare("SELECT COUNT(*) AS n FROM products WHERE category_id = ?").get(id)) as { n: number }).n;
  if (used === 0) await (await getDb()).prepare("DELETE FROM categories WHERE id = ?").run(id);
  refresh();
}

/* ---------- Adicionais ---------- */

export async function saveGroupAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const db = await getDb();
  const id = Number(fd.get("id")) || null;
  const name = str(fd, "name");
  const min = Math.max(0, Number(fd.get("minSelect")) || 0);
  const max = Math.max(1, Number(fd.get("maxSelect")) || 1);
  if (name.length < 2) return { error: "Informe o nome do grupo." };
  if (min > max) return { error: "O mínimo não pode ser maior que o máximo." };
  const allowQty = bool(fd, "allowQty") ? 1 : 0;
  const sort = Number(fd.get("sort")) || 0;
  if (id) (await db.prepare("UPDATE option_groups SET name=?, min_select=?, max_select=?, allow_qty=?, sort=? WHERE id=?").run(name, min, max, allowQty, sort, id));
  else (await db.prepare("INSERT INTO option_groups (name, min_select, max_select, allow_qty, sort) VALUES (?,?,?,?,?)").run(name, min, max, allowQty, sort));
  refresh();
  return { ok: true, message: "Grupo salvo." };
}

export async function deleteGroupAction(fd: FormData) {
  await requireAdmin();
  await (await getDb()).prepare("DELETE FROM option_groups WHERE id = ?").run(Number(fd.get("id")));
  refresh();
}

export async function saveOptionAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const db = await getDb();
  const id = Number(fd.get("id")) || null;
  const groupId = Number(fd.get("groupId"));
  const name = str(fd, "name");
  if (name.length < 2) return { error: "Informe o nome da opção." };
  const priceRaw = str(fd, "price");
  const price = priceRaw ? parseBRL(priceRaw) : null;
  if (priceRaw && price == null) return { error: "Preço inválido. Use 0,00 para opção sem custo." };
  let available = bool(fd, "available") ? 1 : 0;
  // Sem preço definido a opção não pode ir ao ar.
  if (price == null) available = 0;
  const sort = Number(fd.get("sort")) || 0;
  if (id) (await db.prepare("UPDATE options SET name=?, price_cents=?, available=?, sort=? WHERE id=?").run(name, price, available, sort, id));
  else (await db.prepare("INSERT INTO options (group_id, name, price_cents, available, sort) VALUES (?,?,?,?,?)").run(groupId, name, price, available, sort));
  refresh();
  return { ok: true, message: price == null ? "Salvo. Defina o preço para publicar a opção." : "Opção salva." };
}

export async function deleteOptionAction(fd: FormData) {
  await requireAdmin();
  await (await getDb()).prepare("DELETE FROM options WHERE id = ?").run(Number(fd.get("id")));
  refresh();
}

/* ---------- Entrega ---------- */

export async function saveZoneAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const db = await getDb();
  const id = Number(fd.get("id")) || null;
  const name = str(fd, "name");
  const fee = parseBRL(str(fd, "fee") || "0");
  if (name.length < 2) return { error: "Informe o nome do bairro." };
  if (fee == null) return { error: "Taxa inválida." };
  const active = bool(fd, "active") ? 1 : 0;
  if (id) (await db.prepare("UPDATE delivery_zones SET name=?, fee_cents=?, active=? WHERE id=?").run(name, fee, active, id));
  else (await db.prepare("INSERT INTO delivery_zones (name, fee_cents, active) VALUES (?,?,?)").run(name, fee, active));
  refresh();
  return { ok: true, message: "Bairro salvo." };
}

export async function deleteZoneAction(fd: FormData) {
  await requireAdmin();
  await (await getDb()).prepare("DELETE FROM delivery_zones WHERE id = ?").run(Number(fd.get("id")));
  refresh();
}

export async function saveDeliverySettingsAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const min = parseBRL(str(fd, "minOrder") || "0");
  if (min == null) return { error: "Valor mínimo inválido." };
  (await setSettings({
    min_order_cents: String(min),
    delivery_enabled: bool(fd, "deliveryEnabled") ? "1" : "0",
    pickup_enabled: bool(fd, "pickupEnabled") ? "1" : "0",
  }));
  refresh();
  return { ok: true, message: "Configurações de entrega salvas." };
}

/* ---------- Horários ---------- */

export async function saveHoursAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const rows: { day: number; open: string; close: string }[] = [];
  for (let day = 0; day < 7; day++) {
    for (let slot = 0; slot < 2; slot++) {
      const open = str(fd, `open-${day}-${slot}`);
      const close = str(fd, `close-${day}-${slot}`);
      if (!open && !close) continue;
      if (!isValidTime(open) || !isValidTime(close)) return { error: "Use horários no formato 18:00." };
      if (open === close) return { error: "Abertura e fechamento não podem ser iguais." };
      rows.push({ day, open, close });
    }
  }
  await setSettings({ hours: JSON.stringify(rows) });
  refresh();
  return { ok: true, message: "Horários salvos." };
}

/* ---------- Loja ---------- */

export async function saveStoreAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const whatsapp = str(fd, "whatsapp").replace(/\D/g, "");
  if (whatsapp && (whatsapp.length < 12 || whatsapp.length > 13))
    return { error: "WhatsApp com código do país e DDD, só números. Ex.: 5511900000000." };
  const payments = str(fd, "paymentMethods")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 8);
  const values: Record<string, string> = {
    store_name: str(fd, "storeName") || "iFome Premium Burger",
    city: str(fd, "city") || "Itatiba, SP",
    address: str(fd, "address"),
    whatsapp,
    instagram: str(fd, "instagram"),
    accepting_orders: bool(fd, "acceptingOrders") ? "1" : "0",
    payment_methods: JSON.stringify(payments),
  };
  try {
    for (const key of ["hero_image", "special_image"] as const) {
      const file = fd.get(key);
      if (file instanceof File && file.size > 0) values[key] = await saveImage(file);
      else if (bool(fd, `remove_${key}`)) values[key] = "";
    }
  } catch (e) {
    return { error: (e as Error).message };
  }
  await setSettings(values);
  refresh();
  return { ok: true, message: "Dados da loja salvos." };
}

/* ---------- Pedidos ---------- */

export async function setOrderStatusAction(fd: FormData) {
  await requireAdmin();
  await setOrderStatus(Number(fd.get("id")), str(fd, "status"));
  revalidatePath("/admin");
}
