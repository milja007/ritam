/**
 * Dvostruki XP s dva uređaja: ista nagrada (npr. „Gotovo“ na istoj aktivnosti) upisana na oba prije
 * synca ima dva različita id-ja, a `xp_events` nema jedinstveno ograničenje. Čista logika.
 */
import { taskXpForBlock } from '../checkin/evening';
import type { RuleLog } from '../domain/rule';
import type { ScheduleBlock } from '../domain/schedule-block';
import type { XpEvent } from '../domain/xp-event';

type XpRow = Pick<XpEvent, 'id' | 'date' | 'source' | 'sourceId' | 'updatedAt'>;

/**
 * Što nagradu čini jedinstvenom, ili `null` kad se ne usklađuje. Aktivnost: jednom po bloku (blok
 * može promijeniti dan); „Iskrslo“ (bez `sourceId`), večernji upit i san: jednom na dan (checkin
 * istog dana na dva uređaja ima različit id); zabrana: jednom po zabrani na dan. Questovi više ne
 * daju XP, a stari ostaje netaknut.
 */
export function xpAwardKey({ source, sourceId, date }: Pick<XpRow, 'source' | 'sourceId' | 'date'>): string | null {
  switch (source) {
    case 'task':
      return sourceId === null ? `task||${date}` : `task|${sourceId}`;
    case 'rule':
      return sourceId === null ? null : `rule|${sourceId}|${date}`;
    case 'checkin':
    case 'sleep':
      return `${source}|${date}`;
    case 'quest':
      return null;
  }
}

/** Pobjeđuje li `a`: noviji `updatedAt`, a kod istog vremena manji id — isti izbor na svakom uređaju. */
function wins(a: XpRow, b: XpRow): boolean {
  const diff = Date.parse(a.updatedAt) - Date.parse(b.updatedAt);
  return diff !== 0 ? diff > 0 : a.id < b.id;
}

/** Id-jevi suvišnih zapisa: za svaku nagradu ostaje samo jedan. */
export function duplicateXpIds(events: readonly XpRow[]): string[] {
  const kept = new Map<string, XpRow>();
  const duplicates: string[] = [];
  for (const event of events) {
    const key = xpAwardKey(event);
    if (key === null) continue;
    const current = kept.get(key);
    if (current === undefined) {
      kept.set(key, event);
    } else if (wins(event, current)) {
      duplicates.push(current.id);
      kept.set(key, event);
    } else {
      duplicates.push(event.id);
    }
  }
  return duplicates;
}

/**
 * Id-jevi XP zapisa koje je pobila kasnija promjena s drugog uređaja: jedan uređaj je aktivnost
 * označio „Gotovo“ (XP), a drugi je prije synca istu kasnije prijavio kao neodrađenu; ili „Držao sam
 * se“ pa kasnije „Prekršio sam“. Novija prijava pobjeđuje, a XP starije bi inače ostao zauvijek.
 * Novija nagrada od same prijave se ne dira — prijava koja joj pripada možda tek stiže.
 */
export function outdatedXpIds(
  events: readonly XpRow[],
  blocks: readonly Pick<ScheduleBlock, 'id' | 'kind' | 'status' | 'updatedAt'>[],
  logs: readonly Pick<RuleLog, 'ruleId' | 'date' | 'kept' | 'updatedAt'>[],
): string[] {
  const overruled = new Map<string, number>();
  for (const block of blocks) {
    if (taskXpForBlock(block) !== null) continue;
    overruled.set(`task|${block.id}`, Date.parse(block.updatedAt));
  }
  for (const log of logs) {
    if (!log.kept) overruled.set(`rule|${log.ruleId}|${log.date}`, Date.parse(log.updatedAt));
  }
  return events.flatMap((event) => {
    const key = xpAwardKey(event);
    const at = key === null ? undefined : overruled.get(key);
    return at !== undefined && at >= Date.parse(event.updatedAt) ? [event.id] : [];
  });
}
