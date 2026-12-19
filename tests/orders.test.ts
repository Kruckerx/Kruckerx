import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { openDatabase, setDbForTests, getDb } from "../src/lib/db.ts";
import { createOrder, getOrderByToken } from "../src/lib/orders.ts";
import { getPublicMenu, setSettings, listProducts } from "../src/lib/repo.ts";
import { isOpenNow } from "../src/lib/hours.ts";
import { priceLine, type MenuGroup, type MenuProduct } from "../src/lib/pricing.ts";
import { parseBRL, formatBRL } from "../src/lib/money.ts";
import { hashPassword, verifyPassword } from "../src/lib/password.ts";

const pid = (slug: string) => listProducts().find((p) => p.slug === slug)!.id;

beforeEach(() => {
  setDbForTests(openDatabase(":memory:"));
});

function ready() {
  setSettings({ whatsapp: "5511900000000", payment_methods: JSON.stringify(["Pix", "Dinheiro"]) });
  getDb().prepare("INSERT INTO delivery_zones (name, fee_cents, active) VALUES ('Centro', 500, 1)").run();
}

const base = {
  fulfillment: "retirada",
  customerName: "Cliente Teste",
  customerPhone: "(11) 91234-5678",
  paymentMethod: "Pix",
};

test("seed traz os preços do briefing", () => {
  const p = listProducts();
  const price = (slug: string) => p.find((x) => x.slug === slug)?.priceCents;
  assert.equal(price("flamor"), 2799);
  assert.equal(price("smoke-rush"), 2950);
  assert.equal(price("secret-crown"), 2999);
  assert.equal(price("baconix"), 3050);
  assert.equal(price("golden-egg"), 3099);
  assert.equal(price("smash-burger-original"), 2499);
  assert.equal(price("x-gourmet-duplo"), 4399);
  // nada inventado: combos e piscina sem preço
  assert.equal(price("ifome-case-one"), null);
  assert.equal(price("piscina-de-cheddar-na-barca"), null);
});

test("adicionais sem preço ficam fora do cardápio público", () => {
  const menu = getPublicMenu();
  assert.equal(menu.groups.flatMap((g) => g.options).length, 0);
});

test("pedido sem WhatsApp configurado é recusado", () => {
  const r = createOrder({ ...base, items: [{ productId: pid("flamor"), qty: 1 }] });
  assert.equal(r.ok, false);
});

test("pedido de retirada é registrado com total recalculado no servidor", () => {
  ready();
  const r = createOrder({ ...base, items: [{ productId: pid("flamor"), qty: 2, removed: ["Picles"] }] });
  assert.equal(r.ok, true);
  if (!r.ok) return;
  assert.equal(r.totalCents, 5598);
  assert.match(r.whatsappUrl, /^https:\/\/wa\.me\/5511900000000\?text=/);
  const saved = getOrderByToken(r.code, r.token)!;
  assert.equal(saved.items[0].details[0], "Sem picles");
  assert.equal(getOrderByToken(r.code, "token-errado"), null);
});

test("entrega soma taxa do bairro e exige endereço", () => {
  ready();
  const zoneId = (getDb().prepare("SELECT id FROM delivery_zones").get() as { id: number }).id;
  const noAddr = createOrder({ ...base, fulfillment: "entrega", zoneId, items: [{ productId: pid("baconix"), qty: 1 }] });
  assert.equal(noAddr.ok, false);
  const r = createOrder({ ...base, fulfillment: "entrega", zoneId, street: "Rua A", number: "10", items: [{ productId: pid("baconix"), qty: 1 }] });
  assert.equal(r.ok, true);
  if (r.ok) assert.equal(r.totalCents, 3050 + 500);
});

test("produto sem preço, indisponível ou ingrediente falso não passam", () => {
  ready();
  assert.equal(createOrder({ ...base, items: [{ productId: pid("ifome-case-one"), qty: 1 }] }).ok, false);
  getDb().prepare("UPDATE products SET available = 0 WHERE slug = 'golden-egg'").run();
  assert.equal(createOrder({ ...base, items: [{ productId: pid("golden-egg"), qty: 1 }] }).ok, false);
  assert.equal(createOrder({ ...base, items: [{ productId: pid("flamor"), qty: 1, removed: ["Caviar"] }] }).ok, false);
  assert.equal(createOrder({ ...base, items: [{ productId: pid("flamor"), qty: 999 }] }).ok, false);
});

test("pedido mínimo e forma de pagamento são validados", () => {
  ready();
  setSettings({ min_order_cents: "5000" });
  assert.equal(createOrder({ ...base, items: [{ productId: pid("flamor"), qty: 1 }] }).ok, false);
  setSettings({ min_order_cents: "0" });
  assert.equal(createOrder({ ...base, paymentMethod: "Bitcoin", items: [{ productId: pid("flamor"), qty: 1 }] }).ok, false);
});

test("loja fechada recusa pedidos", () => {
  ready();
  // Sábado 10:00 em São Paulo = 13:00 UTC
  const sat10 = new Date("2026-12-19T13:00:00Z");
  setSettings({ hours: JSON.stringify([{ day: 6, open: "18:00", close: "23:30" }]) });
  assert.equal(createOrder({ ...base, items: [{ productId: pid("flamor"), qty: 1 }] }, sat10).ok, false);
  const sat19 = new Date("2026-12-19T22:00:00Z");
  assert.equal(createOrder({ ...base, items: [{ productId: pid("flamor"), qty: 1 }] }, sat19).ok, true);
});

test("monte seu burger soma adicionais publicados e respeita mínimos", () => {
  ready();
  const db = getDb();
  db.prepare("UPDATE options SET price_cents = 300, available = 1 WHERE name = 'Brioche'").run();
  db.prepare("UPDATE options SET price_cents = 1500, available = 1 WHERE name = 'Burger artesanal 150 g'").run();
  db.prepare("UPDATE options SET price_cents = 400, available = 1 WHERE name = 'Cheddar'").run();
  const opt = (n: string) => (db.prepare("SELECT id FROM options WHERE name = ?").get(n) as { id: number }).id;
  const build = pid("monte-seu-burger");
  const missingBread = createOrder({ ...base, items: [{ productId: build, qty: 1, options: [{ id: opt("Burger artesanal 150 g"), qty: 1 }] }] });
  assert.equal(missingBread.ok, false);
  const r = createOrder({
    ...base,
    items: [{ productId: build, qty: 1, options: [{ id: opt("Brioche"), qty: 1 }, { id: opt("Burger artesanal 150 g"), qty: 2 }, { id: opt("Cheddar"), qty: 1 }] }],
  });
  assert.equal(r.ok, true);
  if (r.ok) assert.equal(r.totalCents, 300 + 3000 + 400);
  // Opção não publicada (sem preço) é recusada
  const bacon = opt("Bacon");
  assert.equal(createOrder({ ...base, items: [{ productId: build, qty: 1, options: [{ id: opt("Brioche"), qty: 1 }, { id: opt("Burger artesanal 150 g"), qty: 1 }, { id: bacon, qty: 1 }] }] }).ok, false);
});

test("monte seu combo soma os itens escolhidos", () => {
  ready();
  const db = getDb();
  const batatas = (db.prepare("SELECT id FROM categories WHERE slug = 'batatas'").get() as { id: number }).id;
  const bebidas = (db.prepare("SELECT id FROM categories WHERE slug = 'bebidas'").get() as { id: number }).id;
  db.prepare("INSERT INTO products (category_id, slug, name, price_cents) VALUES (?, 'batata-teste', 'Batata teste', 1000)").run(batatas);
  db.prepare("INSERT INTO products (category_id, slug, name, price_cents) VALUES (?, 'refri-teste', 'Refri teste', 600)").run(bebidas);
  const r = createOrder({
    ...base,
    items: [{ productId: pid("monte-seu-combo"), qty: 1, comboPicks: [{ slot: 0, productId: pid("flamor") }, { slot: 1, productId: pid("batata-teste") }, { slot: 2, productId: pid("refri-teste") }] }],
  });
  assert.equal(r.ok, true);
  if (r.ok) assert.equal(r.totalCents, 2799 + 1000 + 600);
  // item em slot errado
  const bad = createOrder({
    ...base,
    items: [{ productId: pid("monte-seu-combo"), qty: 1, comboPicks: [{ slot: 0, productId: pid("refri-teste") }, { slot: 1, productId: pid("batata-teste") }, { slot: 2, productId: pid("refri-teste") }] }],
  });
  assert.equal(bad.ok, false);
});

test("horários atravessando a meia-noite", () => {
  const hours = [{ day: 5, open: "18:00", close: "01:00" }]; // sexta
  assert.equal(isOpenNow(hours, new Date("2026-12-19T03:30:00Z")), true); // sáb 00:30 SP
  assert.equal(isOpenNow(hours, new Date("2026-12-19T04:30:00Z")), false); // sáb 01:30 SP
  assert.equal(isOpenNow([], new Date()), null);
});

test("dinheiro: parse e formatação", () => {
  assert.equal(parseBRL("29,50"), 2950);
  assert.equal(parseBRL("R$ 1.234,56"), 123456);
  assert.equal(parseBRL("abc"), null);
  assert.equal(formatBRL(2799), "R$ 27,99");
});

test("senha com scrypt", () => {
  const h = hashPassword("senha-super-forte");
  assert.ok(verifyPassword("senha-super-forte", h));
  assert.ok(!verifyPassword("errada", h));
});

test("priceLine recusa opção de outro produto", () => {
  const products = new Map<number, MenuProduct>([[1, { id: 1, name: "A", categorySlug: "x", priceCents: 100, available: true, kind: "item", pricingMode: "fixed", comboSlots: [], ingredients: [], groupIds: [] }]]);
  const groups = new Map<number, MenuGroup>([[9, { id: 9, name: "G", minSelect: 0, maxSelect: 2, allowQty: false, options: [{ id: 5, name: "O", priceCents: 50, available: true }] }]]);
  const r = priceLine({ productId: 1, qty: 1, options: [{ id: 5, qty: 1 }], removed: [], comboPicks: [], note: "" }, products, groups);
  assert.equal(r.ok, false);
});
