import { useSyncExternalStore } from 'react';
import type { WaterRanges } from '../constants/water';
import { DEFAULT_WATER_RANGES } from '../constants/water';

/**
 * Preferensi ringan disimpan di LocalStorage (bukan data utama).
 */
export type ThemePref = 'system' | 'light' | 'dark';
export type VolumeUnit = 'liter' | 'm3';
export type FeedUnit = 'kg' | 'g';

export interface AppSettings {
  theme: ThemePref;
  onboardingDone: boolean;
  currency: 'IDR';
  volumeUnit: VolumeUnit;
  feedUnit: FeedUnit;
  notificationsEnabled: boolean;
  defaultReminderTime: string;
  showDailyTip: boolean;
  lastBackupAt: number | null;
  waterRanges: WaterRanges;
}

const KEY = 'ternaklele.settings.v1';

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  onboardingDone: false,
  currency: 'IDR',
  volumeUnit: 'liter',
  feedUnit: 'kg',
  notificationsEnabled: true,
  defaultReminderTime: '07:00',
  showDailyTip: true,
  lastBackupAt: null,
  waterRanges: DEFAULT_WATER_RANGES,
};

function safeStorage(): Storage | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

function read(): AppSettings {
  const s = safeStorage();
  if (!s) return { ...DEFAULT_SETTINGS };
  try {
    const raw = s.getItem(KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      currency: 'IDR',
      waterRanges: { ...DEFAULT_WATER_RANGES, ...(parsed.waterRanges ?? {}) },
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

let current: AppSettings = read();
const listeners = new Set<() => void>();

export function getSettings(): AppSettings {
  return current;
}

export function updateSettings(patch: Partial<AppSettings>): AppSettings {
  current = { ...current, ...patch };
  try {
    safeStorage()?.setItem(KEY, JSON.stringify(current));
  } catch {
    /* penyimpanan penuh: tetap di memori */
  }
  listeners.forEach((l) => l());
  return current;
}

export function resetSettings() {
  current = { ...DEFAULT_SETTINGS, onboardingDone: true };
  try {
    safeStorage()?.setItem(KEY, JSON.stringify(current));
  } catch {
    /* abaikan */
  }
  listeners.forEach((l) => l());
}

export function subscribeSettings(l: () => void): () => void {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useSettings(): AppSettings {
  return useSyncExternalStore(subscribeSettings, getSettings, getSettings);
}
