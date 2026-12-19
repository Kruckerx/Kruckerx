import Link from "next/link";
import { listOrders, ORDER_STATUSES } from "@/lib/orders";
import { getSettings, listProducts, listOptionGroups, listZones } from "@/lib/repo";
import { formatBRL } from "@/lib/money";
import { setOrderStatusAction } from "../actions";
import { PageTitle, Panel } from "@/components/admin/fields";

function fmtDate(sqlite: string) {
  const d = new Date(sqlite.replace(" ", "T") + "Z");
  return new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" }).format(d);
}

export default async function OrdersPage() {
  const orders = await listOrders(100);
  const s = await getSettings();
  const review = (await listProducts()).filter((p) => p.needsReview);
  const unpricedOptions = (await listOptionGroups()).flatMap((g) => g.options).filter((o) => o.priceCents == null).length;
  const todo: { text: string; href: string }[] = [];
  if (!s.whatsapp) todo.push({ text: "Cadastrar o WhatsApp da loja (sem ele o site não recebe pedidos).", href: "/admin/loja" });
  if ((await listZones()).length === 0) todo.push({ text: "Cadastrar bairros e taxas de entrega.", href: "/admin/entrega" });
  if (s.hours.length === 0) todo.push({ text: "Definir horários de funcionamento.", href: "/admin/horarios" });
  if (s.paymentMethods.length === 0) todo.push({ text: "Informar as formas de pagamento aceitas.", href: "/admin/loja" });
  if (review.length) todo.push({ text: `${review.length} produtos com descrição, preço ou foto a completar.`, href: "/admin/produtos?filtro=revisar" });
  if (unpricedOptions) todo.push({ text: `${unpricedOptions} adicionais sem preço (ficam ocultos no site).`, href: "/admin/adicionais" });

  return (
    <>
      <PageTitle sub="Pedidos registrados pelo site. Cada pedido é enviado pelo cliente no WhatsApp da loja.">Pedidos</PageTitle>

      {todo.length > 0 && (
        <div className="mb-8">
          <Panel title="Para publicar o site">
            <ul className="space-y-2">
              {todo.map((t) => (
                <li key={t.text}>
                  <Link href={t.href} className="flex items-start gap-3 text-cream/85 hover:text-cream">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ember" />
                    {t.text}
                  </Link>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      )}

      {orders.length === 0 ? (
        <p className="text-cream/60">Nenhum pedido ainda.</p>
      ) : (
        <ul className="space-y-4">
          {orders.map((o) => (
            <li key={o.id} className="rounded-[20px] border border-white/10 bg-graphite p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="display-wide text-lg text-cream">
                    {o.code} <span className="text-cream/50">· {o.customerName}</span>
                  </p>
                  <p className="text-sm text-cream/55">
                    {fmtDate(o.createdAt)} · {o.customerPhone} · {o.fulfillment === "entrega" ? o.address : "Retirada"}
                  </p>
                </div>
                <div className="text-right">
                  <p className="tnum display-wide text-xl text-cream">{formatBRL(o.totalCents)}</p>
                  <p className="text-sm text-cream/55">{o.paymentMethod}{o.changeForCents ? ` · troco p/ ${formatBRL(o.changeForCents)}` : ""}</p>
                </div>
              </div>
              <ul className="mt-3 text-sm text-cream/80">
                {o.items.map((l, i) => (
                  <li key={i}>
                    {l.qty}x {l.name}
                    {l.details.length ? <span className="text-cream/50"> ({l.details.join(", ")})</span> : null}
                    {l.note ? <span className="italic text-cream/50"> “{l.note}”</span> : null}
                  </li>
                ))}
              </ul>
              {o.notes && <p className="mt-2 text-sm text-cream/60">Obs.: {o.notes}</p>}
              <form action={setOrderStatusAction} className="mt-4 flex flex-wrap items-center gap-2">
                <input type="hidden" name="id" value={o.id} />
                {ORDER_STATUSES.map((st) => (
                  <button
                    key={st}
                    name="status"
                    value={st}
                    className={`min-h-9 rounded-full border px-3 text-xs ${o.status === st ? "border-ember bg-ember text-coal" : "border-white/15 text-cream/70 hover:border-white/40"}`}
                  >
                    {st}
                  </button>
                ))}
              </form>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
