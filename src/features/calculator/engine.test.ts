import { describe, expect, it } from "vitest";

import type { CalculationInput } from "@/types/finance";
import { calculate } from "./engine";

const baseInput: CalculationInput = {
  initialAmount: 100_000,
  annualInterestRate: 5,
  duration: 12,
  durationUnit: "month",
  compoundingFrequency: "monthly",
  interestType: "compound",
};

describe("calculate", () => {
  it("returns the initial amount for a zero duration", () => {
    const result = calculate({ ...baseInput, duration: 0 });

    expect(result.points).toHaveLength(1);
    expect(result.summary.finalBalance).toBe(100_000);
    expect(result.summary.generatedInterest).toBe(0);
  });

  it("does not generate interest with a zero rate", () => {
    const result = calculate({ ...baseInput, annualInterestRate: 0 });

    expect(result.summary.finalBalance).toBe(100_000);
    expect(result.summary.returnPercentage).toBe(0);
  });

  it("calculates simple interest without compounding it", () => {
    const result = calculate({ ...baseInput, interestType: "simple" });

    expect(result.summary.finalBalance).toBe(105_000);
    expect(result.summary.generatedInterest).toBe(5_000);
  });

  it("calculates monthly compound interest", () => {
    const result = calculate(baseInput);

    expect(result.summary.finalBalance).toBeCloseTo(105_116.19, 2);
    expect(result.points).toHaveLength(13);
  });

  it.each([
    ["daily", 105_126.75],
    ["quarterly", 105_094.53],
    ["yearly", 105_000],
  ] as const)("supports %s compounding", (frequency, expectedBalance) => {
    const result = calculate({
      ...baseInput,
      compoundingFrequency: frequency,
      durationUnit: "year",
      duration: 1,
    });

    expect(result.summary.finalBalance).toBeCloseTo(expectedBalance, 2);
  });

  it("includes recurring deposits in the result", () => {
    const result = calculate({
      ...baseInput,
      recurringDeposit: { amount: 1_000, frequency: "monthly" },
    });

    expect(result.summary.totalDeposits).toBe(12_000);
    expect(result.summary.totalInvested).toBe(112_000);
    expect(result.summary.finalBalance).toBeGreaterThan(112_000);
  });

  it("includes punctual withdrawals and deposits", () => {
    const result = calculate({
      ...baseInput,
      cashFlowEvents: [
        { period: 3, amount: 10_000, type: "deposit" },
        { period: 6, amount: 5_000, type: "withdrawal" },
      ],
    });

    expect(result.points[3].deposits).toBe(10_000);
    expect(result.points[6].withdrawals).toBe(5_000);
    expect(result.summary.totalDeposits).toBe(10_000);
    expect(result.summary.totalWithdrawals).toBe(5_000);
  });

  it("rejects a withdrawal that makes the balance negative", () => {
    expect(() =>
      calculate({
        ...baseInput,
        cashFlowEvents: [{ period: 1, amount: 200_000, type: "withdrawal" }],
      }),
    ).toThrow(RangeError);
  });
});
