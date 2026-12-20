import { and, eq } from 'drizzle-orm';

import { movedBlockFields } from '@/core/checkin';
import { scheduleBlockSchema, type LocalDate, type ScheduleBlock } from '@/core/domain';
import { derivedId } from '@/core/domain/derived-id';

import { scheduleBlocks } from '../schema';
import type { RitamTx } from './block-xp';
import type { RepoDeps } from './deps';

/** Id kopije premještene aktivnosti: isti na svakom uređaju, pa sync ne ostavlja dvije kopije. */
export const movedBlockId = (sourceId: string): string => derivedId('moved', sourceId);

export function readBlock(tx: RitamTx, userId: string, id: string): ScheduleBlock | null {
  const row = tx
    .select()
    .from(scheduleBlocks)
    .where(and(eq(scheduleBlocks.userId, userId), eq(scheduleBlocks.id, id)))
    .get();
  return row ? scheduleBlockSchema.parse(row) : null;
}

/** Još neodrađena kopija prati odabrani dan; odrađena ostaje gdje je. */
export function followDate(tx: RitamTx, copy: ScheduleBlock, date: LocalDate, now: string): void {
  if (copy.status !== 'planned' || copy.date === date) return;
  tx.update(scheduleBlocks).set({ date, updatedAt: now }).where(eq(scheduleBlocks.id, copy.id)).run();
}

/** Nova planirana kopija aktivnosti `block` na dan `date`; vraća njezin id. */
export function insertMovedBlock(
  tx: RitamTx,
  block: ScheduleBlock,
  date: LocalDate,
  id: string,
  now: string,
): string {
  const copy = scheduleBlockSchema.parse({
    ...movedBlockFields(block, date),
    id,
    userId: block.userId,
    createdAt: now,
    updatedAt: now,
  });
  tx.insert(scheduleBlocks).values(copy).run();
  return copy.id;
}

/**
 * Premjesti planiranu aktivnost na `date` („Nešto je iskrslo“). Kopija iz ranijeg premještanja iste
 * aktivnosti koja je još planirana samo mijenja dan; ako je već prijavljena, nastaje nova.
 */
export function moveBlockTo(tx: RitamTx, block: ScheduleBlock, date: LocalDate, now: string, deps: RepoDeps): string {
  const id = movedBlockId(block.id);
  const copy = readBlock(tx, block.userId, id);
  if (copy === null) return insertMovedBlock(tx, block, date, id, now);
  if (copy.status !== 'planned') return insertMovedBlock(tx, block, date, deps.newId(), now);
  followDate(tx, copy, date, now);
  return copy.id;
}
