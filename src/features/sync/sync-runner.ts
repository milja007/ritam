import { useSyncExternalStore } from 'react';

import { levelProgress, totalXp } from '@/core/gamification';
import { LOCAL_USER_ID } from '@/core/user/local-user';
import { getDb } from '@/db/open';
import { listXpEvents } from '@/db/repos';
import { AccountMismatchError, lastSyncAt, syncOnce } from '@/db/sync';
import { getSupabase } from '@/features/auth/supabase';
import { notifyBlocksChanged, syncNotificationsNow } from '@/features/notifications';
import { notifyProgressChanged } from '@/features/progress';
import { loadSettings } from '@/features/settings';
import { acknowledgeLevel } from '@/features/unlocks/level-up-store';

import { createSupabaseRemote } from './supabase-remote';

/**
 * Pokretanje synca (korak 19): jedan prolaz u isto vrijeme; poziv dok prolaz traje traži još
 * jedan nakon njega (promjena se ne gubi). Bez flaga ili prijave ne radi ništa.
 */
export type SyncStatus = {
  state: 'idle' | 'syncing' | 'error';
  lastSyncAt: string | null;
  error: string | null;
  /** Lokalni podaci pripadaju drugom računu (P1 audita) — sync je blokiran dok se ne prijavi taj račun. */
  accountMismatch: boolean;
};

let status: SyncStatus = { state: 'idle', lastSyncAt: null, error: null, accountMismatch: false };
let loadedLastSync = false;
const listeners = new Set<() => void>();
let running: Promise<void> | null = null;
let again = false;

function publish(next: Partial<SyncStatus>) {
  status = { ...status, ...next };
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function ensureLastSyncLoaded() {
  if (loadedLastSync) return;
  loadedLastSync = true;
  try {
    status = { ...status, lastSyncAt: lastSyncAt(getDb()) };
  } catch {
    // Baza još nije spremna — zadnje vrijeme stiže s prvim prolazom.
  }
}

async function runOnce(): Promise<void> {
  const supabase = getSupabase();
  if (!supabase) return;
  const { data } = await supabase.auth.getSession();
  const userId = data.session?.user.id;
  if (!userId) return;

  publish({ state: 'syncing', error: null });
  // Prolaz može puknuti nakon što je dio podataka već zapisan — ekrani ih svejedno trebaju pokazati.
  let changed = false;
  let historyArrived = false;
  try {
    const result = await syncOnce(
      getDb(),
      createSupabaseRemote(supabase),
      { localUserId: LOCAL_USER_ID, remoteUserId: userId },
      undefined,
      (change) => {
        changed = true;
        if (change.table === 'xp_events' && change.firstPull) historyArrived = true;
        // Postavke stižu prve, a povijest računa može trajati: Profil ih pokaže odmah, ne tek na kraju.
        if (change.table === 'settings') void reloadSettings();
      },
    );
    if (result.removedLocally > 0) changed = true;
    publish({ state: 'idle', lastSyncAt: result.finishedAt, error: null, accountMismatch: false });
  } catch (error) {
    if (error instanceof AccountMismatchError) {
      // Očekivano stanje, ne kvar: ništa nije poslano ni povučeno. Bez loga svakih 10 s.
      publish({ state: 'error', error: error.message, accountMismatch: true });
      return;
    }
    console.error('Sync failed', error);
    publish({ state: 'error', error: error instanceof Error ? error.message : String(error), accountMismatch: false });
  } finally {
    if (changed) await showRemoteChanges(historyArrived);
  }
}

async function reloadSettings(): Promise<void> {
  await loadSettings().catch((error: unknown) => console.error('Reloading settings after sync failed', error));
}

/** Podaci s drugog uređaja: osvježi ekrane, postavke (jezik, tema) i obavijesti. */
async function showRemoteChanges(historyArrived: boolean): Promise<void> {
  // Razina s računa nije osvojena sada: novi uređaj je samo zabilježi, bez slavlja.
  if (historyArrived) {
    await listXpEvents(getDb(), LOCAL_USER_ID)
      .then((events) => acknowledgeLevel(levelProgress(totalXp(events)).level))
      .catch((error: unknown) => console.error('Recording the synced level failed', error));
  }
  await reloadSettings();
  notifyBlocksChanged();
  notifyProgressChanged();
  void syncNotificationsNow();
}

/** Pokreni sync sada (pri pokretanju, povratku u prvi plan, prijavi, ili na dodir). */
export function runSync(): Promise<void> {
  if (running) {
    again = true;
    return running;
  }
  running = (async () => {
    do {
      again = false;
      await runOnce();
    } while (again);
  })().finally(() => {
    running = null;
  });
  return running;
}

export function useSyncStatus(): SyncStatus {
  ensureLastSyncLoaded();
  return useSyncExternalStore(subscribe, () => status, () => status);
}
