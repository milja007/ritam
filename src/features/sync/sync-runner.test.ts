import { beforeEach, describe, expect, it, jest } from '@jest/globals';

import type { RemoteChange } from '@/db/sync';

import { runSync } from './sync-runner';

type OnChange = (change: RemoteChange) => void;

const mockSyncOnce = jest.fn<(onChange: OnChange) => Promise<{ finishedAt: string; removedLocally: number }>>();
const mockCalls: string[] = [];

jest.mock('@/db/open', () => ({ getDb: () => ({}) }));
jest.mock('@/db/repos', () => ({ listXpEvents: () => Promise.resolve([{ date: '2026-12-01', amount: 250 }]) }));
jest.mock('@/db/sync', () => ({
  AccountMismatchError: class extends Error {},
  lastSyncAt: () => null,
  syncOnce: (_db: unknown, _remote: unknown, _ids: unknown, _now: unknown, onChange: OnChange) => mockSyncOnce(onChange),
}));
jest.mock('@/features/auth/supabase', () => ({
  getSupabase: () => ({ auth: { getSession: async () => ({ data: { session: { user: { id: 'u' } } } }) } }),
}));
jest.mock('@/features/notifications', () => ({
  notifyBlocksChanged: () => mockCalls.push('blocks'),
  syncNotificationsNow: () => mockCalls.push('notifications'),
}));
jest.mock('@/features/progress', () => ({ notifyProgressChanged: () => mockCalls.push('progress') }));
jest.mock('@/features/settings', () => ({
  loadSettings: async () => {
    mockCalls.push('settings');
  },
}));
jest.mock('@/features/unlocks/level-up-store', () => ({
  acknowledgeLevel: (level: number) => mockCalls.push(`level ${level}`),
}));
jest.mock('./supabase-remote', () => ({ createSupabaseRemote: () => ({}) }));

const done = { finishedAt: '2026-12-19T10:00:00.000Z', removedLocally: 0 };
const REFRESH = ['settings', 'blocks', 'progress', 'notifications'];

beforeEach(() => {
  mockCalls.length = 0;
});

describe('runSync', () => {
  it('bez promjena s računa ne osvježava ekrane', async () => {
    mockSyncOnce.mockResolvedValue(done);
    await runSync();
    expect(mockCalls).toEqual([]);
  });

  it('povijest računa na novom uređaju: razina se zabilježi prije osvježavanja, bez slavlja', async () => {
    mockSyncOnce.mockImplementation(async (onChange) => {
      onChange({ table: 'xp_events', firstPull: true });
      return done;
    });
    await runSync();
    expect(mockCalls).toEqual(['level 3', ...REFRESH]);
  });

  it('kasniji XP s drugog uređaja ne dira viđenu razinu', async () => {
    mockSyncOnce.mockImplementation(async (onChange) => {
      onChange({ table: 'xp_events', firstPull: false });
      return done;
    });
    await runSync();
    expect(mockCalls).toEqual(REFRESH);
  });

  it('postavke s računa prikažu se čim stignu, prije kraja prolaza', async () => {
    let duringPass: string[] = [];
    mockSyncOnce.mockImplementation(async (onChange) => {
      onChange({ table: 'settings', firstPull: true });
      await Promise.resolve();
      duringPass = [...mockCalls];
      return done;
    });
    await runSync();
    expect(duringPass).toEqual(['settings']);
  });

  it('prolaz koji pukne nakon zapisa ipak osvježi ekrane', async () => {
    const log = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    mockSyncOnce.mockImplementation(async (onChange) => {
      onChange({ table: 'settings', firstPull: true });
      throw new Error('network');
    });
    await runSync();
    expect(mockCalls).toEqual(['settings', ...REFRESH]);
    log.mockRestore();
  });
});
