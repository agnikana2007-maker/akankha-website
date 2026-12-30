export type LineItem = {
  label: string;
  category: string;
  amountMinor: number;
  currency: string;
  taxRatePct?: number;
  included: boolean;
  source: "LIVE" | "VENDOR" | "DEMO";
};

export type BudgetSummary = {
  currency: string;
  subtotalMinor: number;
  taxMinor: number;
  totalMinor: number;
  optionalMinor: number;
  budgetMinor: number | null;
  remainingMinor: number | null;
  withinBudget: boolean | null;
  containsDemoPrices: boolean;
};

// Deterministic arithmetic only. Prices must come from providers or vendors, never from an LLM.
export function summarise(items: LineItem[], budgetMinor: number | null): BudgetSummary {
  if (items.length === 0) throw new Error("No priced items to summarise.");
  const currency = items[0].currency;
  if (items.some((i) => i.currency !== currency)) throw new Error("Convert all items to one currency first.");
  if (items.some((i) => !Number.isInteger(i.amountMinor) || i.amountMinor < 0)) throw new Error("Invalid amount.");

  let subtotal = 0;
  let tax = 0;
  let optional = 0;
  for (const i of items) {
    if (!i.included) {
      optional += i.amountMinor;
      continue;
    }
    subtotal += i.amountMinor;
    tax += Math.round((i.amountMinor * (i.taxRatePct ?? 0)) / 100);
  }
  const total = subtotal + tax;
  return {
    currency,
    subtotalMinor: subtotal,
    taxMinor: tax,
    totalMinor: total,
    optionalMinor: optional,
    budgetMinor,
    remainingMinor: budgetMinor === null ? null : budgetMinor - total,
    withinBudget: budgetMinor === null ? null : total <= budgetMinor,
    containsDemoPrices: items.some((i) => i.source === "DEMO"),
  };
}
