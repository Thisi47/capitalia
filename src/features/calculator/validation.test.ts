import { describe, expect, it } from "vitest";

import type { CalculationInput } from "@/types/finance";
import { validateCalculationInput } from "./validation";

const validInput: CalculationInput = {
  initialAmount: 100_000,
  annualInterestRate: 5,
  duration: 12,
  durationUnit: "month",
  compoundingFrequency: "monthly",
  interestType: "compound",
};

describe("validateCalculationInput", () => {
  it("accepts a valid calculation", () => {
    expect(validateCalculationInput(validInput)).toEqual([]);
  });

  it("reports invalid amounts, rates, durations and flows", () => {
    const errors = validateCalculationInput({
      ...validInput,
      initialAmount: -1,
      annualInterestRate: Number.NaN,
      duration: 1.5,
      recurringDeposit: { amount: 0, frequency: "monthly" },
      cashFlowEvents: [{ period: 13, amount: -10, type: "withdrawal" }],
    });

    expect(errors.map((error) => error.field)).toEqual([
      "initialAmount",
      "annualInterestRate",
      "duration",
      "recurringDeposit",
      "cashFlowEvents",
      "cashFlowEvents",
    ]);
  });
});
