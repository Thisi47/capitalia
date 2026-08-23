import "../../global.css";

import { Stack } from "expo-router";
import { SettingsProvider } from "@/features/settings/SettingsContext";

export default function RootLayout() {
  return <SettingsProvider><Stack /></SettingsProvider>;
}
