/**
 * @jest-environment node
 */
import { describe, expect, it } from '@jest/globals';
import { migrate } from 'drizzle-orm/expo-sqlite/migrator';
import { ZodError } from 'zod';

import { createDb } from './db';
import migrations from './migrations/migrations';

import {
  createBlock,
  createBlocks,
  deleteBlock,
  deleteSettings,
  getBlock,
  getSettings,
  listBlocksBetween,
  listXpEvents,
  listBlocksForDate,
  patchSettings,
  saveSettings,
  setBlockNote,
  setBlockStatus,
  updateBlock,
  type ScheduleBlockInput,
  type SettingsInput,
} from './repos';
import { createNodeSqliteClient } from './testing/node-sqlite-client';
import { createTestDb, testDeps } from './testing/test-db';

const USER = 'user-1';
const OTHER = 'user-2';

const settingsInput: SettingsInput = {
  language: 'hr',
  wakeTime: '06:30',
  weekendWakeTime: '08:00',
  sleepHours: 7.5,
  morningNotifTime: '06:45',
  eveningNotifTime: '21:00',
  windDownMinutes: 45,
  morningNotifEnabled: true,
  eveningNotifEnabled: false,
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

const block = (overrides: Partial<ScheduleBlockInput> = {}): ScheduleBlockInput => ({
  date: '2026-11-08',
  title: 'Duboki rad',
  start: '09:00',
  end: '10:30',
  taskId: null,
  kind: 'task',
  source: 'user',
  status: 'planned',
  ...overrides,
});

describe('migracije', () => {
  it('stvaraju svih 11 tablica + red promjena synca', async () => {
    const { raw } = await createTestDb();
    const tables = raw
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE '\\_%' ESCAPE '\\' AND name NOT LIKE 'sqlite_%' ORDER BY name")
      .all()
      .map((row) => row.name);
    expect(tables).toEqual([
      'checkin_items',
      'checkins',
      'goals',
      'quests',
      'reports',
      'rule_logs',
      'rules',
      'schedule_blocks',
      'settings',
      'sync_queue',
      'sync_state',
      'tasks',
      'tracker_entries',
      'xp_events',
    ]);
  });

  it('su idempotentne (drugo pokretanje ne pada)', async () => {
    const { db } = await createTestDb();
    await expect(migrate(db, migrations)).resolves.toBeUndefined();
  });

  it('0002 dodaje vikend buđenje i prekidače obavijesti postojećim postavkama', async () => {
    const { client, raw } = createNodeSqliteClient();
    const db = createDb(client);
    const before = {
      journal: { ...migrations.journal, entries: migrations.journal.entries.slice(0, 2) },
      migrations: { m0000: migrations.migrations.m0000, m0001: migrations.migrations.m0001 },
    };
    await migrate(db, before);
    raw
      .prepare(
        "INSERT INTO settings (id, user_id, created_at, updated_at, language, wake_time, sleep_hours, morning_notif_time, evening_notif_time, wind_down_minutes, theme, google_calendar_connected) VALUES ('s', 'u', '2026-11-08T06:00:00.000Z', '2026-11-08T06:00:00.000Z', 'hr', '07:00', 8, '07:00', '21:15', 45, 'system', 0)",
      )
      .run();
    await migrate(db, migrations);
    expect(await getSettings(db, 'u')).toMatchObject({
      weekendWakeTime: null,
      morningNotifEnabled: true,
      eveningNotifEnabled: true,
      windDownNotifEnabled: true,
      blockRemindersEnabled: true,
    });
  });

  it('uključuju strane ključeve', async () => {
    const { raw } = await createTestDb();
    expect(raw.prepare('PRAGMA foreign_keys').get()).toEqual({ foreign_keys: 1 });
    expect(() =>
      raw
        .prepare(
          "INSERT INTO checkin_items (id, user_id, created_at, updated_at, checkin_id, kind, ok) VALUES ('x', 'u', 't', 't', 'nema', 'task', 1)",
        )
        .run(),
    ).toThrow(/FOREIGN KEY/);
  });
});

describe('settings repo', () => {
  it('vraća null prije spremanja', async () => {
    const { db } = await createTestDb();
    expect(await getSettings(db, USER)).toBeNull();
  });

  it('sprema i čita postavke (round-trip, uključujući boolean i decimalne sate)', async () => {
    const { db } = await createTestDb();
    const saved = await saveSettings(db, USER, settingsInput, testDeps());
    expect(saved).toMatchObject({ ...settingsInput, id: 'id-1', userId: USER });
    expect(await getSettings(db, USER)).toEqual(saved);
  });

  it('drugo spremanje ažurira isti red: id i createdAt ostaju, updatedAt se mijenja', async () => {
    const { db, raw } = await createTestDb();
    const deps = testDeps();
    const first = await saveSettings(db, USER, settingsInput, deps);
    const second = await saveSettings(db, USER, { ...settingsInput, language: 'en' }, deps);
    expect(second.id).toBe(first.id);
    expect(second.createdAt).toBe(first.createdAt);
    expect(second.updatedAt > first.updatedAt).toBe(true);
    expect((await getSettings(db, USER))?.language).toBe('en');
    expect(raw.prepare('SELECT COUNT(*) AS n FROM settings').get()).toEqual({ n: 1 });
  });

  it('tema boja plamena (odluka 81): sprema se, čita i mijenja; zadano null', async () => {
    const { db } = await createTestDb();
    const deps = testDeps();
    expect((await saveSettings(db, USER, settingsInput, deps)).colorTheme).toBeNull();
    await saveSettings(db, USER, { ...settingsInput, colorTheme: 'violet' }, deps);
    expect((await getSettings(db, USER))?.colorTheme).toBe('violet');
    await saveSettings(db, USER, { ...settingsInput, colorTheme: 'rose' }, deps);
    expect((await getSettings(db, USER))?.colorTheme).toBe('rose');
  });

  it('postavke su po korisniku', async () => {
    const { db } = await createTestDb();
    const deps = testDeps();
    await saveSettings(db, USER, settingsInput, deps);
    expect(await getSettings(db, OTHER)).toBeNull();
    await saveSettings(db, OTHER, { ...settingsInput, theme: 'dark' }, deps);
    expect((await getSettings(db, USER))?.theme).toBe('system');
    expect((await getSettings(db, OTHER))?.theme).toBe('dark');
  });

  it('neispravan ulaz baca ZodError i ništa ne zapisuje', async () => {
    const { db } = await createTestDb();
    await expect(
      saveSettings(db, USER, { ...settingsInput, wakeTime: '25:00' }, testDeps()),
    ).rejects.toBeInstanceOf(ZodError);
    await expect(
      saveSettings(db, USER, { ...settingsInput, sleepHours: 7.3 }, testDeps()),
    ).rejects.toBeInstanceOf(ZodError);
    expect(await getSettings(db, USER)).toBeNull();
  });

  it('neispravno ažuriranje ne mijenja postojeće postavke', async () => {
    const { db } = await createTestDb();
    const deps = testDeps();
    const saved = await saveSettings(db, USER, settingsInput, deps);
    await expect(
      saveSettings(db, USER, { ...settingsInput, windDownMinutes: -5 }, deps),
    ).rejects.toBeInstanceOf(ZodError);
    expect(await getSettings(db, USER)).toEqual(saved);
  });

  it('patchSettings mijenja samo zadana polja; bez postavki null, neispravno ne piše', async () => {
    const { db } = await createTestDb();
    const deps = testDeps();
    expect(patchSettings(db, USER, { theme: 'dark' }, deps)).toBeNull();
    const saved = await saveSettings(db, USER, settingsInput, deps);
    const patched = patchSettings(db, USER, { theme: 'dark' }, deps);
    expect(patched).toEqual({ ...saved, theme: 'dark', updatedAt: patched?.updatedAt });
    expect((patched?.updatedAt ?? '') > saved.updatedAt).toBe(true);
    expect(() => patchSettings(db, USER, { windDownMinutes: -5 }, deps)).toThrow(ZodError);
    expect(await getSettings(db, USER)).toEqual(patched);
  });

  it('briše postavke', async () => {
    const { db } = await createTestDb();
    await saveSettings(db, USER, settingsInput, testDeps());
    expect(await deleteSettings(db, USER)).toBe(true);
    expect(await getSettings(db, USER)).toBeNull();
    expect(await deleteSettings(db, USER)).toBe(false);
  });
});

describe('schedule_blocks repo', () => {
  it('stvara i čita blok', async () => {
    const { db } = await createTestDb();
    const created = await createBlock(db, USER, block(), testDeps());
    expect(created).toMatchObject({ ...block(), id: 'id-1', userId: USER });
    expect(created.createdAt).toBe(created.updatedAt);
    expect(await getBlock(db, USER, created.id)).toEqual(created);
  });

  it('čuva null taskId i san preko ponoći', async () => {
    const { db } = await createTestDb();
    const sleep = await createBlock(
      db,
      USER,
      block({ title: 'San', start: '23:00', end: '06:30', kind: 'sleep' }),
      testDeps(),
    );
    expect(await getBlock(db, USER, sleep.id)).toEqual(sleep);
  });

  it('odbija neispravan blok (kraj prije početka, loš datum) bez zapisa', async () => {
    const { db } = await createTestDb();
    const deps = testDeps();
    await expect(createBlock(db, USER, block({ end: '08:00' }), deps)).rejects.toBeInstanceOf(
      ZodError,
    );
    await expect(
      createBlock(db, USER, block({ date: '2026-02-30' }), deps),
    ).rejects.toBeInstanceOf(ZodError);
    await expect(createBlock(db, USER, block({ title: '  ' }), deps)).rejects.toBeInstanceOf(
      ZodError,
    );
    expect(await listBlocksForDate(db, USER, '2026-11-08')).toEqual([]);
  });

  it('lista dana: samo taj dan i korisnik, poredano po početku', async () => {
    const { db } = await createTestDb();
    const deps = testDeps();
    await createBlock(db, USER, block({ title: 'Teretana', start: '18:00', end: '19:00' }), deps);
    await createBlock(db, USER, block({ title: 'Doručak', start: '07:00', end: '07:30' }), deps);
    await createBlock(db, USER, block({ title: 'Sutra', date: '2026-11-09' }), deps);
    await createBlock(db, OTHER, block({ title: 'Tuđi' }), deps);
    await createBlock(db, USER, block({ title: 'Rad', start: '09:00', end: '12:00' }), deps);
    const titles = (await listBlocksForDate(db, USER, '2026-11-08')).map((b) => b.title);
    expect(titles).toEqual(['Doručak', 'Rad', 'Teretana']);
  });

  it('lista raspona: dani od–do uključivo, samo korisnik, po danu pa početku', async () => {
    const { db } = await createTestDb();
    const deps = testDeps();
    await createBlock(db, USER, block({ title: 'Prije', date: '2026-11-07' }), deps);
    await createBlock(db, USER, block({ title: 'Kraj', date: '2026-11-10', start: '07:00', end: '08:00' }), deps);
    await createBlock(db, USER, block({ title: 'Kasno', start: '18:00', end: '19:00' }), deps);
    await createBlock(db, USER, block({ title: 'Rano', start: '07:00', end: '08:00' }), deps);
    await createBlock(db, USER, block({ title: 'Poslije', date: '2026-11-11' }), deps);
    await createBlock(db, OTHER, block({ title: 'Tuđi' }), deps);
    const titles = (await listBlocksBetween(db, USER, '2026-11-08', '2026-11-10')).map((b) => b.title);
    expect(titles).toEqual(['Rano', 'Kasno', 'Kraj']);
  });

  it('ažurira dio polja i osvježava updatedAt', async () => {
    const { db } = await createTestDb();
    const deps = testDeps();
    const created = await createBlock(db, USER, block(), deps);
    const updated = await updateBlock(db, USER, created.id, { status: 'done', end: '11:00' }, deps);
    expect(updated).toMatchObject({ status: 'done', end: '11:00', title: 'Duboki rad' });
    expect(updated?.createdAt).toBe(created.createdAt);
    expect(updated && updated.updatedAt > created.updatedAt).toBe(true);
    expect(await getBlock(db, USER, created.id)).toEqual(updated);
  });

  it('ignorira undefined u patchu', async () => {
    const { db } = await createTestDb();
    const deps = testDeps();
    const created = await createBlock(db, USER, block(), deps);
    const updated = await updateBlock(db, USER, created.id, { title: undefined }, deps);
    expect(updated?.title).toBe('Duboki rad');
  });

  it('neispravan patch ne mijenja blok', async () => {
    const { db } = await createTestDb();
    const deps = testDeps();
    const created = await createBlock(db, USER, block(), deps);
    await expect(
      updateBlock(db, USER, created.id, { start: '11:00' }, deps),
    ).rejects.toBeInstanceOf(ZodError);
    expect(await getBlock(db, USER, created.id)).toEqual(created);
  });

  it('ne vidi, ne mijenja i ne briše tuđe ili nepostojeće blokove', async () => {
    const { db } = await createTestDb();
    const deps = testDeps();
    const created = await createBlock(db, USER, block(), deps);
    expect(await getBlock(db, OTHER, created.id)).toBeNull();
    expect(await updateBlock(db, OTHER, created.id, { status: 'done' }, deps)).toBeNull();
    expect(await updateBlock(db, USER, 'nema', { status: 'done' }, deps)).toBeNull();
    expect(await deleteBlock(db, OTHER, created.id)).toBe(false);
    expect((await getBlock(db, USER, created.id))?.status).toBe('planned');
  });

  it('briše blok', async () => {
    const { db } = await createTestDb();
    const created = await createBlock(db, USER, block(), testDeps());
    expect(await deleteBlock(db, USER, created.id)).toBe(true);
    expect(await getBlock(db, USER, created.id)).toBeNull();
    expect(await deleteBlock(db, USER, created.id)).toBe(false);
  });

  it('createBlocks sprema sve blokove odjednom', async () => {
    const { db } = await createTestDb();
    const created = createBlocks(
      db,
      USER,
      [
        block({ title: 'Posao', start: '08:00', end: '16:00', kind: 'fixed' }),
        block({ title: 'Trening', start: '18:00', end: '19:00' }),
      ],
      testDeps(),
    );
    expect(created.map((b) => b.title)).toEqual(['Posao', 'Trening']);
    const stored = await listBlocksForDate(db, USER, '2026-11-08');
    expect(stored.map((b) => b.title)).toEqual(['Posao', 'Trening']);
    expect(createBlocks(db, USER, [], testDeps())).toEqual([]);
  });

  it('createBlocks: neispravan ulaz → ništa se ne zapisuje', async () => {
    const { db } = await createTestDb();
    const inputs = [block({ title: 'Dobar' }), block({ title: 'Loš', start: '10:00', end: '09:00' })];
    expect(() => createBlocks(db, USER, inputs, testDeps())).toThrow(ZodError);
    expect(await listBlocksForDate(db, USER, '2026-11-08')).toEqual([]);
  });
  it('bilješka (17c): bez bilješke je null, postavlja se i briše, ne dira status ni XP', async () => {
    const { db } = await createTestDb();
    const deps = testDeps();
    const created = await createBlock(db, USER, block(), deps);
    expect(created.note).toBeNull();
    setBlockStatus(db, USER, created.id, 'done', deps);
    const noted = setBlockNote(db, USER, created.id, 'Kasnio bus', deps);
    expect(noted).toMatchObject({ note: 'Kasnio bus', status: 'done' });
    expect((await getBlock(db, USER, created.id))?.note).toBe('Kasnio bus');
    // Uređivanje naziva/vremena ne briše bilješku.
    await updateBlock(db, USER, created.id, { title: 'Novi naziv' }, deps);
    expect((await getBlock(db, USER, created.id))?.note).toBe('Kasnio bus');
    setBlockNote(db, USER, created.id, null, deps);
    expect((await getBlock(db, USER, created.id))?.note).toBeNull();
    expect(setBlockNote(db, OTHER, created.id, 'tuđe', deps)).toBeNull();
    expect(() => setBlockNote(db, USER, created.id, 'x'.repeat(2001), deps)).toThrow(ZodError);
  });

  it('isti status ili ista bilješka ne pišu blok ni XP (sync ne pregazi drugi uređaj)', async () => {
    const { db } = await createTestDb();
    const deps = testDeps();
    const created = await createBlock(db, USER, block(), deps);
    const done = setBlockStatus(db, USER, created.id, 'done', deps);
    const [xp] = await listXpEvents(db, USER);
    expect(xp).toBeDefined();

    // Dvostruki dodir / „Gotovo“ na obavijesti za već odrađeno.
    expect(setBlockStatus(db, USER, created.id, 'done', deps)).toEqual(done);
    expect((await getBlock(db, USER, created.id))?.updatedAt).toBe(done?.updatedAt);
    expect(await listXpEvents(db, USER)).toEqual([xp]);

    const noted = setBlockNote(db, USER, created.id, 'Kasnio bus', deps);
    expect(setBlockNote(db, USER, created.id, 'Kasnio bus', deps)).toEqual(noted);
    expect((await getBlock(db, USER, created.id))?.updatedAt).toBe(noted?.updatedAt);
    expect(setBlockNote(db, USER, created.id, null, deps)?.note).toBeNull();
    expect(setBlockNote(db, USER, created.id, null, deps)?.updatedAt).toBe(
      (await getBlock(db, USER, created.id))?.updatedAt,
    );
  });

  it('XP zadatka: ista nagrada ostaje isti zapis, druga ga zamijeni, poništena ga ukloni', async () => {
    const { db } = await createTestDb();
    const deps = testDeps();
    const created = await createBlock(db, USER, block(), deps);
    setBlockStatus(db, USER, created.id, 'done', deps);
    const [doneXp] = await listXpEvents(db, USER);

    setBlockStatus(db, USER, created.id, 'partial', deps);
    const partial = await listXpEvents(db, USER);
    expect(partial).toHaveLength(1);
    expect(partial[0].id).not.toBe(doneXp.id);
    expect(partial[0].amount).toBeLessThan(doneXp.amount);

    setBlockStatus(db, USER, created.id, 'done', deps);
    const again = await listXpEvents(db, USER);
    expect(again).toHaveLength(1);
    expect(again[0].amount).toBe(doneXp.amount);

    setBlockStatus(db, USER, created.id, 'planned', deps);
    expect(await listXpEvents(db, USER)).toEqual([]);
    // Bez XP-a i bez nagrade: ništa se ne briše ni ne piše.
    setBlockStatus(db, USER, created.id, 'skipped', deps);
    expect(await listXpEvents(db, USER)).toEqual([]);
  });
});
