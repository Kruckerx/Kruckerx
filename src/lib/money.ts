const fmt = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export function formatBRL(cents: number): string {
  return fmt.format(cents / 100).replace(/\u00a0/g, " ");
}

/** Converte "29,50" | "29.50" | "R$ 29,50" em centavos. Retorna null se vazio/inválido. */
export function parseBRL(input: string | null | undefined): number | null {
  if (input == null) return null;
  const clean = String(input).replace(/[R$\s]/g, "").trim();
  if (!clean) return null;
  const normalized = clean.includes(",") ? clean.replace(/\./g, "").replace(",", ".") : clean;
  const n = Number(normalized);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(n * 100);
}

export function centsToInput(cents: number | null | undefined): string {
  if (cents == null) return "";
  return (cents / 100).toFixed(2).replace(".", ",");
}
