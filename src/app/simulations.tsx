import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
    deleteSimulation,
    getSimulations,
    saveSimulation,
} from "@/storage/simulationStorage";
import type { Simulation } from "@/types/simulation";

const formatAmount = (amount: number): string =>
  `${amount.toLocaleString("fr-FR", { maximumFractionDigits: 0 })} FCFA`;

export default function SimulationsScreen() {
  const router = useRouter();
  const [simulations, setSimulations] = useState<Simulation[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadSimulations = useCallback(async () => {
    setIsLoading(true);
    setSimulations(await getSimulations());
    setIsLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadSimulations();
    }, [loadSimulations]),
  );

  const handleDelete = (simulation: Simulation) => {
    Alert.alert("Supprimer la simulation ?", simulation.name, [
      { text: "Annuler", style: "cancel" },
      {
        text: "Supprimer",
        style: "destructive",
        onPress: async () => {
          await deleteSimulation(simulation.id);
          await loadSimulations();
        },
      },
    ]);
  };

  const handleDuplicate = async (simulation: Simulation) => {
    const timestamp = new Date().toISOString();
    await saveSimulation({
      ...simulation,
      id: `${Date.now()}`,
      name: `${simulation.name} (copie)`,
      createdAt: timestamp,
      updatedAt: timestamp,
    });
    await loadSimulations();
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={["top"]}>
      <ScrollView contentContainerClassName="px-5 pb-10 pt-6">
        <Pressable onPress={() => router.back()} accessibilityRole="button">
          <Text className="font-semibold text-emerald-800">Retour</Text>
        </Pressable>
        <Text className="mt-8 text-sm font-semibold uppercase tracking-widest text-emerald-700">
          Bibliothèque
        </Text>
        <Text className="mt-2 text-3xl font-bold text-slate-950">
          Mes simulations
        </Text>
        <Text className="mt-2 text-base leading-6 text-slate-500">
          Retrouvez vos projections enregistrées sur cet appareil.
        </Text>

        {isLoading ? (
          <Text className="mt-10 text-center text-slate-500">
            Chargement...
          </Text>
        ) : simulations.length === 0 ? (
          <View className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white p-6">
            <Text className="text-center text-base font-semibold text-slate-900">
              Aucune simulation enregistrée
            </Text>
            <Pressable
              className="mt-5 items-center rounded-2xl bg-amber-400 px-5 py-4"
              onPress={() => router.push("/calculator")}
            >
              <Text className="font-bold text-slate-950">
                Créer une simulation
              </Text>
            </Pressable>
          </View>
        ) : (
          simulations.map((simulation) => (
            <View
              className="mt-4 rounded-2xl border border-slate-200 bg-white p-5"
              key={simulation.id}
            >
              <Text className="text-lg font-bold text-slate-950">
                {simulation.name}
              </Text>
              <Text className="mt-2 text-sm text-slate-500">
                Capital final :{" "}
                {formatAmount(simulation.result.summary.finalBalance)}
              </Text>
              <View className="mt-4 flex-row gap-2">
                <Pressable
                  className="flex-1 rounded-xl bg-emerald-900 px-3 py-3"
                  onPress={() => router.push(`/simulation/${simulation.id}`)}
                >
                  <Text className="text-center text-sm font-bold text-white">
                    Consulter
                  </Text>
                </Pressable>
                <Pressable
                  className="rounded-xl border border-slate-300 px-3 py-3"
                  onPress={() => void handleDuplicate(simulation)}
                  accessibilityLabel={`Dupliquer ${simulation.name}`}
                >
                  <Text className="text-sm font-semibold text-slate-700">
                    Dupliquer
                  </Text>
                </Pressable>
                <Pressable
                  className="rounded-xl border border-rose-200 px-3 py-3"
                  onPress={() => handleDelete(simulation)}
                  accessibilityLabel={`Supprimer ${simulation.name}`}
                >
                  <Text className="text-sm font-semibold text-rose-700">
                    Supprimer
                  </Text>
                </Pressable>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
