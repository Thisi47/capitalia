import type {
    CashFlowFrequency,
    CompoundingFrequency,
    DurationUnit,
    InterestType,
} from "@/types/finance";

export const DEFAULT_CALCULATION_VALUES: {
  durationUnit: DurationUnit;
  compoundingFrequency: CompoundingFrequency;
  interestType: InterestType;
  initialAmount: number;
  annualInterestRate: number;
  duration: number;
} = {
  initialAmount: 100_000,
  annualInterestRate: 5,
  duration: 12,
  durationUnit: "month",
  compoundingFrequency: "monthly",
  interestType: "compound",
};

// eslint-disable-next-line @typescript-eslint/array-type
export const DURATION_UNITS: ReadonlyArray<{
  value: DurationUnit;
  label: string;
}> = [
  { value: "month", label: "Mois" },
  { value: "year", label: "Années" },
];

// eslint-disable-next-line @typescript-eslint/array-type
export const COMPOUNDING_FREQUENCIES: ReadonlyArray<{
  value: CompoundingFrequency;
  label: string;
}> = [
  { value: "daily", label: "Quotidienne" },
  { value: "monthly", label: "Mensuelle" },
  { value: "quarterly", label: "Trimestrielle" },
  { value: "yearly", label: "Annuelle" },
];

// eslint-disable-next-line @typescript-eslint/array-type
export const CASH_FLOW_FREQUENCIES: ReadonlyArray<{
  value: CashFlowFrequency;
  label: string;
}> = [
  { value: "monthly", label: "Mensuelle" },
  { value: "yearly", label: "Annuelle" },
];

// eslint-disable-next-line @typescript-eslint/array-type
export const INTEREST_TYPES: ReadonlyArray<{
  value: InterestType;
  label: string;
}> = [
  { value: "simple", label: "Intérêt simple" },
  { value: "compound", label: "Intérêt composé" },
];

export const DAYS_PER_YEAR = 365;
export const MONTHS_PER_YEAR = 12;
export const QUARTERS_PER_YEAR = 4;
