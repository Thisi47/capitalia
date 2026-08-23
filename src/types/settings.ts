export type SupportedCurrency = "XOF" | "EUR" | "USD";

export type ThemePreference = "system" | "light" | "dark";

export type NumberPrecision = 0 | 2;

export type AppSettings = {
  currency: SupportedCurrency;
  theme: ThemePreference;
  numberPrecision: NumberPrecision;
};
