/**
 * Locale-aware number formatting (Polish: comma decimal, space thousands from five digits up, as Polish typography
 * and CLDR have it, so a four-digit figure in a monospaced face does not read as two numbers; true minus sign when
 * signed).
 */
export function fmt(v: number | null | undefined, digits = 0, lang: string = 'en', signed = false): string {
  if (v === null || v === undefined || Number.isNaN(v)) return '–';
  const s = new Intl.NumberFormat(lang === 'pl' ? 'pl-PL' : 'en-GB', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  }).format(Math.abs(v));
  const sign = v < 0 ? '−' : signed && v > 0 ? '+' : '';
  return sign + s;
}

/** A range of two formatted numbers: a plain en dash, spaced when either side has a thousands space. */
export function range(lo: string, hi: string): string {
  return /\s/.test(lo + hi) ? `${lo} – ${hi}` : `${lo}–${hi}`;
}
