/**
 * @jest-environment node
 */
import { describe, expect, it } from '@jest/globals';
import { sql } from 'drizzle-orm';

import type { Row, SyncTable } from '@/core/sync';

import type { RitamDb } from './db';
import {
  applyUnexpected,
  createBlock,
  createRule,
  listRules,
  type RuleInput,
  createGoal,
  addTrackerEntry,
  createTask,
  listTrackerEntries,
  listTasks,
  createQuest,
  listBlocksForDate,
  listGoals,
  listQuests,
  setGoalDone,
  setQuestMilestoneDone,
  deleteBlock,
  getBlock,
  getEveningCheckin,
  listXpEvents,
  saveEveningCheckin,
  setBlockStatus,
  getReport,
  getSettings,
  markReportSeen,
  patchSettings,
  saveSettings,
  updateBlock,
  type SettingsInput,
} from './repos';
import { AccountMismatchError, PULL_PAGE, queueSize, readQueue, syncOnce, type PullCursor, type RemoteChange, type RemoteStore, type Tombstone } from './sync';
import { checkinItems, checkins, reports, xpEvents } from './schema';
import { createTestDb, testDeps } from './testing/test-db';

const LOCAL = 'local-user';
const UID = '11111111-1111-1111-1111-111111111111';
const ids = { localUserId: LOCAL, remoteUserId: UID };

const settingsInput: SettingsInput = {
  language: 'hr',
  wakeTime: '06:30',
  weekendWakeTime: null,
  sleepHours: 7.5,
  morningNotifTime: '06:45',
  eveningNotifTime: '21:00',
  windDownMinutes: 45,
  morningNotifEnabled: true,
  eveningNotifEnabled: true,
  windDownNotifEnabled: true,
  blockRemindersEnabled: true,
  theme: 'system',
  colorTheme: null,
  googleCalendarConnected: false,
  scorePlan: true,
  scoreRules: false,
  scoreSleep: false,
  trackCalories: false,
  calorieGoal: null,
  trackMoney: false,
  moneyLimitCents: null,
  moneyPeriod: null,
  moneyBalanceCents: null,
  moneyBalanceOn: null,
  trackIncome: false,
};

const blockInput = {
  date: '2026-11-11',
  title: 'Duboki rad',
  start: '09:00',
  end: '10:00',
  taskId: null,
  kind: 'task' as const,
  source: 'user' as const,
  status: 'planned' as const,
};

/** Lažni Supabase: `synced_at` iz brojača (kao poslužiteljsko vrijeme), tombstoni pri brisanju. */
class FakeRemote implements RemoteStore {
  tables = new Map<SyncTable, Map<string, Row>>();
  tombstones: Tombstone[] = [];
  private clock = Date.parse('2026-11-11T00:00:00Z');
  calls = { upsert: 0, remove: 0 };

  private table(name: SyncTable): Map<string, Row> {
    let table = this.tables.get(name);
    if (!table) {
      table = new Map();
      this.tables.set(name, table);
    }
    return table;
  }

  private tick(): string {
    this.clock += 1000;
    return new Date(this.clock).toISOString().replace('Z', '+00:00');
  }

  /** Upis s "drugog uređaja". */
  put(name: SyncTable, row: Row): void {
    this.table(name).set(String(row.id), { ...row, synced_at: this.tick() });
  }

  rows(name: SyncTable): Row[] {
    return [...this.table(name).values()];
  }

  private hooks = new Map<SyncTable, () => unknown>();

  /** Jednokratno, prije sljedećeg čitanja tablice (drugi uređaj usred našeg pulla). */
  beforeFetch(name: SyncTable, hook: () => unknown): void {
    this.hooks.set(name, hook);
  }

  async fetchChanged(name: SyncTable, after: PullCursor | null, limit: number): Promise<Row[]> {
    const hook = this.hooks.get(name);
    this.hooks.delete(name);
    await hook?.();
    const key = (row: Row) => `${String(row.synced_at)}|${String(row.id)}`;
    return this.rows(name)
      .filter((row) => after === null || key(row) > `${after.at}|${after.id}`)
      .sort((a, b) => (key(a) < key(b) ? -1 : 1))
      .slice(0, limit);
  }

  async fetchTombstones(afterId: number, limit: number): Promise<Tombstone[]> {
    return this.tombstones.filter((t) => t.id > afterId).slice(0, limit);
  }

  async upsert(name: SyncTable, rows: Row[]): Promise<void> {
    this.calls.upsert += 1;
    const at = this.tick();
    for (const row of rows) this.table(name).set(String(row.id), { ...row, synced_at: at });
  }

  async remove(name: SyncTable, rowIds: string[]): Promise<void> {
    this.calls.remove += 1;
    for (const id of rowIds) {
      if (this.table(name).delete(id)) {
        this.tombstones.push({ id: this.tombstones.length + 1, tableName: name, rowId: id, deletedAt: this.tick() });
      }
    }
  }

  /** Brisanje s "drugog uređaja". */
  removeFromOtherDevice(name: SyncTable, id: string, deletedAt: string): void {
    this.table(name).delete(id);
    this.tombstones.push({ id: this.tombstones.length + 1, tableName: name, rowId: id, deletedAt });
  }
}

async function setup() {
  const { db } = await createTestDb();
  return { db, remote: new FakeRemote() };
}

function remoteBlock(id: string, overrides: Row = {}): Row {
  return {
    id,
    user_id: UID,
    created_at: '2026-11-11T08:00:00+00:00',
    updated_at: '2026-11-11T08:00:00+00:00',
    date: '2026-11-11',
    title: 'S drugog uređaja',
    start: '11:00',
    end: '12:00',
    task_id: null,
    kind: 'task',
    source: 'user',
    status: 'planned',
    note: null,
    ...overrides,
  };
}

const countQueue = (db: RitamDb) => queueSize(db);

describe('red promjena (okidači)', () => {
  it('upis, izmjena i brisanje bilježe zadnju operaciju po retku', async () => {
    const { db } = await setup();
    const deps = testDeps();
    const created = await createBlock(db, LOCAL, blockInput, deps);
    expect(readQueue(db)).toEqual([{ tableName: 'schedule_blocks', rowId: created.id, op: 'upsert', version: 1 }]);
    await updateBlock(db, LOCAL, created.id, { title: 'Novo' }, deps);
    expect(readQueue(db)[0]).toMatchObject({ op: 'upsert', version: 2 });
    deleteBlock(db, LOCAL, created.id);
    expect(readQueue(db)[0]).toMatchObject({ op: 'delete', version: 3 });
  });
});

describe('syncOnce', () => {
  it('prva prijava šalje sve postojeće lokalne podatke pod računom', async () => {
    const { db, remote } = await setup();
    const deps = testDeps();
    await saveSettings(db, LOCAL, { ...settingsInput, colorTheme: 'rose' }, deps);
    const block = await createBlock(db, LOCAL, blockInput, deps);
    // Kao da su podaci nastali prije koraka 19 (bez reda).
    db.run(sql`DELETE FROM sync_queue`);

    const result = await syncOnce(db, remote, ids);
    expect(result.seeded).toBe(true);
    expect(remote.rows('schedule_blocks')).toEqual([
      expect.objectContaining({ id: block.id, user_id: UID, title: 'Duboki rad', start: '09:00' }),
    ]);
    expect(remote.rows('settings')[0]).toMatchObject({
      user_id: UID,
      sleep_hours: 7.5,
      morning_notif_enabled: true,
      color_theme: 'rose',
    });
    expect(countQueue(db)).toBe(0);

    // Drugi prolaz bez promjena ništa ne šalje.
    const again = await syncOnce(db, remote, ids);
    expect(again.seeded).toBe(false);
    expect(again.upserted).toBe(0);
  });

  it('epski quest (korak 34): etape kao JSON niz idu na poslužitelj i vraćaju se s drugog uređaja', async () => {
    const { db, remote } = await setup();
    const deps = testDeps();
    const quest = createQuest(
      db,
      LOCAL,
      { title: 'Polumaraton', why: '', targetDate: '2027-04-12', milestones: [{ title: '5 km' }, { title: '10 km' }] },
      deps,
    );
    setQuestMilestoneDone(db, LOCAL, quest.id, quest.milestones[0].id, true, '2026-11-11', deps);
    await syncOnce(db, remote, ids);
    expect(remote.rows('quests')).toEqual([
      expect.objectContaining({
        id: quest.id,
        user_id: UID,
        target_date: '2027-04-12',
        status: 'active',
        done_on: null,
        milestones: [
          { id: quest.milestones[0].id, title: '5 km', doneOn: '2026-11-11' },
          { id: quest.milestones[1].id, title: '10 km', doneOn: null },
        ],
      }),
    ]);
    // Korak 34c: ostvarena etapa više ne daje XP.
    expect(remote.rows('xp_events')).toEqual([]);

    const [row] = remote.rows('quests');
    remote.put('quests', {
      ...row,
      updated_at: '2026-11-12T08:00:00+00:00',
      status: 'done',
      done_on: '2026-11-12',
    });
    await syncOnce(db, remote, ids);
    expect(listQuests(db, LOCAL)).toEqual([
      expect.objectContaining({ id: quest.id, userId: LOCAL, status: 'done', doneOn: '2026-11-12' }),
    ]);
    expect(countQueue(db)).toBe(0);
  });

  it('cilj tjedna (korak 25) ide na poslužitelj, a brisanje s drugog uređaja ga uklanja', async () => {
    const { db, remote } = await setup();
    const deps = testDeps();
    const goal = createGoal(db, LOCAL, { period: 'week', periodStart: '2026-11-09', title: 'Tri treninga' }, deps);
    setGoalDone(db, LOCAL, goal.id, '2026-11-11', deps);
    await syncOnce(db, remote, ids);
    expect(remote.rows('goals')).toEqual([
      expect.objectContaining({
        id: goal.id,
        user_id: UID,
        period: 'week',
        period_start: '2026-11-09',
        title: 'Tri treninga',
        position: 0,
        done_on: '2026-11-11',
      }),
    ]);
    const [row] = remote.rows('goals');
    remote.put('goals', { ...row, updated_at: '2026-11-12T08:00:00+00:00', title: 'Četiri treninga' });
    await syncOnce(db, remote, ids);
    expect(listGoals(db, LOCAL, 'week', '2026-11-09')).toEqual([
      expect.objectContaining({ id: goal.id, userId: LOCAL, title: 'Četiri treninga', doneOn: '2026-11-11' }),
    ]);
    expect(countQueue(db)).toBe(0);
  });

  it('tjedni zadatak (korak 25) ide na poslužitelj i vraća se s izmjenom s drugog uređaja', async () => {
    const { db, remote } = await setup();
    const deps = testDeps();
    const input = {
      weekStart: '2026-11-09',
      title: 'Trening',
      durationMinutes: 60,
      timesPerWeek: 3,
      deadline: '2026-11-14',
      partOfDay: 'evening' as const,
      energy: 'high' as const,
      needs: 'Tenisice',
    };
    const task = createTask(db, LOCAL, input, deps);
    await syncOnce(db, remote, ids);
    expect(remote.rows('tasks')).toEqual([
      expect.objectContaining({
        id: task.id,
        user_id: UID,
        week_start: '2026-11-09',
        duration_minutes: 60,
        times_per_week: 3,
        deadline: '2026-11-14',
        part_of_day: 'evening',
        energy: 'high',
        needs: 'Tenisice',
      }),
    ]);
    const [row] = remote.rows('tasks');
    remote.put('tasks', { ...row, updated_at: '2026-11-12T08:00:00+00:00', times_per_week: 2 });
    await syncOnce(db, remote, ids);
    expect(listTasks(db, LOCAL, '2026-11-09')).toEqual([
      expect.objectContaining({ id: task.id, userId: LOCAL, timesPerWeek: 2, deadline: '2026-11-14' }),
    ]);
    expect(countQueue(db)).toBe(0);
  });

  it('unos trackera i postavke trackera (korak 31b, 31f) idu na poslužitelj i vraćaju se', async () => {
    const { db, remote } = await setup();
    const deps = testDeps();
    await saveSettings(
      db,
      LOCAL,
      { ...settingsInput, trackMoney: true, moneyLimitCents: 10_000, moneyPeriod: 'week', trackIncome: true },
      deps,
    );
    const entry = addTrackerEntry(db, LOCAL, { date: '2026-11-10', kind: 'money', amount: 1250, note: 'Kava' }, deps);
    const income = addTrackerEntry(db, LOCAL, { date: '2026-11-10', kind: 'income', amount: 150_000, note: 'Plaća' }, deps);
    await syncOnce(db, remote, ids);
    expect(remote.rows('tracker_entries')).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: entry.id, user_id: UID, date: '2026-11-10', kind: 'money', amount: 1250, note: 'Kava' }),
        expect.objectContaining({ id: income.id, user_id: UID, kind: 'income', amount: 150_000, note: 'Plaća' }),
      ]),
    );
    expect(remote.rows('settings')[0]).toEqual(
      expect.objectContaining({
        track_money: true,
        money_limit_cents: 10_000,
        money_period: 'week',
        track_calories: false,
        track_income: true,
      }),
    );
    const row = remote.rows('tracker_entries').find((candidate) => candidate.id === entry.id);
    if (row === undefined) throw new Error('nema unosa na poslužitelju');
    remote.put('tracker_entries', { ...row, updated_at: '2026-11-12T08:00:00+00:00', amount: 1500 });
    await syncOnce(db, remote, ids);
    expect(listTrackerEntries(db, LOCAL, '2026-11-10', '2026-11-10')).toEqual([
      expect.objectContaining({ id: entry.id, userId: LOCAL, amount: 1500 }),
      expect.objectContaining({ id: income.id, kind: 'income', amount: 150_000 }),
    ]);
    expect(countQueue(db)).toBe(0);
  });

  it('pull donosi nove retke s drugog uređaja i ne vraća ih u red', async () => {
    const { db, remote } = await setup();
    await syncOnce(db, remote, ids);
    remote.put('schedule_blocks', remoteBlock('b-remote'));

    const result = await syncOnce(db, remote, ids);
    expect(result.applied).toBe(1);
    const local = await getBlock(db, LOCAL, 'b-remote');
    expect(local).toMatchObject({ userId: LOCAL, title: 'S drugog uređaja', updatedAt: '2026-11-11T08:00:00.000Z' });
    expect(countQueue(db)).toBe(0);
  });

  it('konflikt: noviji remote prepisuje lokalni i briše lokalnu izmjenu iz reda', async () => {
    const { db, remote } = await setup();
    const block = await createBlock(db, LOCAL, blockInput, testDeps('2026-11-11T07:00:00.000Z'));
    await syncOnce(db, remote, ids);
    await updateBlock(db, LOCAL, block.id, { title: 'Lokalno' }, testDeps('2026-11-11T08:00:00.000Z'));
    remote.put('schedule_blocks', remoteBlock(block.id, { title: 'Remote', updated_at: '2026-11-11T09:00:00+00:00' }));

    await syncOnce(db, remote, ids);
    expect((await getBlock(db, LOCAL, block.id))?.title).toBe('Remote');
    expect(remote.rows('schedule_blocks')[0].title).toBe('Remote');
  });

  it('konflikt: noviji lokalni pobjeđuje i šalje se', async () => {
    const { db, remote } = await setup();
    const block = await createBlock(db, LOCAL, blockInput, testDeps('2026-11-11T07:00:00.000Z'));
    await syncOnce(db, remote, ids);
    remote.put('schedule_blocks', remoteBlock(block.id, { title: 'Remote', updated_at: '2026-11-11T08:00:00+00:00' }));
    await updateBlock(db, LOCAL, block.id, { title: 'Lokalno' }, testDeps('2026-11-11T09:00:00.000Z'));

    await syncOnce(db, remote, ids);
    expect((await getBlock(db, LOCAL, block.id))?.title).toBe('Lokalno');
    expect(remote.rows('schedule_blocks')[0].title).toBe('Lokalno');
  });

  it('kursor ne ovisi o satu uređaja: stara offline izmjena s drugog uređaja ipak stiže', async () => {
    const { db, remote } = await setup();
    await syncOnce(db, remote, ids);
    remote.put('schedule_blocks', remoteBlock('b-new', { updated_at: '2026-11-11T10:00:00+00:00' }));
    await syncOnce(db, remote, ids);
    // Drugi uređaj tek sada šalje izmjenu napravljenu jučer.
    remote.put('schedule_blocks', remoteBlock('b-old', { updated_at: '2026-11-10T10:00:00+00:00' }));
    await syncOnce(db, remote, ids);
    expect(await getBlock(db, LOCAL, 'b-old')).not.toBeNull();
  });

  it('pull ide po stranicama', async () => {
    const { db, remote } = await setup();
    await syncOnce(db, remote, ids);
    for (let index = 0; index < PULL_PAGE + 3; index += 1) {
      remote.put('xp_events', {
        id: `x-${String(index).padStart(4, '0')}`,
        user_id: UID,
        created_at: '2026-11-11T08:00:00+00:00',
        updated_at: '2026-11-11T08:00:00+00:00',
        date: '2026-11-11',
        source: 'task',
        source_id: null,
        amount: 10,
      });
    }
    const result = await syncOnce(db, remote, ids);
    expect(result.applied).toBe(PULL_PAGE + 3);
  });

  it('lokalno brisanje briše i na poslužitelju', async () => {
    const { db, remote } = await setup();
    const block = await createBlock(db, LOCAL, blockInput, testDeps());
    await syncOnce(db, remote, ids);
    deleteBlock(db, LOCAL, block.id);
    const result = await syncOnce(db, remote, ids);
    expect(result.deleted).toBe(1);
    expect(remote.rows('schedule_blocks')).toEqual([]);
    expect(countQueue(db)).toBe(0);
  });

  it('brisanje s drugog uređaja (tombstone) briše lokalno, osim ako je lokalna izmjena novija', async () => {
    const { db, remote } = await setup();
    const deps = testDeps('2026-11-11T07:00:00.000Z');
    const gone = await createBlock(db, LOCAL, blockInput, deps);
    const kept = await createBlock(db, LOCAL, { ...blockInput, title: 'Ostaje' }, deps);
    await syncOnce(db, remote, ids);

    remote.removeFromOtherDevice('schedule_blocks', gone.id, '2026-11-11T08:00:00+00:00');
    remote.removeFromOtherDevice('schedule_blocks', kept.id, '2026-11-11T08:00:00+00:00');
    await updateBlock(db, LOCAL, kept.id, { title: 'Ostaje (novije)' }, testDeps('2026-11-11T09:00:00.000Z'));

    const result = await syncOnce(db, remote, ids);
    expect(result.removedLocally).toBe(1);
    expect(await getBlock(db, LOCAL, gone.id)).toBeNull();
    expect((await getBlock(db, LOCAL, kept.id))?.title).toBe('Ostaje (novije)');
    expect(remote.rows('schedule_blocks').map((row) => row.id)).toEqual([kept.id]);
  });

  it('postavke s dva uređaja (drugi id): novije ostaju, na poslužitelju samo jedan red', async () => {
    const { db, remote } = await setup();
    await saveSettings(db, LOCAL, { ...settingsInput, theme: 'light' }, testDeps('2026-11-11T07:00:00.000Z'));
    remote.put('settings', {
      id: 'settings-remote',
      user_id: UID,
      created_at: '2026-11-11T06:00:00+00:00',
      updated_at: '2026-11-11T08:00:00+00:00',
      language: 'en',
      wake_time: '07:00',
      weekend_wake_time: null,
      sleep_hours: 8,
      morning_notif_time: '07:15',
      evening_notif_time: '22:00',
      wind_down_minutes: 30,
      morning_notif_enabled: true,
      evening_notif_enabled: true,
      wind_down_notif_enabled: true,
      block_reminders_enabled: true,
      theme: 'dark',
      color_theme: 'violet',
      google_calendar_connected: false,
      score_plan: true,
      score_rules: false,
      score_sleep: false,
    });

    await syncOnce(db, remote, ids);
    expect(await getSettings(db, LOCAL)).toMatchObject({
      id: 'settings-remote',
      theme: 'dark',
      language: 'en',
      colorTheme: 'violet',
    });
    expect(remote.rows('settings').map((row) => row.id)).toEqual(['settings-remote']);
  });

  it('postavke nastale prije onih na računu: novije ostaju, stari remote red se briše', async () => {
    const { db, remote } = await setup();
    remote.put('settings', {
      id: 'settings-remote',
      user_id: UID,
      created_at: '2026-11-11T08:00:00+00:00',
      updated_at: '2026-11-11T08:00:00+00:00',
      language: 'en',
      wake_time: '07:00',
      weekend_wake_time: null,
      sleep_hours: 8,
      morning_notif_time: '07:15',
      evening_notif_time: '22:00',
      wind_down_minutes: 30,
      morning_notif_enabled: true,
      evening_notif_enabled: true,
      wind_down_notif_enabled: true,
      block_reminders_enabled: true,
      theme: 'dark',
      google_calendar_connected: false,
      score_plan: true,
      score_rules: false,
      score_sleep: false,
    });
    await saveSettings(db, LOCAL, settingsInput, testDeps('2026-11-11T07:00:00.000Z'));
    const local = await saveSettings(db, LOCAL, { ...settingsInput, theme: 'light' }, testDeps('2026-11-11T09:00:00.000Z'));

    await syncOnce(db, remote, ids);
    expect((await getSettings(db, LOCAL))?.theme).toBe('light');
    expect(remote.rows('settings').map((row) => row.id)).toEqual([local.id]);
  });

  describe('prva prijava na novom uređaju (onboarding je već ispunjen)', () => {
    const tuned: SettingsInput = { ...settingsInput, trackCalories: true, calorieGoal: 2200, colorTheme: 'violet' };
    const rule = (title: string, scope: Pick<RuleInput, 'period' | 'periodStart'> = { period: null, periodStart: null }): RuleInput => ({
      title,
      icon: null,
      activeDays: [0, 1, 2, 3, 4, 5, 6],
      activeHours: null,
      why: 'San',
      weight: 2,
      ...scope,
    });
    /** Id-evi jedinstveni po uređaju. */
    const deps = (device: string, start: string) => {
      const base = testDeps(start);
      return { ...base, newId: () => `${device}-${base.newId()}` };
    };

    /** Stari uređaj s podešenim postavkama, zabranom i XP-om, već na računu. */
    async function oldDevice(remote: FakeRemote) {
      const { db } = await setup();
      const old = deps('old', '2026-11-01T08:00:00.000Z');
      await saveSettings(db, LOCAL, tuned, old);
      await createRule(db, LOCAL, rule('Bez mobitela u krevetu'), old);
      const block = await createBlock(db, LOCAL, blockInput, old);
      setBlockStatus(db, LOCAL, block.id, 'done', old);
      await syncOnce(db, remote, ids);
      return db;
    }

    it('postavke računa ostaju na oba uređaja i na poslužitelju', async () => {
      const { db, remote } = await setup();
      const first = await oldDevice(remote);
      await saveSettings(db, LOCAL, settingsInput, deps('new', '2026-12-19T08:00:00.000Z'));

      await syncOnce(db, remote, ids);
      await syncOnce(first, remote, ids);

      expect(await getSettings(db, LOCAL)).toMatchObject(tuned);
      expect(await getSettings(first, LOCAL)).toMatchObject(tuned);
      expect(remote.rows('settings')).toHaveLength(1);
      expect(countQueue(db)).toBe(0);

      // Kasnija promjena na novom uređaju vrijedi kao i dosad.
      await saveSettings(db, LOCAL, { ...tuned, calorieGoal: 1900 }, deps('new', '2026-12-19T09:00:00.000Z'));
      await syncOnce(db, remote, ids);
      await syncOnce(first, remote, ids);
      expect((await getSettings(first, LOCAL))?.calorieGoal).toBe(1900);
    });

    it('promjena u Profilu dok se povijest još povlači ne prepisuje ostale postavke računa', async () => {
      const { db, remote } = await setup();
      const first = await oldDevice(remote);
      await saveSettings(db, LOCAL, settingsInput, deps('new', '2026-12-19T08:00:00.000Z'));
      // Postavke računa su već zapisane; korisnik u Profilu (još sa starim prikazom) mijenja jedno polje.
      remote.beforeFetch('schedule_blocks', () => {
        patchSettings(db, LOCAL, { windDownMinutes: 30 }, deps('new', '2026-12-19T08:00:05.000Z'));
      });

      await syncOnce(db, remote, ids);
      await syncOnce(first, remote, ids);

      expect(await getSettings(db, LOCAL)).toMatchObject({ ...tuned, windDownMinutes: 30 });
      expect(await getSettings(first, LOCAL)).toMatchObject({ ...tuned, windDownMinutes: 30 });
    });

    it('vrijedi i kad prvi prolaz pukne prije čitanja postavki', async () => {
      const { db, remote } = await setup();
      await oldDevice(remote);
      await saveSettings(db, LOCAL, settingsInput, deps('new', '2026-12-19T08:00:00.000Z'));
      remote.beforeFetch('settings', () => {
        throw new Error('network');
      });

      await expect(syncOnce(db, remote, ids)).rejects.toThrow('network');
      await syncOnce(db, remote, ids);
      expect(await getSettings(db, LOCAL)).toMatchObject(tuned);
    });

    it('ista stalna zabrana iz onboardinga se ne udvaja, nova i ona iz plana ostaju', async () => {
      const { db, remote } = await setup();
      await oldDevice(remote);
      const fresh = deps('new', '2026-12-19T08:00:00.000Z');
      await createRule(db, LOCAL, rule('bez  mobitela u krevetu '), fresh);
      await createRule(db, LOCAL, rule('Bez šećera'), fresh);
      await createRule(db, LOCAL, rule('Bez mobitela u krevetu', { period: 'month', periodStart: '2026-12-01' }), fresh);

      await syncOnce(db, remote, ids);

      const local = await listRules(db, LOCAL);
      expect(local.map((item) => [item.title, item.period])).toEqual([
        ['Bez mobitela u krevetu', null],
        ['Bez šećera', null],
        ['Bez mobitela u krevetu', 'month'],
      ]);
      expect(remote.rows('rules')).toHaveLength(3);
    });

    it('istoimene zabrane računa na različitim stranicama pulla ostaju obje', async () => {
      const { db, remote } = await setup();
      const first = await oldDevice(remote);
      await syncOnce(first, remote, ids); // stari uređaj je već povukao svoje zabrane
      const old = deps('old-rules', '2026-12-18T08:00:00.000Z');
      for (let index = 0; index < PULL_PAGE; index += 1) await createRule(first, LOCAL, rule(`Zabrana ${index}`), old);
      await syncOnce(first, remote, ids); // istoimena ide zadnja, na drugu stranicu
      await createRule(first, LOCAL, rule('Bez mobitela u krevetu'), old);
      await syncOnce(first, remote, ids);
      const onServer = remote.rows('rules').length;
      expect(onServer).toBeGreaterThan(PULL_PAGE);

      await createRule(db, LOCAL, rule('Bez mobitela u krevetu'), deps('new', '2026-12-19T08:00:00.000Z'));
      await syncOnce(db, remote, ids);
      const same = (await listRules(db, LOCAL)).filter((item) => item.title === 'Bez mobitela u krevetu');
      expect(same).toHaveLength(2);
      expect(same.every((item) => !item.id.startsWith('new'))).toBe(true);
      expect(remote.rows('rules')).toHaveLength(onServer);
    });

    it('prvi uređaj računa: ono što nastane nakon prvog synca nije povijest ni ponovljeni onboarding', async () => {
      const { db, remote } = await setup();
      const own = deps('own', '2026-12-19T08:00:00.000Z');
      await createRule(db, LOCAL, rule('Bez mobitela u krevetu'), own);
      await syncOnce(db, remote, ids); // račun je bio prazan

      await createRule(db, LOCAL, rule('Bez mobitela u krevetu'), own);
      const block = await createBlock(db, LOCAL, blockInput, own);
      setBlockStatus(db, LOCAL, block.id, 'done', own);
      const second = await setup();
      await syncOnce(second.db, remote, ids);
      const theirs = await createBlock(second.db, LOCAL, blockInput, deps('two', '2026-12-19T09:00:00.000Z'));
      setBlockStatus(second.db, LOCAL, theirs.id, 'done', deps('two', '2026-12-19T09:00:00.000Z'));
      await syncOnce(second.db, remote, ids);

      const changes: RemoteChange[] = [];
      await syncOnce(db, remote, ids, undefined, (change) => void changes.push(change));
      expect((await listRules(db, LOCAL)).map((item) => item.title)).toEqual([
        'Bez mobitela u krevetu',
        'Bez mobitela u krevetu',
      ]);
      expect(changes).toContainEqual({ table: 'xp_events', firstPull: false });
      expect(changes.some((change) => change.firstPull)).toBe(false);
    });

    it('povijest XP-a javlja se kao prvi pull, kasnije promjene ne; i kad prolaz poslije pukne', async () => {
      const { db, remote } = await setup();
      const first = await oldDevice(remote);
      const changes: RemoteChange[] = [];
      const record = (change: RemoteChange) => void changes.push(change);
      remote.beforeFetch('reports', () => {
        throw new Error('network');
      });
      await expect(syncOnce(db, remote, ids, undefined, record)).rejects.toThrow('network');
      expect(changes).toContainEqual({ table: 'xp_events', firstPull: true });

      changes.length = 0;
      const later = deps('old-2', '2026-12-19T10:00:00.000Z');
      const block = await createBlock(first, LOCAL, { ...blockInput, date: '2026-12-19' }, later);
      setBlockStatus(first, LOCAL, block.id, 'done', later);
      await syncOnce(first, remote, ids);
      await syncOnce(db, remote, ids, undefined, record);
      expect(changes.filter((change) => change.table === 'xp_events')).toEqual([{ table: 'xp_events', firstPull: false }]);
    });
  });

  it('greška poslužitelja ostavlja red netaknut za sljedeći pokušaj', async () => {
    const { db, remote } = await setup();
    await syncOnce(db, remote, ids);
    await createBlock(db, LOCAL, blockInput, testDeps());
    const failing: RemoteStore = {
      fetchChanged: remote.fetchChanged.bind(remote),
      fetchTombstones: remote.fetchTombstones.bind(remote),
      remove: remote.remove.bind(remote),
      upsert: async () => {
        throw new Error('network');
      },
    };
    await expect(syncOnce(db, failing, ids)).rejects.toThrow('network');
    expect(countQueue(db)).toBe(1);
    await syncOnce(db, remote, ids);
    expect(countQueue(db)).toBe(0);
    expect(remote.rows('schedule_blocks')).toHaveLength(1);
  });

  describe('P1 audita: promjena računa na istom uređaju', () => {
    const UID_B = '22222222-2222-2222-2222-222222222222';
    const idsB = { localUserId: LOCAL, remoteUserId: UID_B };

    it('A → odjava → B: ništa se ne šalje u B ni ne povlači iz B; → A nastavlja normalno', async () => {
      const { db, remote: remoteA } = await setup();
      const remoteB = new FakeRemote();
      const deps = testDeps();
      const blockA = await createBlock(db, LOCAL, blockInput, deps);
      await syncOnce(db, remoteA, ids);
      expect(remoteA.rows('schedule_blocks').map((row) => row.id)).toEqual([blockA.id]);

      // Račun B ima svoje podatke na poslužitelju; lokalno nastaje još jedna izmjena.
      remoteB.put('schedule_blocks', remoteBlock('b-of-B', { user_id: UID_B }));
      const blockLater = await createBlock(db, LOCAL, { ...blockInput, title: 'Kasnije' }, deps);
      const queueBefore = readQueue(db);

      await expect(syncOnce(db, remoteB, idsB)).rejects.toBeInstanceOf(AccountMismatchError);
      expect(remoteB.rows('schedule_blocks').map((row) => row.id)).toEqual(['b-of-B']);
      expect(remoteB.calls).toEqual({ upsert: 0, remove: 0 });
      expect(await getBlock(db, LOCAL, 'b-of-B')).toBeNull();
      expect(readQueue(db)).toEqual(queueBefore);

      // Povratak na A: izmjena iz vremena B ide u A, bez ičega iz B.
      const back = await syncOnce(db, remoteA, ids);
      expect(back.seeded).toBe(false);
      expect(remoteA.rows('schedule_blocks').map((row) => row.id).sort()).toEqual([blockA.id, blockLater.id].sort());
      expect(remoteA.rows('schedule_blocks').every((row) => row.user_id === UID)).toBe(true);
      expect(countQueue(db)).toBe(0);
    });

    it('greška nosi oba računa (za poruku u Računu)', async () => {
      const { db, remote } = await setup();
      await syncOnce(db, remote, ids);
      const error = await syncOnce(db, new FakeRemote(), idsB).catch((caught: unknown) => caught);
      expect(error).toBeInstanceOf(AccountMismatchError);
      expect(error).toMatchObject({ boundRemoteUserId: UID, signedInRemoteUserId: UID_B });
    });
  });

  it('P2 audita: oznaka "viđeno" dijagnoze stiže na drugi uređaj', async () => {
    const remote = new FakeRemote();
    const { db: phone } = await createTestDb();
    const { db: tablet } = await createTestDb();
    phone
      .insert(reports)
      .values({
        id: 'r-1',
        userId: LOCAL,
        createdAt: '2026-11-11T20:00:00.000Z',
        updatedAt: '2026-11-11T20:00:00.000Z',
        period: 'day',
        periodStart: '2026-11-11',
        sections: {},
        stats: {},
        promptVersion: 'v1',
        seenAt: null,
      })
      .run();
    await syncOnce(phone, remote, ids);
    await syncOnce(tablet, remote, ids);
    expect((await getReport(tablet, LOCAL, 'day', '2026-11-11'))?.seenAt).toBeNull();

    expect(markReportSeen(phone, LOCAL, 'day', '2026-11-11', testDeps('2026-11-12T07:00:00.000Z'))).toBe(true);
    await syncOnce(phone, remote, ids);
    await syncOnce(tablet, remote, ids);
    expect((await getReport(tablet, LOCAL, 'day', '2026-11-11'))?.seenAt).toBe('2026-11-12T07:00:00.000Z');
  });

  describe('isti dan na dva uređaja (prirodni ključ checkina)', () => {
    const localCheckin = (updatedAt: string) => ({
      id: 'c-local',
      userId: LOCAL,
      createdAt: updatedAt,
      updatedAt,
      date: '2026-11-11',
      kind: 'evening' as const,
      sleepStart: null,
      wakeTime: null,
      mood: null,
      dayRating: 4,
      note: null,
      scoreAreas: null,
      gaveUp: false,
      gaveUpNote: null,
    });
    const remoteCheckin = (updatedAt: string): Row => ({
      id: 'c-remote',
      user_id: UID,
      created_at: updatedAt,
      updated_at: updatedAt,
      date: '2026-11-11',
      kind: 'evening',
      sleep_start: null,
      wake_time: null,
      mood: null,
      day_rating: 2,
      note: null,
      score_areas: null,
      gave_up: false,
      gave_up_note: null,
    });
    const remoteItem: Row = {
      id: 'i-remote',
      user_id: UID,
      created_at: '2026-11-11T20:00:00+00:00',
      updated_at: '2026-11-11T20:00:00+00:00',
      checkin_id: 'c-remote',
      kind: 'open-question',
      ref_id: null,
      ok: true,
      outcome: 'ok',
      comment: null,
      later_date: null,
      moved_block_id: null,
    };

    it('noviji remote zamjenjuje lokalni checkin (sa stavkama)', async () => {
      const { db, remote } = await setup();
      db.insert(checkins).values(localCheckin('2026-11-11T19:00:00.000Z')).run();
      remote.put('checkins', remoteCheckin('2026-11-11T20:00:00+00:00'));
      remote.put('checkin_items', remoteItem);

      await syncOnce(db, remote, ids);
      const rows = db.select().from(checkins).all();
      expect(rows.map((row) => [row.id, row.dayRating])).toEqual([['c-remote', 2]]);
      expect(remote.rows('checkins').map((row) => row.id)).toEqual(['c-remote']);
    });

    it('noviji lokalni ostaje, remote dan se briše, njegove stavke se ne primjenjuju', async () => {
      const { db, remote } = await setup();
      db.insert(checkins).values(localCheckin('2026-11-11T21:00:00.000Z')).run();
      remote.put('checkins', remoteCheckin('2026-11-11T20:00:00+00:00'));
      remote.put('checkin_items', remoteItem);

      const result = await syncOnce(db, remote, ids);
      expect(result.skipped).toBe(2);
      expect(db.select().from(checkins).all().map((row) => row.id)).toEqual(['c-local']);
      expect(remote.rows('checkins').map((row) => row.id)).toEqual(['c-local']);
    });

    it('drugi uređaj šalje dan i stavke usred pulla: stavka stiže u sljedećem prolazu', async () => {
      const { db, remote } = await setup();
      // `checkins` je već pročitan kad dan i stavka stignu na poslužitelj.
      remote.beforeFetch('schedule_blocks', () => {
        remote.put('checkins', remoteCheckin('2026-11-11T20:00:00+00:00'));
        remote.put('checkin_items', remoteItem);
        remote.put('checkin_items', { ...remoteItem, id: 'i-remote-2' });
      });

      await syncOnce(db, remote, ids);
      expect(db.select().from(checkinItems).all()).toEqual([]);
      await syncOnce(db, remote, ids);
      expect(db.select().from(checkinItems).all().map((row) => row.id).sort()).toEqual(['i-remote', 'i-remote-2']);
    });

    it('stavka bez roditelja ne zaustavlja ostale stranice, a kursor nastavlja kad roditelj stigne', async () => {
      const { db, remote } = await setup();
      db.insert(checkins).values({ ...localCheckin('2026-11-10T20:00:00.000Z'), id: 'c-ok', date: '2026-11-10' }).run();
      await syncOnce(db, remote, ids);
      remote.beforeFetch('schedule_blocks', () => {
        remote.put('checkins', remoteCheckin('2026-11-11T20:00:00+00:00'));
        remote.put('checkin_items', { ...remoteItem, id: 'i-before', checkin_id: 'c-ok' });
        remote.put('checkin_items', remoteItem);
        for (let i = 0; i < PULL_PAGE; i += 1) {
          remote.put('checkin_items', { ...remoteItem, id: `i-ok-${i}`, checkin_id: 'c-ok' });
        }
      });

      const first = await syncOnce(db, remote, ids);
      // Preskočeni: vlastiti `c-ok` vraćen s poslužitelja i stavka bez roditelja.
      expect(first).toMatchObject({ applied: PULL_PAGE + 1, skipped: 2 });
      const second = await syncOnce(db, remote, ids);
      // Dan i stavka koja ga je čekala; ostali retci se ponovno čitaju bez promjene.
      expect(second).toMatchObject({ applied: 2, skipped: PULL_PAGE });
      expect(await syncOnce(db, remote, ids)).toMatchObject({ applied: 0, skipped: 0, upserted: 0 });
    });
  });

  it('drugi uređaj starijim retkom prepiše noviji: uređaj s novijim ga ponovno šalje', async () => {
    const { db: phone, remote } = await setup();
    const { db: tablet } = await createTestDb();
    const block = await createBlock(phone, LOCAL, blockInput, testDeps('2026-11-11T07:00:00.000Z'));
    await syncOnce(phone, remote, ids);
    await syncOnce(tablet, remote, ids);

    await updateBlock(tablet, LOCAL, block.id, { title: 'Starije' }, testDeps('2026-11-11T08:00:00.000Z'));
    await updateBlock(phone, LOCAL, block.id, { title: 'Novije' }, testDeps('2026-11-11T09:00:00.000Z'));
    // Mobitel završi cijeli sync nakon što je tablet pročitao blokove, a prije nego što ih pošalje.
    remote.beforeFetch('checkin_items', () => syncOnce(phone, remote, ids));
    await syncOnce(tablet, remote, ids);
    expect(remote.rows('schedule_blocks')[0].title).toBe('Starije');

    await syncOnce(phone, remote, ids);
    await syncOnce(tablet, remote, ids);
    expect(remote.rows('schedule_blocks')[0].title).toBe('Novije');
    expect((await getBlock(phone, LOCAL, block.id))?.title).toBe('Novije');
    expect((await getBlock(tablet, LOCAL, block.id))?.title).toBe('Novije');
    expect(await syncOnce(phone, remote, ids)).toMatchObject({ applied: 0, upserted: 0 });
  });

  describe('ista aktivnost premještena na dva uređaja', () => {
    const device = (name: string, start: string) => {
      const deps = testDeps(start);
      return { ...deps, newId: () => `${name}-${deps.newId()}` };
    };
    const evening = (blockId: string) => ({
      date: '2026-11-11',
      items: [{ blockId, outcome: 'not' as const, comment: '', later: 'tomorrow' as const, laterDate: null }],
      rules: [],
      rating: 3,
      note: '',
    });

    it('ostaje jedna kopija na oba uređaja i na poslužitelju', async () => {
      const { db: phone, remote } = await setup();
      const { db: tablet } = await createTestDb();
      const block = await createBlock(phone, LOCAL, blockInput, device('p', '2026-11-11T07:00:00.000Z'));
      await syncOnce(phone, remote, ids);
      await syncOnce(tablet, remote, ids);

      // Mobitel u upitu, tablet kroz „Nešto je iskrslo“, oba prije synca.
      saveEveningCheckin(phone, LOCAL, evening(block.id), device('p2', '2026-11-11T20:00:00.000Z'));
      applyUnexpected(
        tablet,
        LOCAL,
        { date: '2026-11-11', nowMinutes: 9 * 60, duration: 60, what: '', answers: { [block.id]: { choice: 'tomorrow' } } },
        device('t', '2026-11-11T09:00:00.000Z'),
      );
      for (const db of [phone, tablet, phone, tablet]) await syncOnce(db, remote, ids);

      expect(remote.rows('schedule_blocks').filter((row) => row.date === '2026-11-12')).toHaveLength(1);
      for (const db of [phone, tablet]) {
        expect((await listBlocksForDate(db, LOCAL, '2026-11-12')).map((b) => b.title)).toEqual(['Duboki rad']);
      }
      expect(await syncOnce(phone, remote, ids)).toMatchObject({ applied: 0, upserted: 0, deleted: 0 });
    });

    it('kopija odrađena na jednom ostaje odrađena i kad drugi pošalje svoju stariju', async () => {
      const { db: phone, remote } = await setup();
      const { db: tablet } = await createTestDb();
      const block = await createBlock(phone, LOCAL, blockInput, device('p', '2026-11-11T07:00:00.000Z'));
      await syncOnce(phone, remote, ids);
      await syncOnce(tablet, remote, ids);
      saveEveningCheckin(phone, LOCAL, evening(block.id), device('p2', '2026-11-11T20:00:00.000Z'));
      saveEveningCheckin(tablet, LOCAL, evening(block.id), device('t', '2026-11-11T20:30:00.000Z'));
      const [copy] = await listBlocksForDate(phone, LOCAL, '2026-11-12');
      if (!copy) throw new Error('moved block missing');
      setBlockStatus(phone, LOCAL, copy.id, 'done', device('p3', '2026-11-12T10:00:00.000Z'));
      for (const db of [phone, tablet, phone]) await syncOnce(db, remote, ids);
      for (const db of [phone, tablet]) {
        expect((await listBlocksForDate(db, LOCAL, '2026-11-12')).map((b) => b.status)).toEqual(['done']);
      }
    });
  });

  describe('ista XP nagrada na dva uređaja', () => {
    /** Svaki uređaj ima svoje id-jeve. */
    const device = (name: string, start: string) => {
      const deps = testDeps(start);
      return { ...deps, newId: () => `${name}-${deps.newId()}` };
    };

    it('„Gotovo“ na oba prije synca donosi XP jednom, na oba i na poslužitelju', async () => {
      const { db: phone, remote } = await setup();
      const { db: tablet } = await createTestDb();
      const block = await createBlock(phone, LOCAL, blockInput, device('p', '2026-11-11T07:00:00.000Z'));
      await syncOnce(phone, remote, ids);
      await syncOnce(tablet, remote, ids);

      setBlockStatus(phone, LOCAL, block.id, 'done', device('p2', '2026-11-11T10:00:00.000Z'));
      setBlockStatus(tablet, LOCAL, block.id, 'done', device('t', '2026-11-11T10:05:00.000Z'));
      // Mobitel pošalje svoj XP nakon što je tablet pročitao XP: na poslužitelju su tada oba.
      remote.beforeFetch('reports', () => syncOnce(phone, remote, ids));
      await syncOnce(tablet, remote, ids);
      expect(remote.rows('xp_events')).toHaveLength(2);

      await syncOnce(phone, remote, ids);
      await syncOnce(tablet, remote, ids);
      await syncOnce(phone, remote, ids);
      const onServer = remote.rows('xp_events').map((row) => row.id);
      expect(onServer).toHaveLength(1);
      expect((await listXpEvents(phone, LOCAL)).map((event) => event.id)).toEqual(onServer);
      expect((await listXpEvents(tablet, LOCAL)).map((event) => event.id)).toEqual(onServer);
      expect(await syncOnce(phone, remote, ids)).toMatchObject({ applied: 0, removedLocally: 0, upserted: 0, deleted: 0 });
    });

    it('večernji upit istog dana na oba donosi XP upita jednom', async () => {
      const { db: phone, remote } = await setup();
      const { db: tablet } = await createTestDb();
      const draft = { date: '2026-11-11', items: [], rules: [], rating: 4 as const, note: '' };
      saveEveningCheckin(phone, LOCAL, draft, device('p', '2026-11-11T20:00:00.000Z'));
      saveEveningCheckin(tablet, LOCAL, draft, device('t', '2026-11-11T20:05:00.000Z'));
      await syncOnce(phone, remote, ids);
      await syncOnce(tablet, remote, ids);
      await syncOnce(phone, remote, ids);
      for (const db of [phone, tablet]) {
        const xp = await listXpEvents(db, LOCAL);
        expect(xp).toHaveLength(1);
        expect(xp[0].sourceId).toBe((await getEveningCheckin(db, LOCAL, '2026-11-11'))?.checkin.id);
      }
      expect(remote.rows('xp_events')).toHaveLength(1);
    });

    it('„Gotovo“ koje je drugi uređaj kasnije prijavio kao neodrađeno ne ostavlja XP', async () => {
      const { db: phone, remote } = await setup();
      const { db: tablet } = await createTestDb();
      const block = await createBlock(phone, LOCAL, blockInput, device('p', '2026-11-11T07:00:00.000Z'));
      await syncOnce(phone, remote, ids);
      await syncOnce(tablet, remote, ids);

      setBlockStatus(phone, LOCAL, block.id, 'done', device('p2', '2026-11-11T10:00:00.000Z'));
      setBlockStatus(tablet, LOCAL, block.id, 'skipped', device('t', '2026-11-11T10:05:00.000Z'));
      await syncOnce(phone, remote, ids);
      await syncOnce(tablet, remote, ids);
      await syncOnce(phone, remote, ids);
      for (const db of [phone, tablet]) {
        expect((await getBlock(db, LOCAL, block.id))?.status).toBe('skipped');
        expect(await listXpEvents(db, LOCAL)).toEqual([]);
      }
      expect(remote.rows('xp_events')).toEqual([]);
    });

    it('stari duplikat (već sinkroniziran) ukloni se pri sljedećem syncu', async () => {
      const { db, remote } = await setup();
      const block = await createBlock(db, LOCAL, blockInput, device('p', '2026-11-11T07:00:00.000Z'));
      setBlockStatus(db, LOCAL, block.id, 'done', device('p2', '2026-11-11T10:00:00.000Z'));
      const [event] = await listXpEvents(db, LOCAL);
      db.insert(xpEvents).values({ ...event, id: 'stari', updatedAt: '2026-11-11T09:00:00.000Z' }).run();
      expect(await syncOnce(db, remote, ids)).toMatchObject({ removedLocally: 1 });
      expect((await listXpEvents(db, LOCAL)).map((item) => item.id)).toEqual([event.id]);
      expect(remote.rows('xp_events').map((row) => row.id)).toEqual([event.id]);
    });
  });
});
