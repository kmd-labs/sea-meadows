/** Locale-aware number formatting (Polish: comma decimal, space thousands; true minus sign when signed). */
export function fmt(v: number | null | undefined, digits = 0, lang: string = 'en', signed = false): string {
  if (v === null || v === undefined || Number.isNaN(v)) return '–';
  const s = new Intl.NumberFormat(lang === 'pl' ? 'pl-PL' : 'en-GB', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
    useGrouping: true
  }).format(Math.abs(v));
  const sign = v < 0 ? '−' : signed && v > 0 ? '+' : '';
  return sign + s;
}
