import { and, eq } from 'drizzle-orm';

import { taskXpForBlock } from '@/core/checkin';
import { xpEventSchema, type ScheduleBlock, type XpEvent } from '@/core/domain';

import type { RitamDb } from '../db';
import { xpEvents } from '../schema';
import type { RepoDeps } from './deps';

/** Transakcija nad bazom appa (isti query builder kao `RitamDb`, sinkroni driver). */
export type RitamTx = Parameters<Parameters<RitamDb['transaction']>[0]>[0];

/**
 * Uskladi XP zadatka jednog bloka s njegovim statusom: obriše postojeći XP zadatka tog bloka
 * i upiše ispravan (`taskXpForBlock`); kad je postojeći već ispravan, ne dira ništa. Zove se unutar transakcije pri svakoj promjeni statusa
 * (kvačica na timelineu, večernji upit), pa je XP za blok uvijek točno jedan — nikad dupliciran.
 * Napomena: `source = 'task'` + `sourceId = blok` je rezerviran za XP izvršenja bloka.
 */
export function syncBlockTaskXp(
  tx: RitamTx,
  block: Pick<ScheduleBlock, 'id' | 'userId' | 'date' | 'kind' | 'status'>,
  deps: RepoDeps,
): XpEvent | null {
  const own = and(eq(xpEvents.userId, block.userId), eq(xpEvents.source, 'task'), eq(xpEvents.sourceId, block.id));
  const award = taskXpForBlock(block);
  const existing = tx.select().from(xpEvents).where(own).all();
  // Ista nagrada već postoji → ostaje netaknuta (isti id, bez brisanja i novog zapisa za sync).
  // Ponovljen večernji upit ili ista kvačica tako ne mijenja XP ni njegovo vrijeme.
  if (award && existing.length === 1 && existing[0].amount === award.amount && existing[0].date === block.date) {
    return xpEventSchema.parse(existing[0]);
  }
  if (existing.length > 0) tx.delete(xpEvents).where(own).run();
  if (!award) return null;
  const now = deps.now().toISOString();
  const event = xpEventSchema.parse({
    id: deps.newId(),
    userId: block.userId,
    createdAt: now,
    updatedAt: now,
    date: block.date,
    source: award.source,
    sourceId: block.id,
    amount: award.amount,
  });
  tx.insert(xpEvents).values(event).run();
  return event;
}

/** Briše XP zadatka bloka (npr. kad se blok obriše). */
export function deleteBlockTaskXp(tx: RitamTx, userId: string, blockId: string): void {
  tx.delete(xpEvents)
    .where(and(eq(xpEvents.userId, userId), eq(xpEvents.source, 'task'), eq(xpEvents.sourceId, blockId)))
    .run();
}
