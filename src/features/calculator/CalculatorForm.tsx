import { useState } from "react";
import {
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    Switch,
    Text,
    TextInput,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
    COMPOUNDING_FREQUENCIES,
    DEFAULT_CALCULATION_VALUES,
    INTEREST_TYPES,
} from "@/constants/finance";
import type {
    CalculationInput,
    CalculationResult,
    CompoundingFrequency,
    InterestType,
} from "@/types/finance";
import { calculate } from "./engine";
import { validateCalculationInput } from "./validation";

type CalculatorFormProps = {
  onCalculated: (result: CalculationResult) => void;
  initialInput?: CalculationInput;
};

const parseNumber = (value: string): number =>
  Number(value.replace(/\s/g, "").replace(",", "."));

const inputClassName =
  "mt-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base text-slate-950";

export function CalculatorForm({
  onCalculated,
  initialInput,
}: CalculatorFormProps) {
  const [amount, setAmount] = useState(
    String(
      initialInput?.initialAmount ?? DEFAULT_CALCULATION_VALUES.initialAmount,
    ),
  );
  const [rate, setRate] = useState(
    String(
      initialInput?.annualInterestRate ??
        DEFAULT_CALCULATION_VALUES.annualInterestRate,
    ),
  );
  const [duration, setDuration] = useState(
    String(initialInput?.duration ?? DEFAULT_CALCULATION_VALUES.duration),
  );
  const [frequency, setFrequency] = useState<CompoundingFrequency>(
    initialInput?.compoundingFrequency ??
      DEFAULT_CALCULATION_VALUES.compoundingFrequency,
  );
  const [interestType, setInterestType] = useState<InterestType>(
    initialInput?.interestType ?? DEFAULT_CALCULATION_VALUES.interestType,
  );
  const [hasDeposit, setHasDeposit] = useState(
    Boolean(initialInput?.recurringDeposit),
  );
  const [deposit, setDeposit] = useState(
    String(initialInput?.recurringDeposit?.amount ?? 1000),
  );
  const [hasWithdrawal, setHasWithdrawal] = useState(
    Boolean(initialInput?.recurringWithdrawal),
  );
  const [withdrawal, setWithdrawal] = useState(
    String(initialInput?.recurringWithdrawal?.amount ?? 1000),
  );
  const [errors, setErrors] = useState<string[]>([]);

  const handleSubmit = () => {
    const input: CalculationInput = {
      initialAmount: parseNumber(amount),
      annualInterestRate: parseNumber(rate),
      duration: parseNumber(duration),
      durationUnit: "month",
      compoundingFrequency: frequency,
      interestType,
      ...(hasDeposit
        ? {
            recurringDeposit: {
              amount: parseNumber(deposit),
              frequency: "monthly",
            },
          }
        : {}),
      ...(hasWithdrawal
        ? {
            recurringWithdrawal: {
              amount: parseNumber(withdrawal),
              frequency: "monthly",
            },
          }
        : {}),
    };
    const validationErrors = validateCalculationInput(input);

    if (validationErrors.length > 0) {
      setErrors(validationErrors.map((error) => error.message));
      return;
    }

    try {
      onCalculated(calculate(input));
      setErrors([]);
    } catch (error) {
      setErrors([
        error instanceof Error ? error.message : "Le calcul est impossible.",
      ]);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={["top"]}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          className="flex-1"
          contentContainerClassName="px-5 pb-10 pt-6"
          keyboardShouldPersistTaps="handled"
        >
          <Text className="text-sm font-semibold uppercase tracking-widest text-emerald-700">
            Nouvelle simulation
          </Text>
          <Text className="mt-2 text-3xl font-bold text-slate-950">
            Faites parler votre argent.
          </Text>
          <Text className="mt-2 text-base leading-6 text-slate-500">
            Décrivez votre placement pour voir son évolution période après
            période.
          </Text>

          <View className="mt-8 rounded-3xl bg-emerald-950 p-5">
            <Text className="text-sm font-medium text-emerald-200">
              Capital initial
            </Text>
            <View className="mt-2 flex-row items-center">
              <TextInput
                className="flex-1 text-3xl font-bold text-white"
                value={amount}
                onChangeText={setAmount}
                keyboardType="decimal-pad"
                placeholder="100000"
                placeholderTextColor="#9fb8ad"
                accessibilityLabel="Montant initial"
              />
              <Text className="ml-3 text-base font-semibold text-emerald-200">
                FCFA
              </Text>
            </View>
          </View>

          <View className="mt-6">
            <Text className="font-semibold text-slate-900">
              Taux annuel nominal (%)
            </Text>
            <TextInput
              className={inputClassName}
              value={rate}
              onChangeText={setRate}
              keyboardType="decimal-pad"
              placeholder="5"
              accessibilityLabel="Taux annuel nominal"
            />
          </View>

          <View className="mt-5">
            <Text className="font-semibold text-slate-900">Durée (mois)</Text>
            <TextInput
              className={inputClassName}
              value={duration}
              onChangeText={setDuration}
              keyboardType="number-pad"
              placeholder="12"
              accessibilityLabel="Durée en mois"
            />
          </View>

          <OptionGroup
            label="Type d’intérêt"
            options={INTEREST_TYPES}
            value={interestType}
            onChange={setInterestType}
          />
          <OptionGroup
            label="Capitalisation"
            options={COMPOUNDING_FREQUENCIES}
            value={frequency}
            onChange={setFrequency}
          />

          <FlowToggle
            label="Versement mensuel"
            enabled={hasDeposit}
            amount={deposit}
            onToggle={setHasDeposit}
            onAmountChange={setDeposit}
          />
          <FlowToggle
            label="Retrait mensuel"
            enabled={hasWithdrawal}
            amount={withdrawal}
            onToggle={setHasWithdrawal}
            onAmountChange={setWithdrawal}
          />

          {errors.length > 0 && (
            <View className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 p-4">
              {errors.map((message, index) => (
                <Text
                  className="text-sm leading-5 text-rose-800"
                  key={`${message}-${index}`}
                >
                  {message}
                </Text>
              ))}
            </View>
          )}

          <Pressable
            className="mt-6 items-center rounded-2xl bg-amber-400 px-5 py-4 active:bg-amber-500"
            onPress={handleSubmit}
            accessibilityRole="button"
            accessibilityLabel="Calculer la simulation"
          >
            <Text className="text-base font-bold text-slate-950">
              Calculer la simulation
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

type Option<T extends string> = { value: T; label: string };

type OptionGroupProps<T extends string> = {
  label: string;
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
};

function OptionGroup<T extends string>({
  label,
  options,
  value,
  onChange,
}: OptionGroupProps<T>) {
  return (
    <View className="mt-6">
      <Text className="font-semibold text-slate-900">{label}</Text>
      <View className="mt-3 flex-row flex-wrap gap-2">
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <Pressable
              className={`rounded-full border px-4 py-2.5 ${
                selected
                  ? "border-emerald-900 bg-emerald-900"
                  : "border-slate-200 bg-white"
              }`}
              key={option.value}
              onPress={() => onChange(option.value)}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
            >
              <Text
                className={
                  selected ? "font-semibold text-white" : "text-slate-600"
                }
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

type FlowToggleProps = {
  label: string;
  enabled: boolean;
  amount: string;
  onToggle: (value: boolean) => void;
  onAmountChange: (value: string) => void;
};

function FlowToggle({
  label,
  enabled,
  amount,
  onToggle,
  onAmountChange,
}: FlowToggleProps) {
  return (
    <View className="mt-5 rounded-2xl border border-slate-200 bg-white p-4">
      <View className="flex-row items-center justify-between">
        <Text className="font-semibold text-slate-900">{label}</Text>
        <Switch
          value={enabled}
          onValueChange={onToggle}
          accessibilityLabel={label}
        />
      </View>
      {enabled && (
        <TextInput
          className={inputClassName}
          value={amount}
          onChangeText={onAmountChange}
          keyboardType="decimal-pad"
          placeholder="1000"
          accessibilityLabel={`Montant du ${label.toLowerCase()}`}
        />
      )}
    </View>
  );
}
