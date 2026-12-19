/**
 * JSON tekst za usporedbu vrijednosti koje prolaze kroz sync. Postgres `jsonb` ne čuva redoslijed
 * ključeva (slaže ih po duljini, pa abecedno), pa ista vrijednost s drugog uređaja ima drukčiji
 * `JSON.stringify`. Ovdje su ključevi uvijek abecedno; redoslijed u nizovima ostaje jer nešto znači.
 * Kao i `JSON.stringify`, ključ s vrijednošću `undefined` ispada.
 */
export function stableJson(value: unknown): string {
  return JSON.stringify(value, (_key, item: unknown) =>
    typeof item === 'object' && item !== null && !Array.isArray(item)
      ? Object.fromEntries(Object.entries(item).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))
      : item,
  ) ?? 'null';
}

/** Jesu li dvije vrijednosti iste kao JSON, bez obzira na redoslijed ključeva. */
export function sameJson(a: unknown, b: unknown): boolean {
  return stableJson(a) === stableJson(b);
}
