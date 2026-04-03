import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { CategoryKey } from '../constants/colors';

export interface CategorySettings {
  enabled: boolean;
  hour: number;
  minute: number;
  days: number[]; // 0=Sun … 6=Sat, empty = daily
}

export type SettingsMap = Record<CategoryKey, CategorySettings>;

const DEFAULTS: SettingsMap = {
  every:  { enabled: true,  hour: 8,  minute: 0,  days: [] },
  fire:   { enabled: true,  hour: 9,  minute: 0,  days: [] },
  ideas:  { enabled: false, hour: 20, minute: 0,  days: [1, 3, 5] },
  notes:  { enabled: true,  hour: 21, minute: 0,  days: [] },
};

interface SettingsContextValue {
  settings: SettingsMap;
  updateCategory: (cat: CategoryKey, patch: Partial<CategorySettings>) => Promise<void>;
  requestPermission: () => Promise<boolean>;
  permissionGranted: boolean;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);
const STORAGE_KEY = '@remindy_settings_v1';

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<SettingsMap>(DEFAULTS);
  const [permissionGranted, setPermissionGranted] = useState(false);

  useEffect(() => {
    (async () => {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) setSettings({ ...DEFAULTS, ...JSON.parse(raw) });
      const { status } = await Notifications.getPermissionsAsync();
      setPermissionGranted(status === 'granted');
    })();
  }, []);

  const persist = useCallback(async (next: SettingsMap) => {
    setSettings(next);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  const updateCategory = useCallback(async (cat: CategoryKey, patch: Partial<CategorySettings>) => {
    const next = { ...settings, [cat]: { ...settings[cat], ...patch } };
    await persist(next);
    // Reschedule notifications for this category
    scheduleForCategory(cat, next[cat]).catch(console.error);
  }, [settings, persist]);

  const requestPermission = useCallback(async () => {
    const { status } = await Notifications.requestPermissionsAsync();
    const granted = status === 'granted';
    setPermissionGranted(granted);
    return granted;
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, updateCategory, requestPermission, permissionGranted }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider');
  return ctx;
}

// ─── Notification scheduling helper ─────────────────────────────────────────

const NOTIF_TITLES: Record<CategoryKey, string> = {
  every: '🔔 Daily Reminder',
  fire:  '🔥 Fire Zone Alert',
  ideas: '💡 Capture an Idea',
  notes: '📝 Review Your Notes',
};

async function scheduleForCategory(cat: CategoryKey, s: CategorySettings) {
  // Cancel any existing notifications for this category
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  for (const n of scheduled) {
    if (n.content.data?.category === cat) {
      await Notifications.cancelScheduledNotificationAsync(n.identifier);
    }
  }
  if (!s.enabled) return;

  const trigger: Notifications.NotificationTriggerInput =
    s.days.length === 0
      ? { hour: s.hour, minute: s.minute, repeats: true, type: Notifications.SchedulableTriggerInputTypes.DAILY }
      : {
          weekday: s.days[0] + 1, // expo uses 1-7
          hour: s.hour,
          minute: s.minute,
          repeats: true,
          type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
        };

  await Notifications.scheduleNotificationAsync({
    content: {
      title: NOTIF_TITLES[cat],
      body: 'Tap to open RemindY',
      data: { category: cat },
      sound: true,
    },
    trigger,
  });
}
