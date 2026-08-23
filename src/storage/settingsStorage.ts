import AsyncStorage from "@react-native-async-storage/async-storage";

import type { AppSettings } from "@/types/settings";

const SETTINGS_STORAGE_KEY = "capitalia.settings.v1";

export const DEFAULT_SETTINGS: AppSettings = {
  currency: "XOF",
  theme: "system",
  numberPrecision: 0,
};

export async function getSettings(): Promise<AppSettings> {
  const serialized = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
  if (!serialized) {
    return DEFAULT_SETTINGS;
  }

  try {
    const parsed = JSON.parse(serialized) as Partial<AppSettings>;
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
}