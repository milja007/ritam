import { eq } from 'drizzle-orm';

import { settingsSchema, type Settings } from '@/core/domain';

import type { RitamDb } from '../db';
import { settings } from '../schema';
import { defaultRepoDeps, type RepoDeps } from './deps';

/** Polja postavki koja korisnik zadaje (bez id-a i vremena). */
export type SettingsInput = Omit<Settings, 'id' | 'userId' | 'createdAt' | 'updatedAt'>;

/** Postavke korisnika ili `null` ako još nisu spremljene (prije onboardinga). */
export async function getSettings(db: RitamDb, userId: string): Promise<Settings | null> {
  const row = await db.select().from(settings).where(eq(settings.userId, userId)).get();
  return row ? settingsSchema.parse(row) : null;
}

/**
 * Sprema postavke (prvi put stvara red, kasnije ga ažurira). Ulaz se validira Zodom prije pisanja —
 * neispravan ulaz baca `ZodError` i ništa se ne zapisuje.
 */
export async function saveSettings(
  db: RitamDb,
  userId: string,
  input: SettingsInput,
  deps: RepoDeps = defaultRepoDeps,
): Promise<Settings> {
  const now = deps.now().toISOString();
  const existing = await getSettings(db, userId);
  const next = settingsSchema.parse({
    ...input,
    id: existing?.id ?? deps.newId(),
    userId,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  });
  if (existing) {
    const { id, userId: _owner, createdAt, ...changes } = next;
    await db.update(settings).set(changes).where(eq(settings.id, id)).run();
  } else {
    await db.insert(settings).values(next).run();
  }
  return next;
}

/**
 * Promijeni samo zadana polja postavki, nad onim što je **sada** u bazi (ne nad kopijom u memoriji):
 * sync je u međuvremenu mogao zapisati postavke s računa, a ostala polja ih ne smiju prepisati.
 * Čitanje i pisanje su jedna transakcija. `null` kad postavki još nema; neispravna promjena baca
 * `ZodError` i ništa se ne zapisuje.
 */
export function patchSettings(
  db: RitamDb,
  userId: string,
  patch: Partial<SettingsInput>,
  deps: RepoDeps = defaultRepoDeps,
): Settings | null {
  return db.transaction((tx) => {
    const row = tx.select().from(settings).where(eq(settings.userId, userId)).get();
    if (!row) return null;
    const current = settingsSchema.parse(row);
    const next = settingsSchema.parse({
      ...current,
      ...patch,
      id: current.id,
      userId,
      createdAt: current.createdAt,
      updatedAt: deps.now().toISOString(),
    });
    const { id, userId: _owner, createdAt: _created, ...changes } = next;
    tx.update(settings).set(changes).where(eq(settings.id, id)).run();
    return next;
  });
}

/** Briše postavke korisnika. Vraća je li nešto obrisano. */
export async function deleteSettings(db: RitamDb, userId: string): Promise<boolean> {
  const result = await db.delete(settings).where(eq(settings.userId, userId)).run();
  return result.changes > 0;
}
