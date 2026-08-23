import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Text, View } from "react-native";

import { CalculationResults } from "@/features/calculator/CalculationResults";
import { CalculatorForm } from "@/features/calculator/CalculatorForm";
import {
    getSimulations,
    saveSimulation,
    updateSimulation,
} from "@/storage/simulationStorage";
import type { CalculationResult } from "@/types/finance";
import type { Simulation } from "@/types/simulation";

export default function CalculatorScreen() {
  const { simulationId } = useLocalSearchParams<{ simulationId?: string }>();
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [editingSimulation, setEditingSimulation] = useState<Simulation | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(Boolean(simulationId));

  useEffect(() => {
    if (!simulationId) {
      return;
    }

    void getSimulations().then((simulations) => {
      setEditingSimulation(
        simulations.find((item) => item.id === simulationId) ?? null,
      );
      setIsLoading(false);
    });
  }, [simulationId]);

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50">
        <Text className="text-slate-500">Chargement...</Text>
      </View>
    );
  }

  if (result) {
    return (
      <CalculationResults
        result={result}
        onBack={() => setResult(null)}
        onSave={async () => {
          const timestamp = new Date().toISOString();
          const simulation: Simulation = {
            id: editingSimulation?.id ?? `${Date.now()}`,
            name:
              editingSimulation?.name ??
              `Simulation du ${new Date().toLocaleDateString("fr-FR")}`,
            createdAt: editingSimulation?.createdAt ?? timestamp,
            updatedAt: timestamp,
            input: result.input,
            result,
          };
          if (editingSimulation) {
            await updateSimulation(simulation);
          } else {
            await saveSimulation(simulation);
          }
        }}
      />
    );
  }

  return (
    <CalculatorForm
      onCalculated={setResult}
      initialInput={editingSimulation?.input}
    />
  );
}
