import * as Notifications from 'expo-notifications';
import { useEffect } from 'react';
import { AppState } from 'react-native';

import {
  blockActionEffect,
  blockReminderBudget,
  DEFAULT_SCHEDULE_DAYS,
  morningSummary,
  parseNotificationResponse,
  reminderBlocks,
  upcomingTriggers,
  type BlockAction,
} from '@/core/notifications';
import { eveningCheckinDate } from '@/core/checkin';
import { weekDiagnosisNoticeWeek } from '@/core/diagnosis';
import { isEveningCheckinComplete } from '@/core/gamification';
import { weekStart } from '@/core/progress';
import { addDays, localDateOf } from '@/core/time/local-date';
import { LOCAL_USER_ID } from '@/core/user/local-user';
import { getDb } from '@/db/open';
import { eveningReminderNeeds, isUnresolved, needsTodayPlan } from '@/core/schedule';
import { getBlock, getReport, getSettings, listBlocksBetween, listEveningCheckins, setBlockStatus } from '@/db/repos';
import i18n, { languageFor } from '@/i18n';

import {
  blockTexts,
  dailyTexts,
  dismissNotification,
  ensurePermission,
  expoScheduler,
  installForegroundHandler,
  notificationsSupported,
  registerChannelsAndCategories,
} from './expo-notifications';
import { registerBackgroundActions } from './background-task';
import { eveningReminderText } from './evening-text';
import { morningText } from './morning-text';
import {
  notifyBlocksChanged,
  requestEveningCheckin,
  requestMorningBrief,
  requestOpenBlock,
  setPermissionDecision,
} from './open-requests';
import {
  cancelBlockReminders,
  cancelDailyNotifications,
  scheduleSnooze,
  syncBlockReminders,
  syncDailyNotifications,
} from './sync';

installForegroundHandler();

let running: Promise<void> | null = null;
let again = false;

async function syncOnce(): Promise<void> {
  const db = getDb();
  const settings = await getSettings(db, LOCAL_USER_ID);
  if (settings === null) return;
  const t = i18n.getFixedT(languageFor(settings.language));
  await registerChannelsAndCategories(t);
  const permission = await ensurePermission();
  setPermissionDecision(permission);
  if (permission !== 'allowed') {
    await cancelDailyNotifications(expoScheduler);
    await cancelBlockReminders(expoScheduler);
    return;
  }
  const now = new Date();
  const today = localDateOf(now);
  const last = addDays(today, DEFAULT_SCHEDULE_DAYS - 1) ?? today;
  // Dan upita: prije 04:00 još jučer — i njegovi blokovi trebaju podsjetniku (i odgodama) iza ponoći.
  const eveningDay = eveningCheckinDate(now);
  const dayAfter = addDays(eveningDay, 1) ?? today;
  const horizon = await listBlocksBetween(db, LOCAL_USER_ID, eveningDay, last);
  const eveningReport = await getReport(db, LOCAL_USER_ID, 'day', eveningDay);

  // Jutarnja obavijest nosi pregled plana tog dana (mijenja se s blokovima), a ponedjeljkom i
  // tjednu dijagnozu dok nije viđena (odluka 82).
  const texts = dailyTexts(t);
  const weekReadyOn = await weekDiagnosisMornings(today, last);
  // Večernja (17d): za tekući dan upita samo ako nešto fali, ležeran tekst prema tome; ostali dani opći tekst.
  const eveningText = (date: string) => {
    if (date !== eveningDay) return null;
    const dayBlocks = horizon.filter((block) => block.date === eveningDay);
    const needs = eveningReminderNeeds({
      blocks: dayBlocks,
      tomorrowHasPlan: !needsTodayPlan(horizon.filter((block) => block.date === dayAfter)),
      diagnosisSeen: eveningReport?.seenAt != null,
    });
    return eveningReminderText(t, needs, dayBlocks.filter(isUnresolved).length);
  };
  await syncDailyNotifications(
    expoScheduler,
    settings,
    now,
    texts,
    (date) => morningText(t, morningSummary(horizon, date), weekReadyOn.has(date)),
    eveningText,
  );

  // Podsjetnici blokova u istom horizontu kao dnevne obavijesti, u ostatku limita iOS-a.
  // Isključeni podsjetnici (Profil) → prazan popis, pa se zakazani podsjetnici i odgode otkažu.
  const blocks = reminderBlocks(settings, horizon);
  const dailyCount = upcomingTriggers(settings, now)?.length ?? 0;
  await syncBlockReminders(expoScheduler, blocks, now, blockReminderBudget(dailyCount), blockTexts(t));
}

/**
 * Ponedjeljci u horizontu `[from, to]` čija jutarnja obavijest javlja da je tjedna dijagnoza
 * prošlog tjedna spremna i nije viđena. Greška čitanja → prazan skup (obična jutarnja obavijest).
 */
async function weekDiagnosisMornings(from: string, to: string): Promise<Set<string>> {
  const mondays: string[] = [];
  for (let date: string | null = weekStart(from); date !== null && date <= to; date = addDays(date, 7)) {
    if (date >= from) mondays.push(date);
  }
  if (mondays.length === 0) return new Set();
  try {
    const db = getDb();
    const completed = (await listEveningCheckins(db, LOCAL_USER_ID))
      .filter(isEveningCheckinComplete)
      .map((checkin) => checkin.date);
    const seen = new Set<string>();
    for (const monday of mondays) {
      const start = addDays(monday, -7);
      if (start === null) continue;
      const report = await getReport(db, LOCAL_USER_ID, 'week', start);
      if (report?.seenAt != null) seen.add(start);
    }
    return new Set(mondays.filter((monday) => weekDiagnosisNoticeWeek(monday, completed, seen) !== null));
  } catch (error: unknown) {
    console.error('Loading week diagnosis state for notifications failed', error);
    return new Set();
  }
}

/**
 * Učita postavke i blokove, osigura dopuštenje i uskladi zakazane dnevne obavijesti i podsjetnike
 * blokova. Poziv tijekom rada zakaže još jedan prolaz (da se promjena blokova ne izgubi).
 * Pozovi nakon promjene postavki ili blokova.
 */
export function syncNotificationsNow(): Promise<void> {
  if (!notificationsSupported) return Promise.resolve();
  if (running !== null) {
    again = true;
    return running;
  }
  running = (async () => {
    try {
      do {
        again = false;
        await syncOnce();
      } while (again);
    } catch (error: unknown) {
      console.error('Scheduling notifications failed', error);
    } finally {
      running = null;
    }
  })();
  return running;
}

/** Gotovo / Odgodi / Iskrslo na podsjetniku bloka. */
async function handleBlockAction(action: BlockAction, blockId: string, notificationId: string): Promise<void> {
  const db = getDb();
  const block = await getBlock(db, LOCAL_USER_ID, blockId);
  const now = new Date();
  const effect = blockActionEffect(block, action, now);
  await dismissNotification(notificationId);
  if (block === null) return;
  switch (effect.type) {
    case 'markDone':
      // Isti put kao kvačica na timelineu: status + XP zadatka u jednoj transakciji, bez dupliciranja.
      setBlockStatus(db, LOCAL_USER_ID, blockId, 'done');
      notifyBlocksChanged();
      await syncNotificationsNow();
      return;
    case 'snooze': {
      const settings = await getSettings(db, LOCAL_USER_ID);
      const t = i18n.getFixedT(settings ? languageFor(settings.language) : i18n.language);
      await scheduleSnooze(expoScheduler, block, effect.fireAt, blockTexts(t));
      return;
    }
    case 'openBlock':
      requestOpenBlock(blockId);
      return;
    case 'none':
      return;
  }
}

/**
 * Što napraviti kad korisnik dotakne obavijest ili gumb na njoj. Jutarnja otvara jutarnji brief,
 * večernja večernji upit (tab Danas preuzima zahtjev); dodir podsjetnika samo otvara app na Danas;
 * akcije bloka vidi `handleBlockAction`. Gotovo i Odgodi ne otvaraju app (odluka P27): na iOS-u
 * odgovor stiže ovdje dok app radi u pozadini, na Androidu kroz pozadinski zadatak
 * (`background-task.ts`). Ponovljena obrada iste akcije ne mijenja ništa (`blockActionEffect`).
 */
export function handleResponse(response: Notifications.NotificationResponse): Promise<void> {
  const intent = parseNotificationResponse(
    response.actionIdentifier,
    response.notification.request.content.data,
    Notifications.DEFAULT_ACTION_IDENTIFIER,
  );
  if (intent === null) return Promise.resolve();
  if (__DEV__) console.info('Notification intent', intent);
  if (intent.type === 'open' && intent.kind === 'morning') requestMorningBrief();
  if (intent.type === 'open' && intent.kind === 'evening') requestEveningCheckin();
  if (intent.type === 'blockAction') {
    return handleBlockAction(intent.action, intent.blockId, response.notification.request.identifier).catch(
      (error: unknown) => console.error('Block notification action failed', error),
    );
  }
  return Promise.resolve();
}

/**
 * Nevidljiva komponenta nakon onboardinga: zakazuje obavijesti pri otvaranju appa i pri svakom
 * povratku u prvi plan te sluša odgovore na obavijesti.
 */
export function NotificationsSync() {
  useEffect(() => {
    if (!notificationsSupported) return;
    void syncNotificationsNow();

    const appState = AppState.addEventListener('change', (state) => {
      if (state === 'active') void syncNotificationsNow();
    });

    // Hladni start iz obavijesti: odgovor je stigao prije nego što je slušatelj postojao.
    void Notifications.getLastNotificationResponseAsync().then((response) => {
      if (response === null) return;
      void handleResponse(response);
      void Notifications.clearLastNotificationResponseAsync();
    });
    const responses = Notifications.addNotificationResponseReceivedListener((response) => {
      void handleResponse(response);
    });
    void registerBackgroundActions();

    return () => {
      appState.remove();
      responses.remove();
    };
  }, []);

  return null;
}
