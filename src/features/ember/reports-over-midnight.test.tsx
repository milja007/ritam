import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, type ReactElement } from 'react';
import { createRoot } from 'test-renderer';

import { MonthScreen } from './month-screen';
import { WeekScreen } from './week-screen';
import { YearScreen } from './year-screen';

const mockWeek = jest.fn();
const mockMonth = jest.fn();
const mockYear = jest.fn();
const mockNow = { date: '2026-12-31', minutes: 0, eveningDate: '2026-12-31' };
jest.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'hr' } }) }));
jest.mock('@/features/today', () => ({ useNow: () => mockNow }));
jest.mock('./use-ember-data', () => ({ useEmberData: () => ({ status: 'loading', data: null, reload: () => undefined }) }));
jest.mock('./period-screen', () => ({ PeriodScreen: () => null }));
jest.mock('@/ui/theme', () => ({ useAppTheme: () => ({ colors: {}, scheme: 'dark', flame: {} }) }));
jest.mock('@/ui/progress-bar', () => ({ ProgressBar: () => null }));
jest.mock('@/ui/ember', () => ({ Ember: () => null }));
jest.mock('@/features/goals', () => ({ GoalsCard: () => null }));
jest.mock('@/features/rules', () => ({ RulesCard: () => null }));
jest.mock('@/features/tasks', () => ({ TasksCard: () => null }));
jest.mock('@/features/evening', () => ({ PlanTomorrowModal: () => null }));
jest.mock('@/features/diagnosis', () => ({
  useWeekReport: (...args: unknown[]) => mockWeek(...args) ?? { diagnosis: null },
  useMonthReport: (...args: unknown[]) => mockMonth(...args) ?? { diagnosis: null },
  useYearReport: (...args: unknown[]) => mockYear(...args) ?? { diagnosis: null },
}));

async function draw(screen: ReactElement) {
  const root = createRoot();
  await act(async () => root.render(screen));
  await act(async () => root.unmount());
}

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});
afterEach(() => {
  jest.clearAllMocks();
});

describe('dijagnoze razdoblja iza ponoći', () => {
  it('dok je upit 31. 12. još otvoren, godina, mjesec i tjedan nisu gotovi', async () => {
    Object.assign(mockNow, { date: '2027-01-01', minutes: 30, eveningDate: '2026-12-31' });
    await draw(<YearScreen />);
    await draw(<MonthScreen />);
    await draw(<WeekScreen />);
    expect(mockYear.mock.calls.map((call) => call.slice(0, 2))).toEqual([
      ['2027', '2026-12-31'],
      ['2026', '2026-12-31'],
    ]);
    expect(mockMonth.mock.calls[0]?.slice(0, 2)).toEqual(['2027-01', '2026-12-31']);
    expect(mockWeek.mock.calls[0]?.slice(0, 2)).toEqual(['2026-12-28', '2026-12-31']);
  });

  it('od 04:00 prošla godina je gotova', async () => {
    Object.assign(mockNow, { date: '2027-01-01', minutes: 240, eveningDate: '2027-01-01' });
    await draw(<YearScreen />);
    expect(mockYear.mock.calls[1]?.slice(0, 2)).toEqual(['2026', '2027-01-01']);
    expect(mockYear.mock.calls[1]?.[3]).toBe(true);
  });
});
