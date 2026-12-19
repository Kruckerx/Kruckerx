"use client";

import type { MenuGroup } from "@/lib/pricing";
import { formatBRL } from "@/lib/money";

export type Selection = Record<number, number>; // optionId -> qty

export function groupCount(g: MenuGroup, sel: Selection) {
  return g.options.reduce((s, o) => s + (sel[o.id] ?? 0), 0);
}

export function toggleOption(g: MenuGroup, sel: Selection, optionId: number, delta: number): Selection {
  const next = { ...sel };
  const current = next[optionId] ?? 0;
  if (g.maxSelect === 1 && !g.allowQty) {
    // comportamento de rádio
    for (const o of g.options) delete next[o.id];
    if (current === 0 || g.minSelect > 0) next[optionId] = 1;
    return next;
  }
  const total = groupCount(g, sel);
  const target = Math.max(0, current + delta);
  if (delta > 0 && total >= g.maxSelect) return sel;
  if (!g.allowQty && target > 1) return sel;
  if (target === 0) delete next[optionId];
  else next[optionId] = target;
  return next;
}

export function OptionGroupPicker({
  group,
  selection,
  onChange,
  tone = "dark",
}: {
  group: MenuGroup;
  selection: Selection;
  onChange: (s: Selection) => void;
  tone?: "dark";
}) {
  const count = groupCount(group, selection);
  const rule =
    group.minSelect > 0
      ? group.maxSelect === 1
        ? "Obrigatório, escolha 1"
        : `Obrigatório, de ${group.minSelect} a ${group.maxSelect}`
      : group.maxSelect === 1
        ? "Opcional, até 1"
        : `Opcional, até ${group.maxSelect}`;
  return (
    <fieldset className="min-w-0" data-tone={tone}>
      <legend className="flex w-full items-baseline justify-between gap-4">
        <span className="display-wide text-lg text-cream">{group.name}</span>
        <span className="text-xs text-cream/50">
          {rule}
          {group.maxSelect > 1 && ` · ${count}/${group.maxSelect}`}
        </span>
      </legend>
      <ul className="mt-3 divide-y divide-white/5 rounded-2xl border border-white/10">
        {group.options.map((o) => {
          const q = selection[o.id] ?? 0;
          const radio = group.maxSelect === 1 && !group.allowQty;
          const full = count >= group.maxSelect && q === 0;
          return (
            <li key={o.id} className="flex min-h-14 items-center justify-between gap-3 px-4 py-2">
              <button
                type="button"
                role={radio ? "radio" : "checkbox"}
                aria-checked={q > 0}
                disabled={full && !radio}
                onClick={() => onChange(toggleOption(group, selection, o.id, q > 0 && !group.allowQty ? -1 : 1))}
                className="flex flex-1 items-center gap-3 text-left disabled:opacity-40"
              >
                <span
                  className={`grid h-5 w-5 shrink-0 place-items-center border transition-colors ${radio ? "rounded-full" : "rounded-md"} ${
                    q > 0 ? "border-ember bg-ember" : "border-white/30"
                  }`}
                  aria-hidden="true"
                >
                  {q > 0 && <span className="h-2 w-2 rounded-full bg-coal" />}
                </span>
                <span className="text-[0.97rem] text-cream">{o.name}</span>
              </button>
              <span className="tnum text-sm text-cream/60">{o.priceCents ? `+ ${formatBRL(o.priceCents)}` : "sem custo"}</span>
              {group.allowQty && q > 0 && (
                <span className="flex items-center gap-1">
                  <button type="button" className="grid h-9 w-9 place-items-center rounded-full border border-white/15" aria-label={`Menos ${o.name}`} onClick={() => onChange(toggleOption(group, selection, o.id, -1))}>
                    −
                  </button>
                  <span className="tnum w-5 text-center text-sm">{q}</span>
                  <button type="button" className="grid h-9 w-9 place-items-center rounded-full border border-white/15 disabled:opacity-30" aria-label={`Mais ${o.name}`} disabled={count >= group.maxSelect} onClick={() => onChange(toggleOption(group, selection, o.id, 1))}>
                    +
                  </button>
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </fieldset>
  );
}

export function selectionToOptions(sel: Selection) {
  return Object.entries(sel)
    .filter(([, q]) => q > 0)
    .map(([id, qty]) => ({ id: Number(id), qty }));
}
