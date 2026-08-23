// eslint-disable-next-line import/no-named-as-default
import Decimal from "decimal.js";

import {
    DAYS_PER_YEAR,
    MONTHS_PER_YEAR,
    QUARTERS_PER_YEAR,
} from "@/constants/finance";
import type {
    CalculationInput,
    CalculationPoint,
    CalculationResult,
} from "@/types/finance";

const frequencyPeriodsPerYear = (
  frequency: CalculationInput["compoundingFrequency"],
): number => {
  switch (frequency) {
    case "daily":
      return DAYS_PER_YEAR;
    case "monthly":
      return MONTHS_PER_YEAR;
    case "quarterly":
      return QUARTERS_PER_YEAR;
    case "yearly":
      return 1;
  }
};

const displayPeriodsPerYear = (input: CalculationInput): number =>
  input.durationUnit === "month" ? MONTHS_PER_YEAR : 1;

const recurringAmountForPeriod = (
  amount: number,
  frequency: "monthly" | "yearly",
  input: CalculationInput,
): Decimal => {
  if (input.durationUnit === "year" && frequency === "monthly") {
    return new Decimal(amount).times(MONTHS_PER_YEAR);
  }

  if (input.durationUnit === "month" && frequency === "yearly") {
    return new Decimal(amount).times(
      input.duration % MONTHS_PER_YEAR === 0 ? 1 : 0,
    );
  }

  return new Decimal(amount);
};

const recurringFlowForPeriod = (
  input: CalculationInput,
  period: number,
  flow: "recurringDeposit" | "recurringWithdrawal",
): Decimal => {
  const recurringCashFlow = input[flow];
  if (!recurringCashFlow) {
    return new Decimal(0);
  }

  if (
    input.durationUnit === "month" &&
    recurringCashFlow.frequency === "yearly"
  ) {
    return period % MONTHS_PER_YEAR === 0
      ? new Decimal(recurringCashFlow.amount)
      : new Decimal(0);
  }

  return recurringAmountForPeriod(
    recurringCashFlow.amount,
    recurringCashFlow.frequency,
    input,
  );
};

const eventFlowForPeriod = (
  input: CalculationInput,
  period: number,
  type: "deposit" | "withdrawal",
): Decimal =>
  (input.cashFlowEvents ?? [])
    .filter((event) => event.period === period && event.type === type)
    .reduce((total, event) => total.plus(event.amount), new Decimal(0));

const toNumber = (value: Decimal): number => value.toNumber();

export function calculate(input: CalculationInput): CalculationResult {
  const periods = input.duration;
  const displayFrequency = displayPeriodsPerYear(input);
  const compoundingFrequency = frequencyPeriodsPerYear(
    input.compoundingFrequency,
  );
  const annualRate = new Decimal(input.annualInterestRate).dividedBy(100);
  const simpleRatePerPeriod = annualRate.dividedBy(displayFrequency);
  const compoundRatePerPeriod = new Decimal(1)
    .plus(annualRate.dividedBy(compoundingFrequency))
    .pow(new Decimal(compoundingFrequency).dividedBy(displayFrequency))
    .minus(1);

  let principal = new Decimal(input.initialAmount);
  let balance = principal;
  let cumulativeInterest = new Decimal(0);
  let withdrawnInterest = new Decimal(0);
  const points: CalculationPoint[] = [
    {
      period: 0,
      principal: toNumber(principal),
      interest: 0,
      cumulativeInterest: 0,
      balance: toNumber(balance),
      deposits: 0,
      withdrawals: 0,
    },
  ];

  for (let period = 1; period <= periods; period += 1) {
    const interest =
      input.interestType === "simple"
        ? principal.times(simpleRatePerPeriod)
        : balance.times(compoundRatePerPeriod);

    cumulativeInterest = cumulativeInterest.plus(interest);
    balance = balance.plus(interest);

    const deposits = recurringFlowForPeriod(
      input,
      period,
      "recurringDeposit",
    ).plus(eventFlowForPeriod(input, period, "deposit"));
    const withdrawals = recurringFlowForPeriod(
      input,
      period,
      "recurringWithdrawal",
    ).plus(eventFlowForPeriod(input, period, "withdrawal"));

    balance = balance.plus(deposits).minus(withdrawals);
    if (balance.isNegative()) {
      throw new RangeError(`Solde négatif à la période ${period}.`);
    }

    if (input.interestType === "simple") {
      const availableInterest = cumulativeInterest.minus(withdrawnInterest);
      const interestWithdrawal = Decimal.min(
        withdrawals,
        Decimal.max(availableInterest, 0),
      );
      withdrawnInterest = withdrawnInterest.plus(interestWithdrawal);
      principal = principal
        .plus(deposits)
        .minus(withdrawals.minus(interestWithdrawal));
    } else {
      principal = principal.plus(deposits).minus(withdrawals);
    }

    points.push({
      period,
      principal: toNumber(principal),
      interest: toNumber(interest),
      cumulativeInterest: toNumber(cumulativeInterest),
      balance: toNumber(balance),
      deposits: toNumber(deposits),
      withdrawals: toNumber(withdrawals),
    });
  }

  const totalDeposits = points.reduce(
    (total, point) => total.plus(point.deposits),
    new Decimal(0),
  );
  const totalWithdrawals = points.reduce(
    (total, point) => total.plus(point.withdrawals),
    new Decimal(0),
  );
  const totalInvested = new Decimal(input.initialAmount).plus(totalDeposits);
  const finalBalance = new Decimal(points[points.length - 1].balance);
  const returnAmount = finalBalance.plus(totalWithdrawals).minus(totalInvested);

  return {
    input,
    points,
    summary: {
      initialAmount: input.initialAmount,
      totalDeposits: toNumber(totalDeposits),
      totalWithdrawals: toNumber(totalWithdrawals),
      totalInvested: toNumber(totalInvested),
      generatedInterest: toNumber(cumulativeInterest),
      finalBalance: toNumber(finalBalance),
      returnAmount: toNumber(returnAmount),
      returnPercentage: totalInvested.isZero()
        ? 0
        : toNumber(returnAmount.dividedBy(totalInvested).times(100)),
    },
  };
}
