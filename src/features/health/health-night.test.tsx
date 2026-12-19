import { afterEach, beforeEach, expect, it, jest } from '@jest/globals';
import { act, useEffect } from 'react';
import { createRoot } from 'test-renderer';

import type { HealthNight } from '@/core/health';

import { onHealthAppState, resetHealthPrefsForTests, useHealthNight } from './health-prefs';

const mockNight = jest.fn<() => Promise<HealthNight | null>>();
jest.mock('@/ui/device-prefs', () => ({ readDevicePref: () => 'on', writeDevicePref: () => undefined }));
jest.mock('./health-source', () => ({
  readHealthNight: () => mockNight(),
  readHealthTotal: () => Promise.resolve(null),
}));

let wake: string | null = null;
function Probe() {
  const night = useHealthNight('2026-12-19');
  useEffect(() => {
    wake = night?.wakeTime ?? null;
  });
  return null;
}

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  resetHealthPrefsForTests();
});
afterEach(() => resetHealthPrefsForTests());

it('noć se ponovo pročita pri povratku u app (sat upiše kraj noći kasnije)', async () => {
  const night = { sleepStart: '23:10', wakeTime: '04:20', minutes: 300, basis: 'asleep' as const };
  mockNight.mockResolvedValue(night);
  const root = createRoot();
  await act(async () => root.render(<Probe />));
  expect(wake).toBe('04:20');

  mockNight.mockResolvedValue({ ...night, wakeTime: '07:05' });
  await act(async () => onHealthAppState('active'));
  expect(wake).toBe('07:05');
  await act(async () => root.unmount());
});
