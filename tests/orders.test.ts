import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { openDatabase, setDbForTests, getDb } from "../src/lib/db.ts";
import { createOrder, getOrderByToken } from "../src/lib/orders.ts";
import { getPublicMenu, setSettings, listProducts } from "../src/lib/repo.ts";
import { isOpenNow } from "../src/lib/hours.ts";
import { priceLine, type MenuGroup, type MenuProduct } from "../src/lib/pricing.ts";
import { parseBRL, formatBRL } from "../src/lib/money.ts";
import { hashPassword, verifyPassword } from "../src/lib/password.ts";

const pid = async (slug: string) => (await listProducts()).find((p) => p.slug === slug)!.id;

beforeEach(async () => {
  setDbForTests(await openDatabase(":memory:"));
});

async function ready() {
  await setSettings({ whatsapp: "5511900000000", payment_methods: JSON.stringify(["Pix", "Dinheiro"]) });
  await (await getDb()).prepare("INSERT INTO delivery_zones (name, fee_cents, active) VALUES ('Centro', 500, 1)").run();
}

const base = {
  fulfillment: "retirada",
  customerName: "Cliente Teste",
  customerPhone: "(11) 91234-5678",
  paymentMethod: "Pix",
};

test("seed traz os preços do briefing", async () => {
  const p = await listProducts();
  const price = (slug: string) => p.find((x) => x.slug === slug)?.priceCents;
  assert.equal(price("flamor"), 2799);
  assert.equal(price("smoke-rush"), 2950);
  assert.equal(price("secret-crown"), 2999);
  assert.equal(price("baconix"), 3050);
  assert.equal(price("golden-egg"), 3099);
  assert.equal(price("smash-burger-original"), 2499);
  assert.equal(price("x-gourmet-duplo"), 4399);
  assert.equal(price("ifome-case-one"), 4799);
  assert.equal(price("ifome-case-duo"), 6899);
  assert.equal(price("mini-barca"), 5990);
  assert.equal(price("barca"), 7990);
  assert.equal(price("navio"), 10550);
  assert.equal(price("batatas-palito"), 1700);
  assert.equal(price("coca-cola-zero-lata"), 780);
  // esgotados entram indisponíveis
  assert.equal(p.find((x) => x.slug === "chicken-melt")?.available, false);
  assert.equal(p.find((x) => x.slug === "pack-one")?.available, false);
});

test("cada item está na categoria certa", async () => {
  const p = await listProducts();
  const cat = (slug: string) => p.find((x) => x.slug === slug)?.categorySlug;
  assert.equal(cat("flamor"), "new-burgers");
  assert.equal(cat("cheese-crispy"), "originals");
  assert.equal(cat("combo-dois-burgers"), "combos");
  assert.equal(cat("navio"), "piscina-de-cheddar");
  assert.equal(cat("monte-sua-batata"), "monte-o-seu");
  assert.equal(cat("batatas-palito"), "batatas");
  assert.equal(cat("fanta-laranja-lata"), "bebidas");
  // personalizações não viram produtos
  assert.equal(p.some((x) => x.name === "Bacon picado"), false);
});

test("pedido sem WhatsApp configurado é recusado", async () => {
  const r = await createOrder({ ...base, items: [{ productId: await pid("flamor"), qty: 1 }] });
  assert.equal(r.ok, false);
});

test("pedido de retirada é registrado com total recalculado no servidor", async () => {
  await ready();
  const r = await createOrder({ ...base, items: [{ productId: await pid("flamor"), qty: 2, removed: ["Picles crocante"] }] });
  assert.equal(r.ok, true);
  if (!r.ok) return;
  assert.equal(r.totalCents, 5598);
  assert.match(r.whatsappUrl, /^https:\/\/wa\.me\/5511900000000\?text=/);
  const saved = (await getOrderByToken(r.code, r.token))!;
  assert.equal(saved.items[0].details[0], "Sem picles crocante");
  assert.equal((await getOrderByToken(r.code, "token-errado")), null);
});

test("entrega soma taxa do bairro e exige endereço", async () => {
  await ready();
  const zoneId = ((await (await getDb()).prepare("SELECT id FROM delivery_zones").get()) as { id: number }).id;
  const noAddr = await createOrder({ ...base, fulfillment: "entrega", zoneId, items: [{ productId: await pid("baconix"), qty: 1 }] });
  assert.equal(noAddr.ok, false);
  const r = await createOrder({ ...base, fulfillment: "entrega", zoneId, street: "Rua A", number: "10", items: [{ productId: await pid("baconix"), qty: 1 }] });
  assert.equal(r.ok, true);
  if (r.ok) assert.equal(r.totalCents, 3050 + 500);
});

test("produto sem preço, indisponível ou ingrediente falso não passam", async () => {
  await ready();
  assert.equal((await createOrder({ ...base, items: [{ productId: await pid("chicken-melt"), qty: 1 }] })).ok, false);
  await (await getDb()).prepare("UPDATE products SET available = 0 WHERE slug = 'golden-egg'").run();
  assert.equal((await createOrder({ ...base, items: [{ productId: await pid("golden-egg"), qty: 1 }] })).ok, false);
  assert.equal((await createOrder({ ...base, items: [{ productId: await pid("flamor"), qty: 1, removed: ["Caviar"] }] })).ok, false);
  assert.equal((await createOrder({ ...base, items: [{ productId: await pid("flamor"), qty: 999 }] })).ok, false);
});

test("pedido mínimo e forma de pagamento são validados", async () => {
  await ready();
  await setSettings({ min_order_cents: "5000" });
  assert.equal((await createOrder({ ...base, items: [{ productId: await pid("flamor"), qty: 1 }] })).ok, false);
  await setSettings({ min_order_cents: "0" });
  assert.equal((await createOrder({ ...base, paymentMethod: "Bitcoin", items: [{ productId: await pid("flamor"), qty: 1 }] })).ok, false);
});

test("loja fechada recusa pedidos", async () => {
  await ready();
  // Sábado 10:00 em São Paulo = 13:00 UTC
  const sat10 = new Date("2026-12-19T13:00:00Z");
  await setSettings({ hours: JSON.stringify([{ day: 6, open: "18:00", close: "23:30" }]) });
  assert.equal((await createOrder({ ...base, items: [{ productId: await pid("flamor"), qty: 1 }] }, sat10)).ok, false);
  const sat19 = new Date("2026-12-19T22:00:00Z");
  assert.equal((await createOrder({ ...base, items: [{ productId: await pid("flamor"), qty: 1 }] }, sat19)).ok, true);
});

const opt = async (group: string, name: string) =>
  ((await (await getDb()).prepare("SELECT o.id FROM options o JOIN option_groups g ON g.id = o.group_id WHERE g.name = ? AND o.name = ?").get(group, name)) as { id: number }).id;

test("monte seu burger: base + adicionais, respeitando obrigatórios", async () => {
  await ready();
  const build = await pid("monte-seu-burger");
  const pao = await opt("Pães", "Pão de Brioche pincelado");
  const carne = await opt("Burgers", "Burger artesanal 180g");
  const cheddar = await opt("Queijos", "Queijo cheddar");
  const bacon = await opt("Complementos", "Bacon picado");
  const sache = await opt("Sachês", "Ketchup e maionese");
  const missingBread = await createOrder({ ...base, items: [{ productId: build, qty: 1, options: [{ id: carne, qty: 1 }, { id: sache, qty: 1 }] }] });
  assert.equal(missingBread.ok, false);
  const r = (await createOrder({
    ...base,
    items: [{ productId: build, qty: 2, options: [{ id: pao, qty: 1 }, { id: carne, qty: 2 }, { id: cheddar, qty: 1 }, { id: bacon, qty: 1 }, { id: sache, qty: 1 }] }],
  }));
  assert.equal(r.ok, true);
  if (r.ok) assert.equal(r.totalCents, 2 * (2150 + 600 + 2 * 1200 + 400 + 500));
  // opção de outro produto é recusada
  assert.equal((await createOrder({ ...base, items: [{ productId: build, qty: 1, options: [{ id: pao, qty: 1 }, { id: carne, qty: 1 }, { id: sache, qty: 1 }, { id: await opt("Molhos à parte", "Molho rosé"), qty: 1 }] }] })).ok, false);
});

test("monte sua batata: base + ingredientes, máximo de 2", async () => {
  await ready();
  const batata = await pid("monte-sua-batata");
  const palito = await opt("Palito de dente", "Com certeza");
  const ok = await createOrder({ ...base, items: [{ productId: batata, qty: 1, options: [{ id: palito, qty: 1 }, { id: await opt("Ingredientes", "Cheddar"), qty: 1 }, { id: await opt("Ingredientes", "Bacon picado"), qty: 1 }, { id: await opt("Molhos à parte", "Maionese verde"), qty: 2 }] }] });
  assert.equal(ok.ok, true);
  if (ok.ok) assert.equal(ok.totalCents, 2750 + 499 + 399 + 2 * 350);
  const tooMany = await createOrder({ ...base, items: [{ productId: batata, qty: 1, options: [{ id: palito, qty: 1 }, { id: await opt("Ingredientes", "Cheddar"), qty: 1 }, { id: await opt("Ingredientes", "Bacon picado"), qty: 1 }, { id: await opt("Ingredientes", "Mussarela"), qty: 1 }] }] });
  assert.equal(tooMany.ok, false);
});

test("combos: preço fixo e combo de 2 burgers", async () => {
  await ready();
  const one = await createOrder({ ...base, items: [{ productId: await pid("ifome-case-one"), qty: 1 }] });
  assert.equal(one.ok, true);
  if (one.ok) assert.equal(one.totalCents, 4799);
  const c2 = await pid("combo-dois-burgers");
  const r = await createOrder({ ...base, items: [{ productId: c2, qty: 1, options: [{ id: await opt("Escolha 2 burgers", "Flamor"), qty: 1 }, { id: await opt("Escolha 2 burgers", "Golden Egg"), qty: 1 }] }] });
  assert.equal(r.ok, true);
  if (r.ok) assert.equal(r.totalCents, 2650 + 2999);
  const one1 = await createOrder({ ...base, items: [{ productId: c2, qty: 1, options: [{ id: await opt("Escolha 2 burgers", "Flamor"), qty: 1 }] }] });
  assert.equal(one1.ok, false);
});

test("monte seu combo soma os itens escolhidos", async () => {
  await ready();
  const r = (await createOrder({
    ...base,
    items: [{ productId: await pid("monte-seu-combo"), qty: 1, comboPicks: [{ slot: 0, productId: await pid("flamor") }, { slot: 1, productId: await pid("batatas-palito") }, { slot: 2, productId: await pid("coca-cola-lata") }] }],
  }));
  assert.equal(r.ok, true);
  if (r.ok) assert.equal(r.totalCents, 2799 + 1700 + 800);
  const bad = (await createOrder({
    ...base,
    items: [{ productId: await pid("monte-seu-combo"), qty: 1, comboPicks: [{ slot: 0, productId: await pid("coca-cola-lata") }, { slot: 1, productId: await pid("batatas-palito") }, { slot: 2, productId: await pid("coca-cola-lata") }] }],
  }));
  assert.equal(bad.ok, false);
});

test("pedido abaixo do mínimo de R$26 é recusado", async () => {
  await ready();
  assert.equal((await createOrder({ ...base, items: [{ productId: await pid("fanta-laranja-lata"), qty: 1 }] })).ok, false);
});

test("horários atravessando a meia-noite", async () => {
  const hours = [{ day: 5, open: "18:00", close: "01:00" }]; // sexta
  assert.equal(isOpenNow(hours, new Date("2026-12-19T03:30:00Z")), true); // sáb 00:30 SP
  assert.equal(isOpenNow(hours, new Date("2026-12-19T04:30:00Z")), false); // sáb 01:30 SP
  assert.equal(isOpenNow([], new Date()), null);
});

test("dinheiro: parse e formatação", async () => {
  assert.equal(parseBRL("29,50"), 2950);
  assert.equal(parseBRL("R$ 1.234,56"), 123456);
  assert.equal(parseBRL("abc"), null);
  assert.equal(formatBRL(2799), "R$ 27,99");
});

test("senha com scrypt", async () => {
  const h = hashPassword("senha-super-forte");
  assert.ok(verifyPassword("senha-super-forte", h));
  assert.ok(!verifyPassword("errada", h));
});

test("priceLine recusa opção de outro produto", async () => {
  const products = new Map<number, MenuProduct>([[1, { id: 1, name: "A", categorySlug: "x", priceCents: 100, available: true, kind: "item", pricingMode: "fixed", comboSlots: [], ingredients: [], groupIds: [] }]]);
  const groups = new Map<number, MenuGroup>([[9, { id: 9, name: "G", minSelect: 0, maxSelect: 2, allowQty: false, options: [{ id: 5, name: "O", priceCents: 50, available: true }] }]]);
  const r = priceLine({ productId: 1, qty: 1, options: [{ id: 5, qty: 1 }], removed: [], comboPicks: [], note: "" }, products, groups);
  assert.equal(r.ok, false);
});
