import type { SavedExpense } from "@/lib/expense-schema";
import { formatMoney, summarize } from "@/lib/summary";
import { CategoryIcon } from "./category-icon";
import { Receipt, TearLine } from "./receipt";

function formatShare(share: number) {
  return share < 0.01 ? "<1%" : `${Math.round(share * 100)}%`;
}

type Props = { expenses: SavedExpense[]; emptyText: string };

export function CategoryStats({ expenses, emptyText }: Props) {
  const { categories, expenseTotal, otherCurrencies } = summarize(expenses);

  return (
    <Receipt>
      <h2 className="px-5 pt-5 pb-4 text-center text-[0.9375rem] font-medium">
        各項目花費
      </h2>
      <TearLine />

      {categories.length === 0 ? (
        <p className="px-5 py-12 text-center font-hand text-xl text-muted">{emptyText}</p>
      ) : (
        <ul className="flex flex-col gap-6 px-5 pt-6 pb-4">
          {categories.map(({ category, amount }) => (
            <li key={category} className="flex items-center gap-3.5">
              <CategoryIcon category={category} className="size-7 text-accent" />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2">
                  <span className="font-medium">{category}</span>
                  <span className="font-mono text-[0.8125rem] text-muted">
                    {formatShare(amount / expenseTotal)}
                  </span>
                  <span className="ml-auto font-mono text-[1.0625rem] font-medium">
                    {formatMoney(amount)}
                  </span>
                </div>
                {/* 長條以花費最多的項目為滿格，方便比較大小 */}
                <div aria-hidden className="mt-2 h-1.5 rounded-r-full bg-track">
                  <div
                    className="h-full min-w-1 rounded-r-full bg-accent"
                    style={{ width: `${(amount / categories[0].amount) * 100}%` }}
                  />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {otherCurrencies.length > 0 && (
        <p className="px-5 pt-2 pb-3 text-[0.8125rem] text-muted">
          外幣支出未計入統計：
          {otherCurrencies
            .map(({ currency, amount }) => formatMoney(amount, currency))
            .join("、")}
        </p>
      )}
    </Receipt>
  );
}
