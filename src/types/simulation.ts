import type { CalculationInput, CalculationResult } from "./finance";

export type Simulation = {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  input: CalculationInput;
  result: CalculationResult;
};
