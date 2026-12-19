import { useEffect, useState } from 'react';

import { isFreshForWriting, parseDayDiagnosis, type DayDiagnosis } from '@/core/diagnosis';
import { localDateOf } from '@/core/time/local-date';
import { LOCAL_USER_ID } from '@/core/user/local-user';
import { getDb } from '@/db/open';
import { generateDayReport, getReport, markReportSeen } from '@/db/repos';
import { syncNotificationsNow } from '@/features/notifications';
import { notifyProgressChanged } from '@/features/progress';

/**
 * Napravi (ili osvježi) lokalnu dijagnozu dana nakon spremanja upita. Greška se samo zapiše —
 * upit je već spremljen, a dijagnoza se može napraviti kasnije s kartice.
 */
export function generateDayDiagnosis(date: string): DayDiagnosis | null {
  try {
    return generateDayReport(getDb(), LOCAL_USER_ID, date).diagnosis;
  } catch (error: unknown) {
    console.error('Generating day diagnosis failed', error);
    return null;
  }
}

/**
 * Dijagnoza dana je prikazana (kraj upita, kartica na Danu, arhiva, žar u mjesecu): označi je
 * viđenom i osvježi ostale prikaze. Vrijedi za svaki dan — upit poslije ponoći pripada jučer.
 */
export function markDayDiagnosisSeen(date: string): void {
  try {
    if (!markReportSeen(getDb(), LOCAL_USER_ID, 'day', date)) return;
  } catch (error: unknown) {
    console.error('Marking diagnosis seen failed', error);
    return;
  }
  notifyProgressChanged(); // točka u arhivi, kartica „Dijagnoza je spremna“
  void syncNotificationsNow(); // večernji podsjetnik više ne nudi dijagnozu
}

type State = { date: string; status: 'ready' | 'error'; diagnosis: DayDiagnosis | null };

/**
 * Dijagnoza dana iz `reports`. Ako je nema (upit spremljen prije koraka 16) ili je starije
 * verzije, napravi se sada iz spremljenih podataka. Današnja i jučerašnja uvijek se usklade s
 * podacima (prijava ili unos trackera nakon upita mijenja rezultat dana); bez promjene se ništa ne
 * piše. Starije ostaju kakve su bile.
 */
export function useDayReport(date: string) {
  const [state, setState] = useState<State | null>(null);

  useEffect(() => {
    let active = true;
    getReport(getDb(), LOCAL_USER_ID, 'day', date)
      .then((report) => {
        const stored = report ? parseDayDiagnosis(report.sections) : null;
        const keep = stored !== null && !isFreshForWriting(date, localDateOf(new Date()));
        const diagnosis = keep ? stored : (generateDayDiagnosis(date) ?? stored);
        if (diagnosis === null) throw new Error('Day diagnosis is not available');
        if (active) setState({ date, status: 'ready', diagnosis });
      })
      .catch((error: unknown) => {
        console.error('Loading day diagnosis failed', error);
        if (active) setState({ date, status: 'error', diagnosis: null });
      });
    return () => {
      active = false;
    };
  }, [date]);

  const current = state?.date === date ? state : null;
  return { status: current?.status ?? 'loading', diagnosis: current?.diagnosis ?? null };
}
