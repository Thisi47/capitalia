import "../../global.css";

import { SettingsProvider } from "@/features/settings/SettingsContext";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

export default function RootLayout() {
  return (
    <SettingsProvider>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false }} />
    </SettingsProvider>
  );
}
