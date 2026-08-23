import { useRouter } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useSettings } from "@/features/settings/SettingsContext";
import type {
    NumberPrecision,
    SupportedCurrency,
    ThemePreference,
} from "@/types/settings";

export default function SettingsScreen() {
  const router = useRouter();
  const { settings, updateSettings } = useSettings();

  const update = (change: Partial<typeof settings>) =>
    void updateSettings({ ...settings, ...change });

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={["top"]}>
      <ScrollView contentContainerClassName="px-5 pb-10 pt-6">
        <Pressable onPress={() => router.back()} accessibilityRole="button">
          <Text className="font-semibold text-emerald-800">Retour</Text>
        </Pressable>
        <Text className="mt-8 text-sm font-semibold uppercase tracking-widest text-emerald-700">
          Préférences
        </Text>
        <Text className="mt-2 text-3xl font-bold text-slate-950">
          Paramètres
        </Text>
        <Text className="mt-2 text-base leading-6 text-slate-500">
          Adaptez l’affichage de vos simulations.
        </Text>

        <SettingsGroup label="Devise">
          <Options
            options={[
              { value: "XOF", label: "FCFA" },
              { value: "EUR", label: "Euro" },
              { value: "USD", label: "Dollar" },
            ]}
            value={settings.currency}
            onChange={(value) =>
              update({ currency: value as SupportedCurrency })
            }
          />
        </SettingsGroup>
        <SettingsGroup label="Thème">
          <Options
            options={[
              { value: "system", label: "Système" },
              { value: "light", label: "Clair" },
              { value: "dark", label: "Sombre" },
            ]}
            value={settings.theme}
            onChange={(value) => update({ theme: value as ThemePreference })}
          />
        </SettingsGroup>
        <SettingsGroup label="Précision des montants">
          <Options
            options={[
              { value: 0, label: "Montants entiers" },
              { value: 2, label: "Deux décimales" },
            ]}
            value={settings.numberPrecision}
            onChange={(value) =>
              update({ numberPrecision: Number(value) as NumberPrecision })
            }
          />
        </SettingsGroup>
      </ScrollView>
    </SafeAreaView>
  );
}

function SettingsGroup({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <View className="mt-6 rounded-2xl border border-slate-200 bg-white p-4">
      <Text className="font-semibold text-slate-900">{label}</Text>
      <View className="mt-3">{children}</View>
    </View>
  );
}

function Options({
  options,
  value,
  onChange,
}: {
  options: readonly { value: string | number; label: string }[];
  value: string | number;
  onChange: (value: string | number) => void;
}) {
  return (
    <View className="flex-row flex-wrap gap-2">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            className={`rounded-full border px-4 py-2.5 ${selected ? "border-emerald-900 bg-emerald-900" : "border-slate-200 bg-white"}`}
            key={String(option.value)}
            onPress={() => onChange(option.value)}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
          >
            <Text
              className={
                selected ? "font-semibold text-white" : "text-slate-600"
              }
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
