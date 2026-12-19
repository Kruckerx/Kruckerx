import { notFound } from "next/navigation";
import { getOrderByToken } from "@/lib/orders";
import { getSettings } from "@/lib/repo";
import { whatsappLink } from "@/lib/whatsapp";
import { formatBRL } from "@/lib/money";

export const metadata = { title: "Pedido registrado · iFome Premium Burger", robots: { index: false } };

export default async function OrderPage({ params, searchParams }: { params: Promise<{ code: string }>; searchParams: Promise<{ t?: string }> }) {
  const { code } = await params;
  const { t } = await searchParams;
  const order = t ? (await getOrderByToken(code, t)) : null;
  if (!order) notFound();
  const settings = await getSettings();
  const link = settings.whatsapp ? whatsappLink(settings.whatsapp, order.whatsappMessage) : null;

  return (
    <section className="mx-auto max-w-3xl px-5 pb-24 pt-[calc(var(--header-h)+3rem)] md:px-10">
      <p className="text-cream/60">Pedido {order.code}</p>
      <h1 className="display mt-2 text-[clamp(3rem,10vw,6rem)] uppercase text-cream">Falta um toque.</h1>
      <p className="serif mt-4 max-w-[34ch] text-2xl leading-snug text-cream/80">
        Seu pedido foi registrado. Envie a mensagem no WhatsApp para a loja receber e confirmar.
      </p>

      {link && (
        <a href={link} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-8 w-full sm:w-auto">
          Enviar pedido pelo WhatsApp
        </a>
      )}
      <p className="mt-3 text-sm text-cream/50">
        A confirmação, o tempo de preparo e o pagamento são combinados pela loja no WhatsApp.
      </p>

      <div className="mt-12 rounded-[28px] border border-white/10 p-6 md:p-8">
        <h2 className="display-wide text-xl text-cream">Resumo</h2>
        <ul className="mt-4 divide-y divide-white/5">
          {order.items.map((l, i) => (
            <li key={i} className="flex justify-between gap-4 py-3">
              <div>
                <p className="text-cream">
                  {l.qty}x {l.name}
                </p>
                {l.details.length > 0 && <p className="text-sm text-cream/55">{l.details.join(", ")}</p>}
                {l.note && <p className="text-sm italic text-cream/55">“{l.note}”</p>}
              </div>
              <span className="tnum text-cream">{formatBRL(l.totalCents)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-1 border-t border-white/10 pt-4">
          <div className="flex justify-between text-cream/70"><dt>Subtotal</dt><dd className="tnum">{formatBRL(order.subtotalCents)}</dd></div>
          {order.fulfillment === "entrega" && (
            <div className="flex justify-between text-cream/70"><dt>Entrega ({order.zoneName})</dt><dd className="tnum">{formatBRL(order.deliveryFeeCents)}</dd></div>
          )}
          <div className="flex justify-between pt-2 text-xl text-cream"><dt>Total</dt><dd className="tnum display-wide">{formatBRL(order.totalCents)}</dd></div>
        </dl>
        <p className="mt-6 text-sm text-cream/60">
          {order.fulfillment === "entrega" ? `Entrega em ${order.address}` : "Retirada no balcão"} · Pagamento: {order.paymentMethod}
        </p>
      </div>
    </section>
  );
}
