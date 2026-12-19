export type HoursRow = { day: number; open: string; close: string };

export const DAY_NAMES = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function isValidTime(t: string) {
  return TIME_RE.test(t);
}

function toMin(t: string) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

/** Dia da semana (0=domingo) e minutos do dia no fuso de Itatiba. */
export function nowInSaoPaulo(date = new Date()): { day: number; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Sao_Paulo",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const wd = parts.find((p) => p.type === "weekday")!.value;
  const hour = Number(parts.find((p) => p.type === "hour")!.value);
  const minute = Number(parts.find((p) => p.type === "minute")!.value);
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(wd);
  return { day, minutes: hour * 60 + minute };
}

/**
 * null  → horários ainda não configurados (o site não bloqueia pedidos por horário)
 * true  → aberto agora
 * false → fechado agora
 * Turnos que passam da meia-noite (ex.: 18:00–01:00) são considerados.
 */
export function isOpenNow(hours: HoursRow[], date = new Date()): boolean | null {
  const valid = hours.filter((h) => isValidTime(h.open) && isValidTime(h.close));
  if (valid.length === 0) return null;
  const { day, minutes } = nowInSaoPaulo(date);
  const prev = (day + 6) % 7;
  return valid.some((h) => {
    const o = toMin(h.open);
    const c = toMin(h.close);
    if (c > o) return h.day === day && minutes >= o && minutes < c;
    // atravessa a meia-noite
    return (h.day === day && minutes >= o) || (h.day === prev && minutes < c);
  });
}

export function describeHours(hours: HoursRow[]): { day: string; ranges: string[] }[] {
  return DAY_NAMES.map((name, day) => ({
    day: name,
    ranges: hours
      .filter((h) => h.day === day && isValidTime(h.open) && isValidTime(h.close))
      .sort((a, b) => toMin(a.open) - toMin(b.open))
      .map((h) => `${h.open} às ${h.close}`),
  }));
}
