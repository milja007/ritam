import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, useEffect } from 'react';
import { createRoot } from 'test-renderer';

import { notifyProgressChanged } from '@/features/progress/use-progress';

import { useEveningCheckin } from './use-evening';

const mockBlocks = jest.fn<() => Promise<{ id: string }[]>>();
const mockRules = jest.fn<() => Promise<never[]>>();
const mockFocus: { current: (() => void) | null } = { current: null };

jest.mock('expo-router', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const react = require('react') as typeof import('react');
  return {
    useFocusEffect: (effect: () => void) => {
      mockFocus.current = effect;
      react.useEffect(() => effect(), [effect]);
    },
  };
});
jest.mock('@/db/open', () => ({ getDb: () => ({}) }));
jest.mock('@/db/repos', () => ({
  listBlocksForDate: () => mockBlocks(),
  listRules: () => mockRules(),
  getEveningCheckin: () => Promise.resolve(null),
}));
jest.mock('@/features/diagnosis', () => ({ generateDayDiagnosis: () => null }));
jest.mock('@/features/notifications', () => ({ syncNotificationsNow: () => undefined, useBlocksVersion: () => 0 }));
jest.mock('@/features/progress', () => jest.requireActual('@/features/progress/use-progress'));

let seen: string[] = [];

function Probe() {
  const evening = useEveningCheckin('2026-12-19');
  const ids = evening.blocks.map((block) => block.id);
  useEffect(() => {
    seen = ids;
  });
  return null;
}

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  seen = [];
  mockRules.mockResolvedValue([]);
});
afterEach(() => {
  jest.clearAllMocks();
});

describe('useEveningCheckin', () => {
  it('upit vidi plan složen nakon otvaranja appa i promjene s drugih tabova', async () => {
    mockBlocks.mockResolvedValue([]);
    const root = createRoot();
    await act(async () => root.render(<Probe />));
    expect(seen).toEqual([]);

    // Plan za danas / novi blok / Iskrslo javljaju `notifyProgressChanged`.
    mockBlocks.mockResolvedValue([{ id: 'plan' }]);
    await act(async () => notifyProgressChanged());
    expect(seen).toEqual(['plan']);

    // Povratak na tab: zabrane su se mogle promijeniti na tabu Tjedan.
    const before = mockRules.mock.calls.length;
    await act(async () => mockFocus.current?.());
    expect(mockRules.mock.calls.length).toBe(before + 1);

    await act(async () => root.unmount());
  });
});
