import { useState } from 'react';

/**
 * Polje koje korisnik uređuje, a kreće od spremljene vrijednosti. Kad se spremljeno promijeni izvan
 * polja (sync s drugog uređaja dok je Profil otvoren), polje prati novu vrijednost — inače bi stari
 * tekst izgledao kao nespremljena promjena, a „Spremi“ bi vratio staro na sve uređaje.
 * Stanje se usklađuje u renderu, bez efekta.
 */
export function useStoredField<S extends string | number | null, T>(
  stored: S,
  toField: (stored: S) => T,
): [T, (next: T) => void] {
  const [field, setField] = useState(() => ({ stored, value: toField(stored) }));
  const current = Object.is(field.stored, stored) ? field : { stored, value: toField(stored) };
  if (current !== field) setField(current);
  return [current.value, (value) => setField({ stored, value })];
}
