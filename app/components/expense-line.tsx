import type { SavedExpense } from "@/lib/expense-schema";
import { formatMoney } from "@/lib/summary";
import { CategoryIcon } from "./category-icon";
import { NameSeal } from "./seal";

type Props = Pick<
  SavedExpense,
  "type" | "amount" | "currency" | "category" | "description" | "userName"
> & { note?: string };

// 收據上的一行
export function ExpenseLine(props: Props) {
  return (
    <div className="flex items-start gap-3.5 px-5 py-3.5">
      <CategoryIcon category={props.category} className="mt-0.5 size-6 text-accent" />
      <div className="min-w-0 flex-1">
        <p className="leading-snug font-medium break-words">{props.description}</p>
        <p className="mt-1.5 flex items-center gap-2 text-[0.8125rem] text-muted">
          {props.note ? `${props.note}・${props.category}` : props.category}
          <NameSeal name={props.userName} />
        </p>
      </div>
      <p
        className={`font-mono text-[1.0625rem] leading-snug font-medium ${
          props.type === "income" ? "text-income" : ""
        }`}
      >
        {props.type === "income" ? "+" : "-"}
        {formatMoney(props.amount, props.currency)}
      </p>
    </div>
  );
}
