import { formatDay } from "@/lib/date";
import type { SavedExpense } from "@/lib/expense-schema";
import { formatMoney, summarize } from "@/lib/summary";
import { ExpenseLine } from "./expense-line";
import { Receipt, TearLine } from "./receipt";

type Props = { date: string; expenses: SavedExpense[]; onAdd: () => void };

export function DayView({ date, expenses, onAdd }: Props) {
  const { expenseTotal } = summarize(expenses);

  return (
    <section className="px-5 pt-3 pb-12">
      <Receipt copies={expenses.length > 0}>
        <h2 className="px-5 pt-5 pb-4 text-center text-[0.9375rem] font-medium">
          {formatDay(date)}
        </h2>
        <TearLine />

        {expenses.length === 0 ? (
          <div className="flex flex-col items-center px-5 pt-10 pb-6 text-center">
            <p className="font-hand text-xl text-muted">這天還沒有紀錄</p>
            <button
              type="button"
              onClick={onAdd}
              className="mt-5 min-h-11 rounded-full border border-foreground/25 px-6 text-[0.9375rem] font-medium active:bg-track"
            >
              記一筆
            </button>
          </div>
        ) : (
          <ul className="py-2">
            {expenses.map((expense) => (
              <li key={expense._id}>
                <ExpenseLine {...expense} />
              </li>
            ))}
          </ul>
        )}

        {expenseTotal > 0 && (
          <>
            <TearLine />
            <p className="flex items-baseline justify-between px-5 pt-4 pb-2">
              <span className="text-[0.9375rem]">當天支出</span>
              <span className="font-mono text-xl font-semibold">
                {formatMoney(expenseTotal)}
              </span>
            </p>
          </>
        )}
      </Receipt>
    </section>
  );
}
