import { formatBRL } from "./money.ts";
import type { PricedLine } from "./pricing.ts";

export function whatsappLink(phoneDigits: string, text: string) {
  return `https://wa.me/${phoneDigits}?text=${encodeURIComponent(text)}`;
}

export type OrderMessageInput = {
  storeName: string;
  code: string;
  lines: PricedLine[];
  subtotalCents: number;
  deliveryFeeCents: number;
  totalCents: number;
  fulfillment: "entrega" | "retirada";
  customerName: string;
  customerPhone: string;
  address: string;
  zoneName: string;
  paymentMethod: string;
  changeForCents: number | null;
  notes: string;
};

export function buildOrderMessage(o: OrderMessageInput): string {
  const out: string[] = [];
  out.push(`*Pedido ${o.code}* · ${o.storeName}`);
  out.push("");
  for (const l of o.lines) {
    out.push(`${l.qty}x ${l.name} · ${formatBRL(l.totalCents)}`);
    for (const d of l.details) out.push(`   - ${d}`);
    if (l.note) out.push(`   Obs.: ${l.note}`);
  }
  out.push("");
  out.push(`Subtotal: ${formatBRL(o.subtotalCents)}`);
  if (o.fulfillment === "entrega") out.push(`Entrega (${o.zoneName}): ${formatBRL(o.deliveryFeeCents)}`);
  out.push(`*Total: ${formatBRL(o.totalCents)}*`);
  out.push("");
  out.push(`Cliente: ${o.customerName}`);
  out.push(`Telefone: ${o.customerPhone}`);
  if (o.fulfillment === "entrega") out.push(`Entrega em: ${o.address}`);
  else out.push("Vou retirar no balcão.");
  out.push(`Pagamento: ${o.paymentMethod}${o.changeForCents ? ` (troco para ${formatBRL(o.changeForCents)})` : ""}`);
  if (o.notes) out.push(`Observações: ${o.notes}`);
  return out.join("\n");
}
