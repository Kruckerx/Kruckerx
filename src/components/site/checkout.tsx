"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useStore } from "./store";
import { formatBRL, parseBRL } from "@/lib/money";

const FALLBACK_PAYMENT = "Combinar pelo WhatsApp";

export function Checkout() {
  const { priced, subtotalCents, settings, lines, clear, count } = useStore();
  const router = useRouter();
  const canDeliver = settings.deliveryEnabled && settings.zones.length > 0;
  const [fulfillment, setFulfillment] = useState<"entrega" | "retirada">(canDeliver ? "entrega" : "retirada");
  const [form, setForm] = useState({ name: "", phone: "", street: "", number: "", complement: "", reference: "", notes: "", change: "" });
  const [zoneId, setZoneId] = useState<number | null>(null);
  const payments = settings.paymentMethods.length ? settings.paymentMethods : [FALLBACK_PAYMENT];
  const [payment, setPayment] = useState(payments.length === 1 ? payments[0] : "");
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const zone = settings.zones.find((z) => z.id === zoneId);
  const fee = fulfillment === "entrega" ? zone?.feeCents ?? 0 : 0;
  const total = subtotalCents + fee;
  const invalid = priced.some((p) => !p.result.ok);
  const belowMin = subtotalCents < settings.minOrderCents;
  const isCash = /dinheiro/i.test(payment);

  const blocker = useMemo(() => {
    if (!settings.whatsapp) return "Os pedidos online ainda não foram ativados pela loja.";
    if (!settings.acceptingOrders) return "A loja não está recebendo pedidos agora.";
    if (settings.openNow === false) return "A loja está fechada agora. Confira os horários no rodapé.";
    if (!settings.pickupEnabled && !canDeliver) return "Entrega e retirada estão indisponíveis no momento.";
    return null;
  }, [settings, canDeliver]);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (fulfillment === "entrega" && !zone) return setError("Escolha o bairro da entrega.");
    if (!payment) return setError("Escolha a forma de pagamento.");
    setSending(true);
    try {
      const res = await fetch("/api/pedidos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fulfillment,
          customerName: form.name,
          customerPhone: form.phone,
          street: form.street,
          number: form.number,
          complement: form.complement,
          reference: form.reference,
          zoneId: fulfillment === "entrega" ? zoneId : null,
          paymentMethod: payment,
          changeForCents: isCash ? parseBRL(form.change) : null,
          notes: form.notes,
          items: lines.map(({ key: _key, ...l }) => l),
        }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string; code?: string; token?: string };
      if (!data.ok || !data.code || !data.token) {
        setError(data.error ?? "Não foi possível registrar o pedido. Tente de novo.");
        setSending(false);
        return;
      }
      clear();
      router.push(`/pedido/${data.code}?t=${encodeURIComponent(data.token)}`);
    } catch {
      setError("Sem conexão. Verifique a internet e tente de novo.");
      setSending(false);
    }
  }

  if (count === 0 && !sending) {
    return (
      <section className="mx-auto max-w-3xl px-5 pb-24 pt-[calc(var(--header-h)+4rem)] md:px-10">
        <h1 className="display text-[clamp(3rem,10vw,6rem)] uppercase text-cream">Sacola vazia.</h1>
        <p className="mt-4 text-cream/70">Adicione um burger para continuar.</p>
        <Link href="/#new-burgers" className="btn btn-primary mt-8">
          Ver cardápio
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-[1200px] px-5 pb-32 pt-[calc(var(--header-h)+2.5rem)] md:px-10">
      <h1 className="display text-[clamp(3rem,9vw,6.5rem)] uppercase text-cream">Seu pedido</h1>

      {blocker && (
        <p className="mt-6 rounded-2xl border border-ember/40 bg-ember/10 p-4 text-cream" role="alert">
          {blocker}
        </p>
      )}

      <form onSubmit={submit} className="mt-10 grid gap-12 lg:grid-cols-[1.25fr_1fr]" noValidate>
        <div className="space-y-10">
          <fieldset>
            <legend className="display-wide text-xl text-cream">Como você quer receber?</legend>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {(["entrega", "retirada"] as const).map((f) => {
                const enabled = f === "entrega" ? canDeliver : settings.pickupEnabled;
                return (
                  <label
                    key={f}
                    className={`flex min-h-16 cursor-pointer items-center justify-center rounded-2xl border text-center font-semibold transition-colors ${
                      fulfillment === f ? "border-ember bg-ember text-coal" : "border-white/15 text-cream"
                    } ${enabled ? "" : "pointer-events-none opacity-40"}`}
                  >
                    <input type="radio" name="fulfillment" className="sr-only" value={f} checked={fulfillment === f} disabled={!enabled} onChange={() => setFulfillment(f)} />
                    {f === "entrega" ? "Entrega" : "Retirar no balcão"}
                  </label>
                );
              })}
            </div>
            {settings.deliveryEnabled && settings.zones.length === 0 && (
              <p className="mt-2 text-sm text-cream/50">Entrega indisponível: os bairros atendidos ainda não foram cadastrados.</p>
            )}
          </fieldset>

          <fieldset className="grid gap-4 sm:grid-cols-2">
            <legend className="display-wide mb-4 text-xl text-cream">Seus dados</legend>
            <div>
              <label className="label" htmlFor="name">Nome</label>
              <input id="name" className="field" autoComplete="name" required value={form.name} onChange={set("name")} />
            </div>
            <div>
              <label className="label" htmlFor="phone">WhatsApp com DDD</label>
              <input id="phone" className="field" type="tel" inputMode="tel" autoComplete="tel" placeholder="(11) 90000-0000" required value={form.phone} onChange={set("phone")} />
            </div>
          </fieldset>

          {fulfillment === "entrega" && (
            <fieldset className="grid gap-4 sm:grid-cols-[2fr_1fr]">
              <legend className="display-wide mb-4 text-xl text-cream">Endereço</legend>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="zone">Bairro</label>
                <select id="zone" className="field" value={zoneId ?? ""} onChange={(e) => setZoneId(e.target.value ? Number(e.target.value) : null)} required>
                  <option value="">Escolha o bairro</option>
                  {settings.zones.map((z) => (
                    <option key={z.id} value={z.id}>
                      {z.name} · {z.feeCents ? formatBRL(z.feeCents) : "entrega grátis"}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="street">Rua</label>
                <input id="street" className="field" autoComplete="address-line1" required value={form.street} onChange={set("street")} />
              </div>
              <div>
                <label className="label" htmlFor="number">Número</label>
                <input id="number" className="field" inputMode="numeric" required value={form.number} onChange={set("number")} />
              </div>
              <div>
                <label className="label" htmlFor="complement">Complemento</label>
                <input id="complement" className="field" autoComplete="address-line2" value={form.complement} onChange={set("complement")} />
              </div>
              <div>
                <label className="label" htmlFor="reference">Referência</label>
                <input id="reference" className="field" value={form.reference} onChange={set("reference")} />
              </div>
            </fieldset>
          )}

          <fieldset>
            <legend className="display-wide text-xl text-cream">Pagamento</legend>
            <p className="mt-1 text-sm text-cream/50">O pagamento é feito na entrega ou na retirada. Nada é cobrado pelo site.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {payments.map((m) => (
                <label key={m} className={`flex min-h-12 cursor-pointer items-center rounded-full border px-5 text-sm font-semibold ${payment === m ? "border-ember bg-ember text-coal" : "border-white/15 text-cream"}`}>
                  <input type="radio" name="payment" className="sr-only" value={m} checked={payment === m} onChange={() => setPayment(m)} />
                  {m}
                </label>
              ))}
            </div>
            {isCash && (
              <div className="mt-4 max-w-xs">
                <label className="label" htmlFor="change">Troco para quanto? (opcional)</label>
                <input id="change" className="field" inputMode="decimal" placeholder="Ex.: 100,00" value={form.change} onChange={set("change")} />
              </div>
            )}
          </fieldset>

          <div>
            <label className="label" htmlFor="notes">Observações do pedido</label>
            <textarea id="notes" className="field min-h-24" maxLength={300} value={form.notes} onChange={set("notes")} />
          </div>
        </div>

        <aside className="lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] lg:self-start">
          <div className="rounded-[28px] border border-white/10 bg-graphite p-6">
            <h2 className="display-wide text-xl text-cream">Resumo</h2>
            <ul className="mt-4 divide-y divide-white/5">
              {priced.map(({ line, result }) => (
                <li key={line.key} className="flex justify-between gap-4 py-3 text-sm">
                  {result.ok ? (
                    <>
                      <div>
                        <p className="text-cream">{result.line.qty}x {result.line.name}</p>
                        {result.line.details.length > 0 && <p className="text-cream/50">{result.line.details.join(", ")}</p>}
                      </div>
                      <span className="tnum text-cream">{formatBRL(result.line.totalCents)}</span>
                    </>
                  ) : (
                    <p className="text-ember">{result.error}</p>
                  )}
                </li>
              ))}
            </ul>
            <dl className="mt-4 space-y-1 border-t border-white/10 pt-4 text-cream/70">
              <div className="flex justify-between"><dt>Subtotal</dt><dd className="tnum">{formatBRL(subtotalCents)}</dd></div>
              {fulfillment === "entrega" && (
                <div className="flex justify-between">
                  <dt>Entrega</dt>
                  <dd className="tnum">{zone ? (zone.feeCents ? formatBRL(zone.feeCents) : "Grátis") : "Escolha o bairro"}</dd>
                </div>
              )}
              <div className="flex items-baseline justify-between pt-2 text-cream">
                <dt className="text-lg">Total</dt>
                <dd className="tnum display-wide text-3xl">{formatBRL(total)}</dd>
              </div>
            </dl>
            {belowMin && <p className="mt-3 text-sm text-ember">Pedido mínimo de {formatBRL(settings.minOrderCents)}.</p>}
            {error && (
              <p className="mt-4 text-sm text-ember" role="alert">
                {error}
              </p>
            )}
            <button type="submit" className="btn btn-primary mt-6 w-full" disabled={sending || !!blocker || invalid || belowMin}>
              {sending ? "Registrando pedido…" : "Registrar pedido"}
            </button>
            <p className="mt-3 text-xs leading-relaxed text-cream/45">
              Na próxima tela você envia a mensagem pronta para a loja no WhatsApp. A loja confirma por lá.
            </p>
          </div>
        </aside>
      </form>
    </section>
  );
}
