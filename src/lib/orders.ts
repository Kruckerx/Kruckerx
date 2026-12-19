import { z } from "zod";
import { getDb, randomToken } from "./db.ts";
import { getPublicMenu, getSettings, listZones } from "./repo.ts";
import { isOpenNow } from "./hours.ts";
import { priceLine, type MenuGroup, type MenuProduct, type PricedLine } from "./pricing.ts";
import { buildOrderMessage, whatsappLink } from "./whatsapp.ts";

export const orderSchema = z.object({
  fulfillment: z.enum(["entrega", "retirada"]),
  customerName: z.string().trim().min(2, "Informe seu nome.").max(80),
  customerPhone: z
    .string()
    .trim()
    .transform((v) => v.replace(/\D/g, ""))
    .refine((v) => v.length >= 10 && v.length <= 13, "Informe um telefone com DDD."),
  street: z.string().trim().max(120).default(""),
  number: z.string().trim().max(20).default(""),
  complement: z.string().trim().max(80).default(""),
  reference: z.string().trim().max(120).default(""),
  zoneId: z.number().int().nullable().default(null),
  paymentMethod: z.string().trim().min(1, "Escolha a forma de pagamento.").max(60),
  changeForCents: z.number().int().min(0).max(100000).nullable().default(null),
  notes: z.string().trim().max(300).default(""),
  items: z
    .array(
      z.object({
        productId: z.number().int(),
        qty: z.number().int(),
        options: z.array(z.object({ id: z.number().int(), qty: z.number().int() })).max(30).default([]),
        removed: z.array(z.string().max(80)).max(20).default([]),
        comboPicks: z.array(z.object({ slot: z.number().int(), productId: z.number().int() })).max(6).default([]),
        note: z.string().max(200).default(""),
      })
    )
    .min(1, "Sua sacola está vazia.")
    .max(40),
});

export type OrderInput = z.input<typeof orderSchema>;

export type CreateOrderResult =
  | { ok: true; code: string; token: string; whatsappUrl: string; totalCents: number }
  | { ok: false; error: string };

function formatPhone(d: string) {
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return d;
}

async function nextCode(): Promise<string> {
  // Código curto e legível para o atendimento: IF + 4 dígitos sequenciais + sufixo aleatório.
  const row = (await (await getDb()).prepare("SELECT COUNT(*) AS n FROM orders").get()) as { n: number };
  const seq = String(row.n + 1).padStart(4, "0");
  const suffix = randomToken(3).replace(/[^A-Za-z0-9]/g, "").slice(0, 2).toUpperCase() || "X";
  return `IF${seq}-${suffix}`;
}

export async function createOrder(raw: unknown, now = new Date()): Promise<CreateOrderResult> {
  const parsed = orderSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Dados do pedido inválidos." };
  const input = parsed.data;
  const settings = await getSettings();

  if (!settings.whatsapp) return { ok: false, error: "Os pedidos online ainda não foram ativados pela loja." };
  if (!settings.acceptingOrders) return { ok: false, error: "A loja não está recebendo pedidos agora." };
  if (isOpenNow(settings.hours, now) === false) return { ok: false, error: "A loja está fechada agora. Confira os horários de funcionamento." };
  if (input.fulfillment === "entrega" && !settings.deliveryEnabled) return { ok: false, error: "Entrega indisponível no momento." };
  if (input.fulfillment === "retirada" && !settings.pickupEnabled) return { ok: false, error: "Retirada indisponível no momento." };
  if (settings.paymentMethods.length > 0 && !settings.paymentMethods.includes(input.paymentMethod))
    return { ok: false, error: "Forma de pagamento inválida." };

  const menu = await getPublicMenu();
  const products = new Map<number, MenuProduct>(menu.products.map((p) => [p.id, p]));
  const groups = new Map<number, MenuGroup>(menu.groups.map((g) => [g.id, g]));

  const lines: PricedLine[] = [];
  for (const item of input.items) {
    const r = priceLine(item, products, groups);
    if (!r.ok) return { ok: false, error: r.error };
    lines.push(r.line);
  }
  const subtotal = lines.reduce((s, l) => s + l.totalCents, 0);
  if (subtotal < settings.minOrderCents) return { ok: false, error: "O pedido não atingiu o valor mínimo." };

  let fee = 0;
  let zoneName = "";
  let address = "";
  if (input.fulfillment === "entrega") {
    const zone = (await listZones()).find((z) => z.id === input.zoneId && z.active);
    if (!zone) return { ok: false, error: "Escolha um bairro atendido para a entrega." };
    if (!input.street || !input.number) return { ok: false, error: "Informe rua e número para a entrega." };
    fee = zone.feeCents;
    zoneName = zone.name;
    address = [`${input.street}, ${input.number}`, input.complement, zone.name, input.reference ? `Ref.: ${input.reference}` : ""]
      .filter(Boolean)
      .join(" · ");
  }
  const total = subtotal + fee;
  const changeFor = input.changeForCents && input.changeForCents > total ? input.changeForCents : null;

  const code = await nextCode();
  const token = randomToken(18);
  const message = buildOrderMessage({
    storeName: settings.storeName,
    code,
    lines,
    subtotalCents: subtotal,
    deliveryFeeCents: fee,
    totalCents: total,
    fulfillment: input.fulfillment,
    customerName: input.customerName,
    customerPhone: formatPhone(input.customerPhone),
    address,
    zoneName,
    paymentMethod: input.paymentMethod,
    changeForCents: changeFor,
    notes: input.notes,
  });

  await (await getDb())
    .prepare(
      `INSERT INTO orders (code, public_token, status, fulfillment, customer_name, customer_phone, address, zone_name,
        payment_method, change_for_cents, notes, items, subtotal_cents, delivery_fee_cents, total_cents, whatsapp_message)
       VALUES (?, ?, 'novo', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      code, token, input.fulfillment, input.customerName, formatPhone(input.customerPhone), address, zoneName,
      input.paymentMethod, changeFor, input.notes, JSON.stringify(lines), subtotal, fee, total, message
    );

  return { ok: true, code, token, whatsappUrl: whatsappLink(settings.whatsapp, message), totalCents: total };
}

export type OrderRecord = {
  id: number;
  code: string;
  publicToken: string;
  status: string;
  fulfillment: string;
  customerName: string;
  customerPhone: string;
  address: string;
  zoneName: string;
  paymentMethod: string;
  changeForCents: number | null;
  notes: string;
  items: PricedLine[];
  subtotalCents: number;
  deliveryFeeCents: number;
  totalCents: number;
  whatsappMessage: string;
  createdAt: string;
};

type OrderRow = {
  id: number; code: string; public_token: string; status: string; fulfillment: string; customer_name: string;
  customer_phone: string; address: string; zone_name: string; payment_method: string; change_for_cents: number | null;
  notes: string; items: string; subtotal_cents: number; delivery_fee_cents: number; total_cents: number;
  whatsapp_message: string; created_at: string;
};

function mapOrder(r: OrderRow): OrderRecord {
  return {
    id: r.id, code: r.code, publicToken: r.public_token, status: r.status, fulfillment: r.fulfillment,
    customerName: r.customer_name, customerPhone: r.customer_phone, address: r.address, zoneName: r.zone_name,
    paymentMethod: r.payment_method, changeForCents: r.change_for_cents, notes: r.notes,
    items: JSON.parse(r.items) as PricedLine[], subtotalCents: r.subtotal_cents, deliveryFeeCents: r.delivery_fee_cents,
    totalCents: r.total_cents, whatsappMessage: r.whatsapp_message, createdAt: r.created_at,
  };
}

export async function getOrderByToken(code: string, token: string): Promise<OrderRecord | null> {
  const r = await (await getDb()).prepare("SELECT * FROM orders WHERE code = ? AND public_token = ?").get(code, token) as OrderRow | undefined;
  return r ? mapOrder(r) : null;
}

export async function listOrders(limit = 100): Promise<OrderRecord[]> {
  const rows = (await (await getDb()).prepare("SELECT * FROM orders ORDER BY id DESC LIMIT ?").all(limit)) as OrderRow[];
  return rows.map(mapOrder);
}

export const ORDER_STATUSES = ["novo", "confirmado", "em preparo", "saiu para entrega", "concluído", "cancelado"] as const;

export async function setOrderStatus(id: number, status: string) {
  if (!(ORDER_STATUSES as readonly string[]).includes(status)) throw new Error("Status inválido");
  await (await getDb()).prepare("UPDATE orders SET status = ? WHERE id = ?").run(status, id);
}
