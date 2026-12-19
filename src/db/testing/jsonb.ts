/**
 * Vrijednost kakvu vrati Postgres `jsonb`: ključevi objekta složeni po duljini, pa abecedno.
 * Za testove reda koji je stigao s drugog uređaja.
 */
export function asJsonb<T>(value: T): T {
  if (Array.isArray(value)) return value.map(asJsonb) as T;
  if (typeof value !== 'object' || value === null) return value;
  return Object.fromEntries(
    Object.entries(value)
      .sort(([a], [b]) => a.length - b.length || (a < b ? -1 : a > b ? 1 : 0))
      .map(([key, item]) => [key, asJsonb(item)]),
  ) as T;
}
