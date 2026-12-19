import { monthOf } from "./date";
import type { SavedExpense } from "./expense-schema";

export const MAIN_CURRENCY = "TWD";

export function formatMoney(amount: number, currency: string = MAIN_CURRENCY) {
  const value = amount.toLocaleString("zh-TW");
  return currency === MAIN_CURRENCY ? `$${value}` : `${currency} ${value}`;
}

// 不同幣別不能直接相加，所以總計只算 TWD，其他幣別另外列出
export function summarize(expenses: SavedExpense[]) {
  let expenseTotal = 0;
  let incomeTotal = 0;
  const byCategory = new Map<SavedExpense["category"], number>();
  const otherCurrencies = new Map<string, number>();

  for (const { type, amount, currency, category } of expenses) {
    if (currency !== MAIN_CURRENCY) {
      if (type === "expense") {
        otherCurrencies.set(currency, (otherCurrencies.get(currency) ?? 0) + amount);
      }
    } else if (type === "income") {
      incomeTotal += amount;
    } else {
      expenseTotal += amount;
      byCategory.set(category, (byCategory.get(category) ?? 0) + amount);
    }
  }

  return {
    expenseTotal,
    incomeTotal,
    categories: [...byCategory]
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount),
    otherCurrencies: [...otherCurrencies].map(([currency, amount]) => ({
      currency,
      amount,
    })),
  };
}

export function expenseTotalsByMonth(expenses: SavedExpense[]) {
  const totals = new Map<string, number>();
  for (const { type, amount, currency, date } of expenses) {
    if (type !== "expense" || currency !== MAIN_CURRENCY) continue;
    totals.set(monthOf(date), (totals.get(monthOf(date)) ?? 0) + amount);
  }
  return totals;
}
