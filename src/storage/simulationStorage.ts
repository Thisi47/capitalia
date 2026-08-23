import AsyncStorage from "@react-native-async-storage/async-storage";

import type { Simulation } from "@/types/simulation";

const SIMULATIONS_STORAGE_KEY = "capitalia.simulations.v1";

const isSimulation = (value: unknown): value is Simulation => {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Partial<Simulation>;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.name === "string" &&
    typeof candidate.createdAt === "string" &&
    typeof candidate.updatedAt === "string" &&
    Boolean(candidate.input) &&
    Boolean(candidate.result)
  );
};

export async function getSimulations(): Promise<Simulation[]> {
  const serialized = await AsyncStorage.getItem(SIMULATIONS_STORAGE_KEY);
  if (!serialized) {
    return [];
  }

  try {
    const parsed: unknown = JSON.parse(serialized);
    return Array.isArray(parsed) ? parsed.filter(isSimulation) : [];
  } catch {
    return [];
  }
}

export async function saveSimulation(simulation: Simulation): Promise<void> {
  const simulations = await getSimulations();
  const nextSimulations = [
    simulation,
    ...simulations.filter((item) => item.id !== simulation.id),
  ];
  await AsyncStorage.setItem(
    SIMULATIONS_STORAGE_KEY,
    JSON.stringify(nextSimulations),
  );
}

export async function updateSimulation(simulation: Simulation): Promise<void> {
  const simulations = await getSimulations();
  const exists = simulations.some((item) => item.id === simulation.id);
  if (!exists) {
    throw new Error("La simulation à modifier est introuvable.");
  }

  await AsyncStorage.setItem(
    SIMULATIONS_STORAGE_KEY,
    JSON.stringify(
      simulations.map((item) =>
        item.id === simulation.id ? simulation : item,
      ),
    ),
  );
}

export async function deleteSimulation(id: string): Promise<void> {
  const simulations = await getSimulations();
  await AsyncStorage.setItem(
    SIMULATIONS_STORAGE_KEY,
    JSON.stringify(simulations.filter((item) => item.id !== id)),
  );
}
