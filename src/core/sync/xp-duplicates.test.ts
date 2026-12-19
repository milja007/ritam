import { describe, expect, it } from '@jest/globals';

import type { XpEvent } from '../domain/xp-event';
import { duplicateXpIds } from './xp-duplicates';

const xp = (id: string, source: XpEvent['source'], sourceId: string | null, minute: number, date = '2026-12-19') => ({
  id,
  source,
  sourceId,
  date,
  updatedAt: `2026-12-19T10:${String(minute).padStart(2, '0')}:00.000Z`,
});

describe('duplicateXpIds', () => {
  it('ista aktivnost: ostaje noviji zapis, bez obzira na redoslijed', () => {
    const events = [xp('a', 'task', 'blok', 1), xp('b', 'task', 'blok', 3), xp('c', 'task', 'blok', 2)];
    expect(duplicateXpIds(events).sort()).toEqual(['a', 'c']);
    expect(duplicateXpIds([...events].reverse()).sort()).toEqual(['a', 'c']);
  });

  it('isto vrijeme: oba uređaja biraju isti zapis', () => {
    const events = [xp('b', 'task', 'blok', 1), xp('a', 'task', 'blok', 1)];
    expect(duplicateXpIds(events)).toEqual(['b']);
    expect(duplicateXpIds([...events].reverse())).toEqual(['b']);
  });

  it('upit i san su jedan na dan, i s različitim checkinom', () => {
    expect(duplicateXpIds([xp('a', 'checkin', 'c1', 1), xp('b', 'checkin', 'c2', 2)])).toEqual(['a']);
    expect(duplicateXpIds([xp('a', 'sleep', 'c1', 1), xp('b', 'sleep', 'c2', 2, '2026-12-18')])).toEqual([]);
  });

  it('različite nagrade ostaju: druga aktivnost, druga zabrana, drugi dan, Iskrslo', () => {
    expect(
      duplicateXpIds([
        xp('a', 'task', 'blok-1', 1),
        xp('b', 'task', 'blok-2', 1),
        xp('c', 'task', null, 1),
        xp('d', 'task', null, 1, '2026-12-18'),
        xp('e', 'rule', 'z1', 1),
        xp('f', 'rule', 'z2', 1),
        xp('g', 'rule', 'z1', 1, '2026-12-18'),
        xp('h', 'checkin', 'c1', 1),
        xp('i', 'sleep', 'c1', 1),
      ]),
    ).toEqual([]);
  });

  it('stari XP questova se ne dira', () => {
    expect(duplicateXpIds([xp('a', 'quest', 'q', 1), xp('b', 'quest', 'q', 2)])).toEqual([]);
  });
});
