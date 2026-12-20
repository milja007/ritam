import { describe, expect, it, jest } from '@jest/globals';

import { createDefaultDraft, toSettingsInput } from '@/core/onboarding';
import { LOCAL_USER_ID } from '@/core/user/local-user';
import type { RitamDb } from '@/db/db';
import { getSettings, saveSettings } from '@/db/repos';
import { createTestDb } from '@/db/testing/test-db';

import { loadSettings, updateSettings } from './settings-store';

const mockDb: { current: RitamDb | null } = { current: null };
jest.mock('expo-crypto', () => ({ randomUUID: () => 'settings-1' }));
jest.mock('@/db/open', () => ({ getDb: () => mockDb.current }));
jest.mock('@/features/notifications', () => ({ syncNotificationsNow: () => undefined }));
jest.mock('@/i18n', () => ({ setLanguagePreference: () => undefined }));
jest.mock('@/ui/theme', () => ({
  getColorTheme: () => null,
  setColorTheme: () => undefined,
  setPhaseAnchor: () => undefined,
}));

describe('updateSettings', () => {
  it('mijenja samo svoje polje i kad je sync u međuvremenu zapisao druge postavke', async () => {
    const { db } = await createTestDb();
    mockDb.current = db;
    await expect(updateSettings({ sleepHours: 7 })).rejects.toThrow('Settings do not exist yet');

    const fresh = { ...toSettingsInput(createDefaultDraft('hr')), colorTheme: 'ember' };
    await saveSettings(db, LOCAL_USER_ID, fresh);
    await loadSettings();

    // Pull upisuje postavke računa dok Profil još drži stare u memoriji.
    const account = { ...fresh, trackCalories: true, calorieGoal: 2200, wakeTime: '06:15' };
    await saveSettings(db, LOCAL_USER_ID, account);
    const saved = await updateSettings({ sleepHours: 7 });

    expect(saved).toMatchObject({ ...account, sleepHours: 7 });
    expect(await getSettings(db, LOCAL_USER_ID)).toMatchObject({ ...account, sleepHours: 7 });
  });
});
