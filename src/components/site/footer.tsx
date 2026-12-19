"use client";

import { useStore } from "./store";
import { Wordmark } from "./wordmark";
import { formatBRL } from "@/lib/money";

const NAV = [
  ["#new-burgers", "New Burgers"],
  ["#originals", "iFome Originals"],
  ["#combos", "Combos"],
  ["#piscina", "Piscina de Cheddar"],
  ["#monte", "Monte o seu"],
  ["#acompanhamentos", "Batata e bebida"],
] as const;

export function Footer() {
  const { settings } = useStore();
  const hasHours = settings.hours.some((h) => h.ranges.length > 0);
  const insta = settings.instagram.replace(/^@/, "").replace(/^https?:\/\/(www\.)?instagram\.com\//, "").replace(/\/$/, "");
  return (
    <footer className="relative overflow-hidden bg-coal px-5 pb-28 pt-16 md:px-10 md:pt-24 md:pb-12" aria-labelledby="footer-title">
      <div className="mx-auto max-w-[1600px]">
        <h2 id="footer-title" className="display text-[clamp(3rem,9vw,8rem)] uppercase text-cream">
          Bateu a fome?
        </h2>
        <div className="mt-10 grid gap-10 border-t border-white/10 pt-10 sm:grid-cols-2 lg:grid-cols-4 md:mt-14">
          <div>
            <h3 className="text-sm text-cream/50">Onde estamos</h3>
            <p className="mt-3 text-lg text-cream">{settings.address || settings.city}</p>
            <h3 className="mt-8 text-sm text-cream/50">Entrega</h3>
            <ul className="mt-3 space-y-1 text-cream">
              <li>Somente delivery</li>
              {settings.deliveryEta && <li>Tempo estimado: {settings.deliveryEta}</li>}
              {settings.minOrderCents > 0 && <li>Pedido mínimo: {formatBRL(settings.minOrderCents)}</li>}
            </ul>
          </div>
          <div>
            <h3 className="text-sm text-cream/50">Horários</h3>
            {hasHours ? (
              <dl className="mt-3 space-y-1">
                {settings.hours.map((h) => (
                  <div key={h.day} className="flex justify-between gap-6 text-cream">
                    <dt className="text-cream/70">{h.day}</dt>
                    <dd className="tnum">{h.ranges.length ? h.ranges.join(", ") : "Fechado"}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="mt-3 text-cream/60">{settings.whatsapp ? "Consulte pelo WhatsApp." : "Horários ainda não cadastrados."}</p>
            )}
            {settings.openNow !== null && (
              <p className={`mt-4 inline-flex items-center gap-2 text-sm ${settings.openNow ? "text-[#8BD17C]" : "text-cream/60"}`}>
                <span className={`h-2 w-2 rounded-full ${settings.openNow ? "bg-[#8BD17C]" : "bg-cream/40"}`} />
                {settings.openNow ? "Aberto agora" : "Fechado agora"}
              </p>
            )}
          </div>
          <div>
            <h3 className="text-sm text-cream/50">Fale com a gente</h3>
            <ul className="mt-3 space-y-2 text-lg">
              {settings.whatsapp && (
                <li>
                  <a className="text-cream underline-offset-4 hover:underline" href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noopener noreferrer">
                    WhatsApp
                  </a>
                </li>
              )}
              {insta && (
                <li>
                  <a className="text-cream underline-offset-4 hover:underline" href={`https://instagram.com/${insta}`} target="_blank" rel="noopener noreferrer">
                    @{insta}
                  </a>
                </li>
              )}
              {!settings.whatsapp && !insta && <li className="text-cream/60">Contatos ainda não cadastrados.</li>}
            </ul>
          </div>
          <nav aria-label="Cardápio">
            <h3 className="text-sm text-cream/50">Cardápio</h3>
            <ul className="mt-3 space-y-2">
              {NAV.map(([href, label]) => (
                <li key={href}>
                  <a className="text-cream/85 underline-offset-4 hover:text-ember hover:underline" href={href}>{label}</a>
                </li>
              ))}
              <li><a className="text-cream/85 underline-offset-4 hover:text-ember hover:underline" href="/pedido">Minha sacola</a></li>
            </ul>
          </nav>
        </div>
        <div className="mt-14 flex md:mt-20 flex-wrap items-end justify-between gap-4 text-sm text-cream/40">
          <Wordmark />
          <span>© iFome Premium Burger · Itatiba, SP. Fotos oficiais dos produtos em produção.</span>
        </div>
      </div>
    </footer>
  );
}
