export type DurationUnit = "month" | "year";

export type InterestType = "simple" | "compound";

export type CompoundingFrequency = "daily" | "monthly" | "quarterly" | "yearly";

export type CashFlowFrequency = "monthly" | "yearly";

export type CashFlowType = "deposit" | "withdrawal";

export type RecurringCashFlow = {
  amount: number;
  frequency: CashFlowFrequency;
};

export type CashFlowEvent = {
  period: number;
  amount: number;
  type: CashFlowType;
};

export type CalculationInput = {
  initialAmount: number;
  annualInterestRate: number;
  duration: number;
  durationUnit: DurationUnit;
  compoundingFrequency: CompoundingFrequency;
  interestType: InterestType;
  recurringDeposit?: RecurringCashFlow;
  recurringWithdrawal?: RecurringCashFlow;
  cashFlowEvents?: CashFlowEvent[];
};

export type CalculationPoint = {
  period: number;
  principal: number;
  interest: number;
  cumulativeInterest: number;
  balance: number;
  deposits: number;
  withdrawals: number;
};

export type CalculationSummary = {
  initialAmount: number;
  totalDeposits: number;
  totalWithdrawals: number;
  totalInvested: number;
  generatedInterest: number;
  finalBalance: number;
  returnAmount: number;
  returnPercentage: number;
};

export type CalculationResult = {
  input: CalculationInput;
  points: CalculationPoint[];
  summary: CalculationSummary;
};

export type ValidationError = {
  field: keyof CalculationInput | "cashFlowEvents";
  message: string;
};
