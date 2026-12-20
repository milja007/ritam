import { CALORIE_ENTRY_MAX, MONEY_MAX_CENTS } from '@/core/domain';

const locale = (language: string) => (language.startsWith('en') ? 'en-IE' : 'hr-HR');

/** Iznos u centima kao euri na jeziku appa („12,50 €“ / „€12.50“). */
export function formatEuro(cents: number, language: string): string {
  return new Intl.NumberFormat(locale(language), { style: 'currency', currency: 'EUR' }).format(cents / 100);
}

/** Kalorije s razmakom tisućica na jeziku appa („2 200“). */
export function formatKcal(kcal: number, language: string): string {
  return new Intl.NumberFormat(locale(language), { maximumFractionDigits: 0 }).format(kcal);
}

/** Oznaka tisućica na jeziku appa: „1.250,00“ na hrvatskom, „1,250.00“ na engleskom. */
const groupMark = (language: string) => (language.startsWith('en') ? ',' : '.');

/**
 * Ukloni oznake tisućica kad su točno na mjestu („1.250“, „12.500,00“); inače tekst ostaje kakav je,
 * pa ga provjera odbije. Druga oznaka nije tisućica: „12,555“ na hrvatskom je tipfeler, ne 12 555.
 */
function withoutGroups(text: string, language: string): string {
  const mark = groupMark(language);
  const pattern = mark === ',' ? /^\d{1,3}(?:,\d{3})+(?=\.|$)/ : /^\d{1,3}(?:\.\d{3})+(?=,|$)/;
  return text.replace(pattern, (whole) => whole.split(mark).join(''));
}

/**
 * Upisani iznos u eurima → centi. Prihvaća „12“, „12,5“, „12.50“, „1 250,00“ i iznos kako ga app
 * prikazuje („1.250,00“ / „1,250.00“); najviše dvije decimale, pozitivan i ne veći od granice.
 * Inače `null`.
 */
export function parseEuroCents(text: string, language: string): number | null {
  const compact = withoutGroups(text.replace(/[\s€]/g, ''), language);
  const match = /^(\d+)(?:[.,](\d{1,2}))?$/.exec(compact);
  if (!match) return null;
  const cents = Number(match[1]) * 100 + Number((match[2] ?? '0').padEnd(2, '0'));
  return cents >= 1 && cents <= MONEY_MAX_CENTS ? cents : null;
}

/** Upisano stanje → centi: kao iznos, ali stanje smije biti i 0 ili u minusu („-50“). */
export function parseBalanceCents(text: string, language: string): number | null {
  const compact = text.replace(/[\s€]/g, '');
  if (/^[-−]?0+(?:[.,]0{1,2})?$/.test(compact)) return 0;
  const negative = /^[-−]/.test(compact);
  const cents = parseEuroCents(negative ? compact.slice(1) : compact, language);
  return cents === null ? null : negative ? -cents : cents;
}

/** Upisane kalorije → cijeli broj 1–10 000 („650“, „1 200“, „1.200“ / „1,200“), inače `null`. */
export function parseKcal(text: string, language: string, max: number = CALORIE_ENTRY_MAX): number | null {
  const compact = withoutGroups(text.replace(/\s/g, ''), language);
  if (!/^\d+$/.test(compact)) return null;
  const kcal = Number(compact);
  return kcal >= 1 && kcal <= max ? kcal : null;
}

/** Iznos u centima kao tekst za polje („12,50“ / „12.50“), bez oznake valute i tisućica. */
export function euroField(cents: number | null, language: string): string {
  return cents === null ? '' : (cents / 100).toFixed(2).replace('.', language.startsWith('en') ? '.' : ',');
}
