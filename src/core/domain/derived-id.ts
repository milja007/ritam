/**
 * Stabilan id izveden iz drugog id-a: isti ulaz daje isti UUID na svakom uređaju. Služi kad dva
 * uređaja prije synca naprave isti redak (npr. premještenu aktivnost) — sync ih tada spoji u jedan.
 * Nije kriptografski; ulaz je već slučajan UUID. Čista logika, sinkrono (repo transakcije su sinkrone).
 */
const LANE_SEEDS = [0x9e3779b9, 0x85ebca6b, 0xc2b2ae35, 0x27d4eb2f] as const;

/** 32-bitni hash teksta (FNV-1a uz završno miješanje iz MurmurHash3). */
function hash32(text: string, seed: number): number {
  let hash = (0x811c9dc5 ^ seed) >>> 0;
  for (let index = 0; index < text.length; index += 1) {
    hash = Math.imul(hash ^ text.charCodeAt(index), 0x01000193);
    hash = (hash << 13) | (hash >>> 19);
  }
  hash = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b);
  hash = Math.imul(hash ^ (hash >>> 13), 0xc2b2ae35);
  return (hash ^ (hash >>> 16)) >>> 0;
}

/** UUID (verzija 8, RFC 9562: sadržaj po izboru aplikacije) izveden iz `purpose` i `sourceId`. */
export function derivedId(purpose: string, sourceId: string): string {
  const text = `${purpose}:${sourceId}`;
  const hex = LANE_SEEDS.map((seed) => hash32(text, seed).toString(16).padStart(8, '0')).join('');
  const variant = ((parseInt(hex.charAt(16), 16) & 0x3) | 0x8).toString(16);
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    `8${hex.slice(13, 16)}`,
    `${variant}${hex.slice(17, 20)}`,
    hex.slice(20, 32),
  ].join('-');
}
