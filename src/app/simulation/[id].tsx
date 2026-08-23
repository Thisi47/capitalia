import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Text, View } from "react-native";

import { CalculationResults } from "@/features/calculator/CalculationResults";
import { getSimulations, updateSimulation } from "@/storage/simulationStorage";
import type { Simulation } from "@/types/simulation";

export default function SimulationDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [simulation, setSimulation] = useState<Simulation | null>(null);

  const loadSimulation = useCallback(async () => {
    const simulations = await getSimulations();
    setSimulation(simulations.find((item) => item.id === id) ?? null);
  }, [id]);

  useEffect(() => {
    // The state update happens after the storage promise resolves.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadSimulation();
  }, [loadSimulation]);

  if (!simulation) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50 px-6">
        <Text className="text-center text-base text-slate-600">
          Simulation introuvable.
        </Text>
      </View>
    );
  }

  return (
    <CalculationResults
      result={simulation.result}
      onBack={() => router.back()}
      onEdit={() => router.replace(`/calculator?simulationId=${simulation.id}`)}
      onSave={async () => {
        const updatedAt = new Date().toISOString();
        await updateSimulation({ ...simulation, updatedAt });
      }}
    />
  );
}
