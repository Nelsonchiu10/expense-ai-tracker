"use client";

import { formatMonth, monthsInYear, yearOf } from "@/lib/date";
import { useCenteredSelection } from "./use-centered-selection";

type Props = { selected: string; onSelect: (month: string) => void };

export function MonthStrip({ selected, onSelect }: Props) {
  const year = yearOf(selected);
  const stripRef = useCenteredSelection(selected, year);

  return (
    <div
      ref={stripRef}
      role="group"
      aria-label="選擇月份"
      className="no-scrollbar relative flex gap-1 overflow-x-auto overscroll-x-contain px-4"
    >
      {monthsInYear(year).map((month) => (
        <button
          key={month}
          type="button"
          aria-pressed={month === selected}
          aria-label={formatMonth(month)}
          onClick={() => onSelect(month)}
          className={`min-h-11 min-w-14 shrink-0 rounded-full text-[0.9375rem] ${
            month === selected ? "bg-night font-medium text-white dark:bg-foreground dark:text-night" : "text-muted"
          }`}
        >
          {Number(month.slice(5))}月
        </button>
      ))}
    </div>
  );
}
