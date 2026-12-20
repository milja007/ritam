/**
 * Sync lokalne baze sa Supabaseom (korak 19): pull pa push.
 *
 * - Red promjena (`sync_queue`) pune SQLite okidači pri svakom upisu u 11 tablica.
 * - Pull: retci promijenjeni na poslužitelju nakon kursora (`synced_at` postavlja poslužitelj),
 *   primjenjuju se samo kad su noviji od lokalnih (zadnji `updatedAt` pobjeđuje), zatim tombstoni.
 * - Prva prijava na novom uređaju: onboarding je tamo već spremio zadane postavke s novijim vremenom, ali
 *   postavke računa su starije po nastanku i vrijede; ista stalna zabrana iz onboardinga se ne udvaja.
 * - Utrka s drugim uređajem: redak čiji roditelj još nije stigao zadržava kursor (ponovno se čita
 *   u sljedećem prolazu), a lokalni redak noviji od onoga na poslužitelju vraća se u red.
 * - Nakon pulla: ista XP nagrada s dva uređaja svodi se na jedan zapis (`xp_events` nema prirodni ključ).
 * - Push: brisanja (dijete → roditelj), pa upserti (roditelj → dijete); unos se uklanja iz reda
 *   samo ako se nije mijenjao tijekom slanja.
 */
import { and, eq, getTableColumns, inArray, isNull } from 'drizzle-orm';
import type { SQLiteTable } from 'drizzle-orm/sqlite-core';

import {
  NATURAL_KEYS,
  SYNC_TABLES,
  chunk,
  duplicateXpIds,
  outdatedXpIds,
  isRemoteNewer,
  isSyncTable,
  naturalKeyOf,
  planPush,
  toLocalRow,
  toRemoteRow,
  type Row,
  type SyncTable,
} from '@/core/sync';

import type { RitamDb } from '../db';
import * as schema from '../schema';
import type { PullCursor, RemoteStore } from './remote';
import {
  APPLYING_REMOTE,
  FIRST_PULL_DONE,
  LAST_SYNC,
  REMOTE_USER,
  TOMBSTONE_CURSOR,
  ackQueued,
  cursorKey,
  deleteState,
  dropQueued,
  enqueue,
  enqueueAll,
  getState,
  queuedOp,
  readQueue,
  setState,
} from './state';

export const PULL_PAGE = 500;
const PUSH_CHUNK = 100;

type Tx = Parameters<Parameters<RitamDb['transaction']>[0]>[0];

const TABLES: Record<SyncTable, SQLiteTable> = {
  settings: schema.settings,
  rules: schema.rules,
  checkins: schema.checkins,
  schedule_blocks: schema.scheduleBlocks,
  checkin_items: schema.checkinItems,
  rule_logs: schema.ruleLogs,
  xp_events: schema.xpEvents,
  reports: schema.reports,
  quests: schema.quests,
  goals: schema.goals,
  tasks: schema.tasks,
  tracker_entries: schema.trackerEntries,
};

type IdColumns = { id: ReturnType<typeof getTableColumns>[string]; userId: ReturnType<typeof getTableColumns>[string] };

function columnsOf(table: SyncTable) {
  return getTableColumns(TABLES[table]);
}

function idColumns(table: SyncTable): IdColumns {
  const columns = columnsOf(table);
  return { id: columns.id, userId: columns.userId };
}

function selectById(db: Tx | RitamDb, table: SyncTable, id: string): Row | undefined {
  return db.select().from(TABLES[table]).where(eq(idColumns(table).id, id)).get() as Row | undefined;
}

function selectUserRows(db: Tx | RitamDb, table: SyncTable, userId: string): Row[] {
  return db.select().from(TABLES[table]).where(eq(idColumns(table).userId, userId)).all() as Row[];
}

function deleteById(db: Tx, table: SyncTable, id: string): void {
  db.delete(TABLES[table]).where(eq(idColumns(table).id, id)).run();
}

function isConstraintError(error: unknown): boolean {
  // Ne `instanceof Error`: greške nativnog drivera mogu doći iz drugog realma.
  const message = typeof error === 'object' && error !== null && 'message' in error ? String(error.message) : '';
  return /constraint/i.test(message);
}

function isForeignKeyError(error: unknown): boolean {
  return isConstraintError(error) && /foreign key/i.test(String((error as { message: unknown }).message));
}

export type ApplyResult = {
  applied: number;
  skipped: number;
  /** Indeks prvog retka čiji roditelj lokalno ne postoji (`null` kad takvog nema). */
  firstOrphan: number | null;
};

export type ApplyOptions = {
  /** Ovaj uređaj još nije primio nijedan redak te tablice s računa (prva prijava). */
  firstPull?: boolean;
};

/**
 * Pri prvoj prijavi postavke računa vrijede ako su nastale prije lokalnih: lokalne su tada upravo iz
 * onboardinga na novom uređaju (nužan prije prijave) i novije su samo po vremenu. Inače bi zadane
 * vrijednosti prepisale trackere, ciljeve i vremena na svim uređajima.
 */
function accountSettingsWin(table: SyncTable, local: Row, remote: Row): boolean {
  return table === 'settings' && isRemoteNewer(String(remote.createdAt), String(local.createdAt));
}

/**
 * Primjenjuje retke s poslužitelja na lokalnu bazu (okidači reda utišani).
 * Pravila: lokalno brisanje na čekanju pobjeđuje; inače zadnji `updatedAt` pobjeđuje. Sudar
 * prirodnog ključa (drugi id, npr. isti dan na dva uređaja) — noviji ostaje; ako ostaje lokalni,
 * remote redak ide u red za brisanje. Lokalni redak noviji od remotea, a kojeg nema u redu, znači
 * da ga je drugi uređaj prepisao starijim (push između našeg pulla i njegova) — ide ponovno u red.
 */
export function applyRemoteRows(
  db: RitamDb,
  table: SyncTable,
  remoteRows: readonly Row[],
  localUserId: string,
  options: ApplyOptions = {},
): ApplyResult {
  const columns = Object.keys(columnsOf(table));
  const naturalKey = NATURAL_KEYS[table];
  let applied = 0;
  let skipped = 0;
  let firstOrphan: number | null = null;

  db.transaction((tx) => {
    setState(tx, APPLYING_REMOTE, '1');
    try {
      for (const [index, remote] of remoteRows.entries()) {
        const row = toLocalRow(remote, { localUserId, columns });
        const id = String(row.id);
        const updatedAt = String(row.updatedAt);
        const existing = selectById(tx, table, id);

        if (existing) {
          if (!isRemoteNewer(String(existing.updatedAt), updatedAt)) {
            if (isRemoteNewer(updatedAt, String(existing.updatedAt)) && queuedOp(tx, table, id) === null) {
              enqueue(tx, table, id, 'upsert');
            }
            skipped += 1;
            continue;
          }
          try {
            tx.update(TABLES[table]).set(row as never).where(eq(idColumns(table).id, id)).run();
          } catch (error) {
            if (!isForeignKeyError(error)) throw error;
            firstOrphan ??= index;
            skipped += 1;
            continue;
          }
          dropQueued(tx, table, id);
          applied += 1;
          continue;
        }

        if (queuedOp(tx, table, id) === 'delete') {
          skipped += 1;
          continue;
        }

        if (naturalKey !== null) {
          const key = naturalKeyOf(row, naturalKey);
          const clash = selectUserRows(tx, table, localUserId).find(
            (local) => local.id !== id && naturalKeyOf(local, naturalKey) === key,
          );
          if (clash) {
            const accountWins = options.firstPull === true && accountSettingsWin(table, clash, row);
            if (accountWins || isRemoteNewer(String(clash.updatedAt), updatedAt)) {
              deleteById(tx, table, String(clash.id));
              // Lokalni redak nikad ne smije stići na poslužitelj (tamo je noviji).
              dropQueued(tx, table, String(clash.id));
            } else {
              enqueue(tx, table, id, 'delete');
              skipped += 1;
              continue;
            }
          }
        }

        try {
          tx.insert(TABLES[table]).values(row as never).run();
          applied += 1;
        } catch (error) {
          // Stavka checkina bez roditelja: lokalno nije prihvaćen (pobijedio je lokalni dan; push ga
          // briše sa stavkama) ili ga je drugi uređaj poslao nakon što smo pročitali `checkins`.
          if (!isConstraintError(error)) throw error;
          if (isForeignKeyError(error)) firstOrphan ??= index;
          skipped += 1;
        }
      }
    } finally {
      deleteState(tx, APPLYING_REMOTE);
    }
  });
  return { applied, skipped, firstOrphan };
}

function readCursor(db: RitamDb, table: SyncTable): PullCursor | null {
  const value = getState(db, cursorKey(table));
  if (value === null) return null;
  try {
    const parsed = JSON.parse(value) as Partial<PullCursor>;
    return typeof parsed.at === 'string' && typeof parsed.id === 'string' ? { at: parsed.at, id: parsed.id } : null;
  } catch {
    return null;
  }
}

function cursorOf(row: Row): PullCursor {
  return { at: String(row.synced_at), id: String(row.id) };
}

const normalTitle = (title: string) => title.trim().replace(/\s+/g, ' ').toLocaleLowerCase();

/**
 * Prva prijava: stalna zabrana koju je korisnik u onboardingu novog uređaja ponovno upisao, a račun
 * je već ima (isti naziv), uklanja se lokalno dok još nema zapisa. Na poslužitelju nikad nije bila.
 * `accountIds` su sve zabrane računa dosad povučene u ovom pullu (sve stranice) — one se ne diraju.
 */
function dropRepeatedRules(db: RitamDb, accountIds: ReadonlySet<string>, localUserId: string): number {
  return db.transaction((tx) => {
    const standing = tx
      .select({ id: schema.rules.id, title: schema.rules.title })
      .from(schema.rules)
      .where(and(eq(schema.rules.userId, localUserId), isNull(schema.rules.period)))
      .all();
    const accountTitles = new Set(
      standing.filter((rule) => accountIds.has(rule.id)).map((rule) => normalTitle(rule.title)),
    );
    const repeated = standing.filter((rule) => {
      if (accountIds.has(rule.id) || !accountTitles.has(normalTitle(rule.title))) return false;
      const log = tx.select({ id: schema.ruleLogs.id }).from(schema.ruleLogs).where(eq(schema.ruleLogs.ruleId, rule.id));
      return log.limit(1).all().length === 0;
    });
    setState(tx, APPLYING_REMOTE, '1');
    try {
      for (const rule of repeated) {
        deleteById(tx, 'rules', rule.id);
        dropQueued(tx, 'rules', rule.id);
      }
    } finally {
      deleteState(tx, APPLYING_REMOTE);
    }
    return repeated.length;
  });
}

/** Podaci s računa upravo su zapisani lokalno (stranica jedne tablice). */
export type RemoteChange = {
  table: SyncTable;
  /** Prvi retci te tablice na ovom uređaju: stigla je povijest računa, ne nova promjena. */
  firstPull: boolean;
};

export type PullResult = { applied: number; skipped: number; removedLocally: number };

/** `onChange` se javlja odmah nakon zapisa, pa pozivatelj zna za promjene i kad prolaz kasnije pukne. */
export async function pull(
  db: RitamDb,
  remote: RemoteStore,
  localUserId: string,
  onChange: (change: RemoteChange) => void = () => undefined,
): Promise<PullResult> {
  const result: PullResult = { applied: 0, skipped: 0, removedLocally: 0 };
  // Prazna tablica ne ostavlja kursor, pa on sam ne kaže je li ovo prva prijava (npr. prvi uređaj
  // računa povlači vlastite retke tek u drugom syncu). `LAST_SYNC` imaju uređaji starije verzije.
  const pulledBefore = getState(db, FIRST_PULL_DONE) !== null || getState(db, LAST_SYNC) !== null;

  for (const table of SYNC_TABLES) {
    let cursor = readCursor(db, table);
    const firstPull = cursor === null && !pulledBefore;
    // Nakon prvog retka bez roditelja spremljeni kursor stoji ispred njega; čitanje ide dalje.
    let held = false;
    const pulledIds = new Set<string>();
    for (;;) {
      const rows = await remote.fetchChanged(table, cursor, PULL_PAGE);
      if (rows.length === 0) break;
      const { applied, skipped, firstOrphan } = applyRemoteRows(db, table, rows, localUserId, { firstPull });
      if (firstPull && table === 'rules') {
        for (const row of rows) pulledIds.add(String(row.id));
        result.removedLocally += dropRepeatedRules(db, pulledIds, localUserId);
      }
      if (applied > 0) onChange({ table, firstPull });
      result.applied += applied;
      result.skipped += skipped;
      if (!held) {
        const safe = firstOrphan === null ? rows[rows.length - 1] : rows[firstOrphan - 1];
        if (safe) setState(db, cursorKey(table), JSON.stringify(cursorOf(safe)));
        held = firstOrphan !== null;
      }
      cursor = cursorOf(rows[rows.length - 1]);
      if (rows.length < PULL_PAGE) break;
    }
  }

  let afterId = Number(getState(db, TOMBSTONE_CURSOR) ?? '0');
  for (;;) {
    const tombstones = await remote.fetchTombstones(afterId, PULL_PAGE);
    if (tombstones.length === 0) break;
    db.transaction((tx) => {
      setState(tx, APPLYING_REMOTE, '1');
      try {
        for (const tombstone of tombstones) {
          if (!isSyncTable(tombstone.tableName)) continue;
          const local = selectById(tx, tombstone.tableName, tombstone.rowId);
          if (!local) {
            dropQueued(tx, tombstone.tableName, tombstone.rowId);
            continue;
          }
          // Lokalna izmjena nakon brisanja na drugom uređaju pobjeđuje (vratit će redak).
          if (isRemoteNewer(String(local.updatedAt), tombstone.deletedAt)) {
            deleteById(tx, tombstone.tableName, tombstone.rowId);
            dropQueued(tx, tombstone.tableName, tombstone.rowId);
            result.removedLocally += 1;
          }
        }
      } finally {
        deleteState(tx, APPLYING_REMOTE);
      }
    });
    afterId = tombstones[tombstones.length - 1].id;
    setState(db, TOMBSTONE_CURSOR, String(afterId));
    if (tombstones.length < PULL_PAGE) break;
  }
  setState(db, FIRST_PULL_DONE, '1');
  return result;
}

/**
 * Ista nagrada s dva uređaja → ostaje jedan XP zapis (`duplicateXpIds`), a nagrada koju je pobila
 * kasnija prijava s drugog uređaja se uklanja (`outdatedXpIds`). Okidači nisu utišani, pa brisanje
 * ide u red i na poslužitelj. Vraća broj uklonjenih.
 */
export function reconcileXp(db: RitamDb, localUserId: string): number {
  return db.transaction((tx) => {
    const { id, date, source, sourceId, updatedAt, userId } = schema.xpEvents;
    const events = tx
      .select({ id, date, source, sourceId, updatedAt })
      .from(schema.xpEvents)
      .where(eq(userId, localUserId))
      .all();
    const { scheduleBlocks: blocks, ruleLogs: logs } = schema;
    const outdated = outdatedXpIds(
      events,
      tx
        .select({ id: blocks.id, kind: blocks.kind, status: blocks.status, updatedAt: blocks.updatedAt })
        .from(blocks)
        .where(eq(blocks.userId, localUserId))
        .all(),
      tx
        .select({ ruleId: logs.ruleId, date: logs.date, kept: logs.kept, updatedAt: logs.updatedAt })
        .from(logs)
        .where(and(eq(logs.userId, localUserId), eq(logs.kept, false)))
        .all(),
    );
    const removed = new Set([...duplicateXpIds(events), ...outdated]);
    for (const xpId of removed) deleteById(tx, 'xp_events', xpId);
    return removed.size;
  });
}

export type PushResult = { upserted: number; deleted: number };

export async function push(db: RitamDb, remote: RemoteStore, remoteUserId: string): Promise<PushResult> {
  const plan = planPush(readQueue(db));
  const result: PushResult = { upserted: 0, deleted: 0 };

  for (const entry of plan.unknown) ackQueued(db, entry);

  for (const group of plan.deletes) {
    for (const part of chunk(group.entries, PUSH_CHUNK)) {
      await remote.remove(
        group.table,
        part.map((entry) => entry.rowId),
      );
      for (const entry of part) ackQueued(db, entry);
      result.deleted += part.length;
    }
  }

  for (const group of plan.upserts) {
    for (const part of chunk(group.entries, PUSH_CHUNK)) {
      const ids = part.map((entry) => entry.rowId);
      const rows = db
        .select()
        .from(TABLES[group.table])
        .where(inArray(idColumns(group.table).id, ids))
        .all() as Row[];
      const found = new Set(rows.map((row) => String(row.id)));
      // Redak je u međuvremenu nestao bez okidača (npr. zamijenjen pri pullu) → obriši i na poslužitelju.
      const missing = ids.filter((id) => !found.has(id));
      if (missing.length > 0) await remote.remove(group.table, missing);
      if (rows.length > 0) {
        await remote.upsert(
          group.table,
          rows.map((row) => toRemoteRow(row, { remoteUserId })),
        );
      }
      for (const entry of part) ackQueued(db, entry);
      result.upserted += rows.length;
      result.deleted += missing.length;
    }
  }
  return result;
}

export type SyncResult = PullResult & PushResult & { seeded: boolean; finishedAt: string };

/**
 * Lokalni podaci već su vezani uz drugi račun (nalaz P1 audita). Sync se ne pokreće: ništa se ne
 * stavlja u red, ne povlači ni ne šalje, da se podaci dvaju računa ne pomiješaju.
 */
export class AccountMismatchError extends Error {
  constructor(
    readonly boundRemoteUserId: string,
    readonly signedInRemoteUserId: string,
  ) {
    super('Local data belongs to a different account');
    this.name = 'AccountMismatchError';
  }
}

/** Račun uz koji su lokalni podaci vezani (prvi račun s kojim su sinkronizirani), ili `null`. */
export function boundRemoteUser(db: RitamDb): string | null {
  return getState(db, REMOTE_USER);
}

/**
 * Jedan prolaz: (prva prijava → svi lokalni retci u red, kursori ispočetka) → pull → push.
 * Lokalni podaci ostaju pod `localUserId`; na poslužitelju su pod računom `remoteUserId`.
 * Lokalni podaci se vežu uz prvi račun; prijava drugim računom baca `AccountMismatchError`
 * prije ikakve promjene (odjava vezu ne briše).
 */
export async function syncOnce(
  db: RitamDb,
  remote: RemoteStore,
  ids: { localUserId: string; remoteUserId: string },
  now: () => Date = () => new Date(),
  onChange?: (change: RemoteChange) => void,
): Promise<SyncResult> {
  let seeded = false;
  const bound = getState(db, REMOTE_USER);
  if (bound !== null && bound !== ids.remoteUserId) {
    throw new AccountMismatchError(bound, ids.remoteUserId);
  }
  if (bound === null) {
    db.transaction((tx) => {
      enqueueAll(tx, ids.localUserId);
      for (const table of SYNC_TABLES) deleteState(tx, cursorKey(table));
      deleteState(tx, TOMBSTONE_CURSOR);
      setState(tx, REMOTE_USER, ids.remoteUserId);
    });
    seeded = true;
  }
  const pulled = await pull(db, remote, ids.localUserId, onChange);
  pulled.removedLocally += reconcileXp(db, ids.localUserId);
  const pushed = await push(db, remote, ids.remoteUserId);
  const finishedAt = now().toISOString();
  setState(db, LAST_SYNC, finishedAt);
  return { ...pulled, ...pushed, seeded, finishedAt };
}

export function lastSyncAt(db: RitamDb): string | null {
  return getState(db, LAST_SYNC);
}
