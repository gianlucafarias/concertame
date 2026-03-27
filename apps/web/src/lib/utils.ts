import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

const euroFormatter = new Intl.NumberFormat("es-ES", {
  style: "currency",
  currency: "EUR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const compactEuroFormatter = new Intl.NumberFormat("es-ES", {
  style: "currency",
  currency: "EUR",
  notation: "compact",
  maximumFractionDigits: 1,
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrencyEUR(value: number) {
  return euroFormatter.format(value);
}

export function formatCompactCurrencyEUR(value: number) {
  return compactEuroFormatter.format(value);
}
