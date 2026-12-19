import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, useEffect } from 'react';
import { createRoot } from 'test-renderer';

import { notifyProgressChanged } from '@/features/progress/use-progress';

import { useTasks } from './use-tasks';

const mockTasks = jest.fn<() => { id: string }[]>();

jest.mock('expo-router', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const react = require('react') as typeof import('react');
  return { useFocusEffect: (effect: () => void) => react.useEffect(() => effect(), [effect]) };
});
jest.mock('@/db/open', () => ({ getDb: () => ({}) }));
jest.mock('@/db/repos', () => ({ listTasks: () => mockTasks() }));
jest.mock('@/features/notifications', () => ({ useBlocksVersion: () => 0 }));
jest.mock('@/features/progress', () => jest.requireActual('@/features/progress/use-progress'));

let seen: string[] = [];

function Probe() {
  const state = useTasks('2026-12-14');
  const ids = (state.tasks ?? []).map((task) => task.id);
  useEffect(() => {
    seen = ids;
  });
  return null;
}

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  seen = [];
});

describe('useTasks', () => {
  it('otvoreni tab vidi zadatak koji je sync donio s drugog uređaja', async () => {
    mockTasks.mockReturnValue([]);
    const root = createRoot();
    await act(async () => root.render(<Probe />));
    expect(seen).toEqual([]);

    mockTasks.mockReturnValue([{ id: 'remote' }]);
    await act(async () => notifyProgressChanged());
    expect(seen).toEqual(['remote']);
    await act(async () => root.unmount());
  });
});
