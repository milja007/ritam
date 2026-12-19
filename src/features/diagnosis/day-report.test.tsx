import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, useEffect } from 'react';
import { createRoot } from 'test-renderer';

import { useProgressVersion } from '@/features/progress/use-progress';

import { markDayDiagnosisSeen, useDayReport } from './day-report';
import { useDiagnosisPickup } from './diagnosis-pickup';

const mockReport = jest.fn<() => Promise<{ sections: unknown; seenAt: string | null } | null>>();
const mockGenerate = jest.fn<(date: string) => { diagnosis: string }>();
const mockMark = jest.fn<(date: string) => boolean>();
const mockSync = jest.fn();

jest.mock('expo-router', () => ({ useFocusEffect: () => undefined }));
jest.mock('@/core/diagnosis', () => ({
  ...(jest.requireActual('@/core/diagnosis') as object),
  parseDayDiagnosis: (sections: unknown) => sections,
}));
jest.mock('@/db/open', () => ({ getDb: () => ({}) }));
jest.mock('@/db/repos', () => ({
  getReport: () => mockReport(),
  generateDayReport: (_db: unknown, _user: string, date: string) => mockGenerate(date),
  markReportSeen: (_db: unknown, _user: string, _period: string, date: string) => mockMark(date),
}));
jest.mock('@/features/notifications', () => ({ syncNotificationsNow: () => mockSync(), useBlocksVersion: () => 0 }));
jest.mock('@/features/progress', () => jest.requireActual('@/features/progress/use-progress'));

let shown: unknown = null;
let seen: boolean | null = null;
let progress = 0;

function Report({ date }: { date: string }) {
  const { diagnosis } = useDayReport(date);
  useEffect(() => {
    shown = diagnosis;
  });
  return null;
}

function Pickup({ date }: { date: string }) {
  const pickup = useDiagnosisPickup(date);
  const version = useProgressVersion();
  useEffect(() => {
    seen = pickup.seen;
    progress = version;
  });
  return null;
}

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  jest.useFakeTimers({ now: new Date(2026, 11, 19, 22, 0), doNotFake: ['queueMicrotask', 'nextTick', 'setImmediate'] });
  shown = null;
  seen = null;
  mockReport.mockResolvedValue({ sections: 'spremljena', seenAt: null });
  mockGenerate.mockReturnValue({ diagnosis: 'svježa' });
  mockMark.mockReturnValue(true);
});
afterEach(() => {
  jest.useRealTimers();
  jest.clearAllMocks();
});

async function render(node: React.ReactElement) {
  const root = createRoot();
  await act(async () => root.render(node));
  return root;
}

describe('useDayReport', () => {
  it.each(['2026-12-19', '2026-12-18'])('dijagnoza za %s usklađuje se s podacima nakon upita', async (date) => {
    const root = await render(<Report date={date} />);
    expect(shown).toBe('svježa');
    await act(async () => root.unmount());
  });

  it('starija ostaje kakva je spremljena', async () => {
    const root = await render(<Report date="2026-12-17" />);
    expect(shown).toBe('spremljena');
    expect(mockGenerate).not.toHaveBeenCalled();
    await act(async () => root.unmount());
  });

  it('kad usklađivanje ne uspije, prikazuje spremljenu', async () => {
    const error = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    mockGenerate.mockImplementation(() => {
      throw new Error('baza');
    });
    const root = await render(<Report date="2026-12-19" />);
    expect(shown).toBe('spremljena');
    error.mockRestore();
    await act(async () => root.unmount());
  });
});

describe('markDayDiagnosisSeen', () => {
  it('označi i jučerašnju (upit poslije ponoći) i osvježi otvorene prikaze', async () => {
    const root = await render(<Pickup date="2026-12-19" />);
    expect(seen).toBe(false);
    const before = progress;

    mockReport.mockResolvedValue({ sections: 'spremljena', seenAt: '2026-12-19T21:00:00.000Z' });
    await act(async () => markDayDiagnosisSeen('2026-12-18'));
    expect(mockMark).toHaveBeenCalledWith('2026-12-18');
    expect(progress).toBe(before + 1);
    expect(seen).toBe(true);
    expect(mockSync).toHaveBeenCalledTimes(1);
    await act(async () => root.unmount());
  });

  it('bez dijagnoze ne javlja ništa', () => {
    mockMark.mockReturnValue(false);
    markDayDiagnosisSeen('2026-12-18');
    expect(mockSync).not.toHaveBeenCalled();
  });
});
