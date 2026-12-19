import { formatMonth, monthsInYear } from "@/lib/date";
import type { SavedExpense } from "@/lib/expense-schema";
import { expenseTotalsByMonth, formatMoney } from "@/lib/summary";
import { Receipt, TearLine } from "./receipt";

type Props = {
  year: string;
  currentMonth: string;
  expenses: SavedExpense[];
  onSelect: (month: string) => void;
};

export function MonthlyTotals({ year, currentMonth, expenses, onSelect }: Props) {
  const totals = expenseTotalsByMonth(expenses);
  const largest = Math.max(...totals.values(), 1);
  // 還沒到的月份沒有資料就不列出
  const months = monthsInYear(year).filter(
    (month) => month <= currentMonth || totals.has(month),
  );
  if (months.length === 0) return null;

  return (
    <Receipt>
      <h2 className="px-5 pt-5 pb-4 text-center text-[0.9375rem] font-medium">
        每月支出
      </h2>
      <TearLine />
      <ul className="py-2">
        {months.map((month) => {
          const amount = totals.get(month) ?? 0;
          return (
            <li key={month}>
              <button
                type="button"
                aria-label={`${formatMonth(month)}，支出 ${formatMoney(amount)}，查看統計`}
                onClick={() => onSelect(month)}
                className="flex min-h-11 w-full items-center gap-3 px-5 text-left active:bg-track"
              >
                <span className="w-10 shrink-0 text-[0.9375rem]">
                  {Number(month.slice(5))}月
                </span>
                <span className="h-1.5 flex-1 rounded-r-full bg-track">
                  {amount > 0 && (
                    <span
                      className="block h-full min-w-1 rounded-r-full bg-accent"
                      style={{ width: `${(amount / largest) * 100}%` }}
                    />
                  )}
                </span>
                <span
                  className={`min-w-20 text-right font-mono text-[0.9375rem] ${
                    amount > 0 ? "font-medium" : "text-muted"
                  }`}
                >
                  {formatMoney(amount)}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </Receipt>
  );
}
