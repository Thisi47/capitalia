import { createContext, useContext, useEffect, useState } from "react";

import {
    DEFAULT_SETTINGS,
    getSettings,
    saveSettings,
} from "@/storage/settingsStorage";
import type { AppSettings } from "@/types/settings";

type SettingsContextValue = {
  settings: AppSettings;
  updateSettings: (nextSettings: AppSettings) => Promise<void>;
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    void getSettings().then(setSettings);
  }, []);

  const updateSettings = async (nextSettings: AppSettings) => {
    setSettings(nextSettings);
    await saveSettings(nextSettings);
  };

  return (
    <SettingsContext.Provider value={{ settings, updateSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings(): SettingsContextValue {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error("useSettings doit être utilisé dans SettingsProvider.");
  }
  return context;
}
