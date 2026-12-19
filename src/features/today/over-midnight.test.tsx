import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, useEffect } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import { createRoot } from 'test-renderer';

import { useEveningDay } from './use-evening-day';
import { useDayBlocks, useNow } from './use-today';

const mockGiveUp = jest.fn();
const mockUnexpected = jest.fn();
const mockCreate = jest.fn();
jest.mock('@/db/open', () => ({ getDb: () => ({}) }));
jest.mock('@/db/repos', () => ({
  listBlocksForDate: () => Promise.resolve([]),
  giveUpDay: (...args: unknown[]) => mockGiveUp(...args),
  applyUnexpected: (...args: unknown[]) => mockUnexpected(...args),
  createBlock: (...args: unknown[]) => mockCreate(...args),
}));
jest.mock('@/features/notifications', () => ({ syncNotificationsNow: () => undefined, useBlocksVersion: () => 0 }));
jest.mock('@/features/progress', () => ({ notifyProgressChanged: () => undefined }));

type Snapshot = {
  now: ReturnType<typeof useNow>;
  day: ReturnType<typeof useDayBlocks>;
  evening: ReturnType<typeof useEveningDay>;
};
let seen: Snapshot | null = null;
let onAppState: ((state: AppStateStatus) => void) | null = null;

function Probe({ requested = false }: { requested?: boolean }) {
  const now = useNow();
  const day = useDayBlocks(now.date);
  const evening = useEveningDay(now.eveningDate, requested);
  useEffect(() => {
    seen = { now, day, evening };
  });
  return null;
}

function current(): Snapshot {
  if (seen === null) throw new Error('Probe nije nacrtan');
  return seen;
}

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  seen = null;
  jest.useFakeTimers();
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_type, listener) => {
    onAppState = listener as (state: AppStateStatus) => void;
    return { remove: () => undefined } as ReturnType<typeof AppState.addEventListener>;
  });
});
afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
  jest.clearAllMocks();
});

describe('ekran Dan preko ponoći', () => {
  it('novi dan počinje u ponoć, ne do pola minute kasnije', async () => {
    jest.setSystemTime(new Date(2026, 11, 19, 23, 59, 40));
    const root = createRoot();
    await act(async () => root.render(<Probe />));
    expect(current().now).toEqual({ date: '2026-12-19', minutes: 1439, eveningDate: '2026-12-19' });

    await act(async () => jest.advanceTimersByTime(20_010));
    expect(current().now).toEqual({ date: '2026-12-20', minutes: 0, eveningDate: '2026-12-19' });
    await act(async () => root.unmount());
  });

  it('povratak u app odmah osvježi dan', async () => {
    jest.setSystemTime(new Date(2026, 11, 19, 22, 0, 0));
    const root = createRoot();
    await act(async () => root.render(<Probe />));
    // Dok je app u pozadini tajmeri stoje, a sat ide.
    jest.setSystemTime(new Date(2026, 11, 20, 7, 30, 0));
    await act(async () => onAppState?.('active'));
    expect(current().now).toMatchObject({ date: '2026-12-20', minutes: 450 });
    await act(async () => root.unmount());
  });

  it('radnja s ekrana otvorenog prije ponoći vrijedi za taj dan', async () => {
    jest.setSystemTime(new Date(2026, 11, 20, 0, 1, 0));
    const root = createRoot();
    await act(async () => root.render(<Probe />));
    expect(current().now.date).toBe('2026-12-20');

    const draft = { title: 'Čitanje', start: '23:45', end: '23:59', kind: 'task' as const };
    await act(async () => {
      await current().day.giveUp('2026-12-19', 'umor');
      await current().day.add(draft, '2026-12-19');
      current().day.unexpected({
        date: '2026-12-19',
        nowMinutes: 1430,
        duration: 'rest',
        what: '',
        answers: {},
      });
    });
    expect(mockGiveUp.mock.calls[0]?.[2]).toBe('2026-12-19');
    expect(mockCreate.mock.calls[0]?.[2]).toMatchObject({ date: '2026-12-19' });
    expect(mockUnexpected.mock.calls[0]?.[2]).toMatchObject({ date: '2026-12-19' });
    await act(async () => root.unmount());
  });

  it('otvoren upit ostaje na svom danu kad prođe 04:00, nakon zatvaranja prelazi na novi', async () => {
    jest.setSystemTime(new Date(2026, 11, 20, 3, 59, 30));
    const root = createRoot();
    await act(async () => root.render(<Probe requested />));
    expect(current().evening).toMatchObject({ date: '2026-12-19', isOpen: true });

    await act(async () => jest.advanceTimersByTime(60_000));
    expect(current().now.eveningDate).toBe('2026-12-20');
    expect(current().evening).toMatchObject({ date: '2026-12-19', isOpen: true });

    await act(async () => {
      root.render(<Probe />);
      current().evening.close();
    });
    expect(current().evening).toMatchObject({ date: '2026-12-20', isOpen: false });
    await act(async () => root.unmount());
  });
});
