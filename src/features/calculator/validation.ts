import type { CalculationInput, ValidationError } from "@/types/finance";

export function validateCalculationInput(
  input: CalculationInput,
): ValidationError[] {
  const errors: ValidationError[] = [];

  if (!Number.isFinite(input.initialAmount) || input.initialAmount < 0) {
    errors.push({
      field: "initialAmount",
      message: "Le montant initial doit être positif ou nul.",
    });
  }
  if (
    !Number.isFinite(input.annualInterestRate) ||
    input.annualInterestRate < 0
  ) {
    errors.push({
      field: "annualInterestRate",
      message: "Le taux annuel doit être positif ou nul.",
    });
  }
  if (!Number.isInteger(input.duration) || input.duration < 0) {
    errors.push({
      field: "duration",
      message: "La durée doit être un nombre entier positif ou nul.",
    });
  }

  for (const field of ["recurringDeposit", "recurringWithdrawal"] as const) {
    const cashFlow = input[field];
    if (
      cashFlow &&
      (!Number.isFinite(cashFlow.amount) || cashFlow.amount <= 0)
    ) {
      errors.push({
        field,
        message: "Le montant récurrent doit être supérieur à zéro.",
      });
    }
  }

  for (const event of input.cashFlowEvents ?? []) {
    if (
      !Number.isInteger(event.period) ||
      event.period <= 0 ||
      event.period > input.duration
    ) {
      errors.push({
        field: "cashFlowEvents",
        message: "Chaque opération doit appartenir à une période valide.",
      });
    }
    if (!Number.isFinite(event.amount) || event.amount <= 0) {
      errors.push({
        field: "cashFlowEvents",
        message: "Le montant de chaque opération doit être supérieur à zéro.",
      });
    }
  }

  return errors;
}
