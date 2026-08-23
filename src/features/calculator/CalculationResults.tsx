import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useSettings } from "@/features/settings/SettingsContext";
import type { CalculationResult } from "@/types/finance";
import { CalculationChart } from "./CalculationChart";

type CalculationResultsProps = {
  result: CalculationResult;
  onBack: () => void;
  onSave: () => Promise<void>;
  onEdit?: () => void;
};

const currencyLabels = { XOF: "FCFA", EUR: "EUR", USD: "USD" } as const;

export function CalculationResults({
  result,
  onBack,
  onSave,
  onEdit,
}: CalculationResultsProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const { settings } = useSettings();
  const { summary } = result;
  const positiveReturn = summary.returnAmount >= 0;
  const formatAmount = (amount: number): string =>
    `${amount.toLocaleString("fr-FR", { maximumFractionDigits: settings.numberPrecision })} ${currencyLabels[settings.currency]}`;

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSave();
      setIsSaved(true);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={["top"]}>
      <ScrollView
        className="flex-1"
        contentContainerClassName="px-5 pb-10 pt-6"
      >
        <Pressable
          onPress={onEdit ?? onBack}
          accessibilityRole="button"
          accessibilityLabel="Modifier la simulation"
        >
          <Text className="font-semibold text-emerald-800">
            Retour au calculateur
          </Text>
        </Pressable>

        <Text className="mt-8 text-sm font-semibold uppercase tracking-widest text-emerald-700">
          Résultats
        </Text>
        <Text className="mt-2 text-3xl font-bold text-slate-950">
          Votre projection
        </Text>
        <Text className="mt-2 text-base leading-6 text-slate-500">
          Une estimation claire de l’évolution de votre capital sur{" "}
          {result.input.duration} mois.
        </Text>

        <View className="mt-8 rounded-3xl bg-emerald-950 p-6">
          <Text className="text-sm font-medium text-emerald-200">
            Capital final
          </Text>
          <Text className="mt-2 text-4xl font-bold text-white">
            {formatAmount(summary.finalBalance)}
          </Text>
          <View className="mt-5 flex-row items-center justify-between border-t border-emerald-800 pt-4">
            <Text className="text-sm text-emerald-200">Rendement total</Text>
            <Text
              className={
                positiveReturn
                  ? "font-bold text-amber-300"
                  : "font-bold text-rose-300"
              }
            >
              {positiveReturn ? "+" : ""}
              {formatAmount(summary.returnAmount)}
            </Text>
          </View>
        </View>

        <View className="mt-5 flex-row gap-3">
          <Metric
            label="Capital initial"
            value={formatAmount(summary.initialAmount)}
          />
          <Metric
            label="Intérêts générés"
            value={formatAmount(summary.generatedInterest)}
          />
        </View>
        <View className="mt-3 flex-row gap-3">
          <Metric
            label="Total investi"
            value={formatAmount(summary.totalInvested)}
          />
          <Metric
            label="Rendement"
            value={`${summary.returnPercentage.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} %`}
          />
        </View>

        <View className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
          <Text className="text-lg font-bold text-slate-950">Mouvements</Text>
          <Row label="Versements" value={formatAmount(summary.totalDeposits)} />
          <Row
            label="Retraits"
            value={formatAmount(summary.totalWithdrawals)}
          />
          <Row
            label="Périodes calculées"
            value={String(result.points.length - 1)}
          />
        </View>

        <View className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
          <Text className="text-lg font-bold text-slate-950">
            Détail par période
          </Text>
          <ScrollView
            horizontal
            className="mt-4"
            showsHorizontalScrollIndicator={false}
          >
            <View className="min-w-[620px]">
              <View className="flex-row border-b border-slate-200 pb-3">
                <TableHeader label="Période" width="w-16" />
                <TableHeader label="Capital" width="w-36" />
                <TableHeader label="Intérêt" width="w-36" />
                <TableHeader label="Cumulé" width="w-36" />
              </View>
              {result.points.map((point) => (
                <View
                  className="flex-row border-b border-slate-100 py-3"
                  key={point.period}
                >
                  <TableCell value={String(point.period)} width="w-16" />
                  <TableCell value={formatAmount(point.balance)} width="w-36" />
                  <TableCell
                    value={formatAmount(point.interest)}
                    width="w-36"
                  />
                  <TableCell
                    value={formatAmount(point.cumulativeInterest)}
                    width="w-36"
                  />
                </View>
              ))}
            </View>
          </ScrollView>
        </View>

        <CalculationChart
          title="Évolution du capital"
          points={result.points}
          series={[{ key: "balance", label: "Capital", color: "#047857" }]}
        />
        <CalculationChart
          title="Capital et intérêts"
          points={result.points}
          series={[
            { key: "principal", label: "Capital", color: "#047857" },
            {
              key: "cumulativeInterest",
              label: "Intérêts cumulés",
              color: "#d97706",
            },
          ]}
        />
        <CalculationChart
          title="Intérêts cumulés"
          points={result.points}
          series={[
            { key: "cumulativeInterest", label: "Intérêts", color: "#d97706" },
          ]}
        />

        <Pressable
          className="mt-6 items-center rounded-2xl bg-emerald-900 px-5 py-4 active:bg-emerald-950"
          onPress={handleSave}
          disabled={isSaving || isSaved}
          accessibilityRole="button"
          accessibilityLabel="Enregistrer la simulation"
        >
          <Text className="font-bold text-white">
            {isSaving
              ? "Enregistrement..."
              : isSaved
                ? "Simulation enregistrée"
                : "Enregistrer"}
          </Text>
        </Pressable>

        <Pressable
          className="mt-6 items-center rounded-2xl border border-emerald-900 px-5 py-4 active:bg-emerald-50"
          onPress={onBack}
          accessibilityRole="button"
        >
          <Text className="font-bold text-emerald-900">
            Modifier les paramètres
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <View className="min-h-24 flex-1 rounded-2xl border border-slate-200 bg-white p-4">
      <Text className="text-xs leading-4 text-slate-500">{label}</Text>
      <Text className="mt-2 text-sm font-bold leading-5 text-slate-950">
        {value}
      </Text>
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View className="mt-4 flex-row items-center justify-between">
      <Text className="text-slate-500">{label}</Text>
      <Text className="font-semibold text-slate-900">{value}</Text>
    </View>
  );
}

function TableHeader({ label, width }: { label: string; width: string }) {
  return (
    <Text className={`${width} text-xs font-bold uppercase text-slate-500`}>
      {label}
    </Text>
  );
}

function TableCell({ value, width }: { value: string; width: string }) {
  return <Text className={`${width} text-sm text-slate-900`}>{value}</Text>;
}
