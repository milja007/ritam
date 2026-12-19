import { describe, expect, it } from '@jest/globals';

import type { BlockStatus } from '../domain';
import { freeWindows, isInactive, newBlockDraft, nextFreeSlot, nextFreeSlotFrom } from '.';

const at = (start: string, end: string, status?: BlockStatus) => ({
  start,
  end,
  kind: 'task' as const,
  ...(status === undefined ? {} : { status }),
});

describe('otkazane i premještene aktivnosti ne zauzimaju termin', () => {
  it('isInactive: samo skipped i moved; nacrt bez statusa je aktivan', () => {
    expect((['planned', 'done', 'partial', 'skipped', 'moved'] as const).filter((status) => isInactive({ status }))).toEqual([
      'skipped',
      'moved',
    ]);
    expect(isInactive({})).toBe(false);
  });

  it.each(['skipped', 'moved'] as const)('%s oslobađa termin za prijedloge', (status) => {
    expect(nextFreeSlotFrom([at('15:00', '16:00', status)], 60, 15 * 60)).toEqual({ start: '15:00', end: '16:00' });
    expect(nextFreeSlot([at('15:00', '16:00', status)], 60, '07:00')).toEqual({ start: '07:30', end: '08:30' });
    expect(newBlockDraft([at('15:00', '16:00', status)], 10 * 60)).toMatchObject({ start: '10:00', end: '11:00' });
    expect(freeWindows([at('15:00', '16:00', status)], '07:00', '23:00')).toEqual([{ start: '07:30', end: '23:00' }]);
  });

  it('planirane, odrađene i nacrti i dalje zauzimaju termin', () => {
    for (const busy of [at('15:00', '16:00', 'planned'), at('15:00', '16:00', 'done'), at('15:00', '16:00')]) {
      expect(nextFreeSlotFrom([busy], 60, 15 * 60)).toEqual({ start: '16:00', end: '17:00' });
      expect(newBlockDraft([busy], 10 * 60)).toMatchObject({ start: '16:00' });
    }
  });
});
