"use client";

import { daysInMonth, formatDay, monthOf, weekdayOf } from "@/lib/date";
import { useCenteredSelection } from "./use-centered-selection";

type Props = {
  selected: string;
  today: string;
  markedDates: Set<string>;
  onSelect: (date: string) => void;
};

export function DateStrip({ selected, today, markedDates, onSelect }: Props) {
  const month = monthOf(selected);
  const stripRef = useCenteredSelection(selected, month);

  return (
    <div
      ref={stripRef}
      role="group"
      aria-label="選擇日期"
      className="no-scrollbar relative flex shrink-0 gap-1 overflow-x-auto overscroll-x-contain px-4 pb-3"
    >
      {daysInMonth(month).map((date) => {
        const isSelected = date === selected;
        const hasRecords = markedDates.has(date);
        return (
          <button
            key={date}
            type="button"
            aria-pressed={isSelected}
            aria-current={date === today ? "date" : undefined}
            aria-label={`${formatDay(date)}${hasRecords ? "，有紀錄" : ""}`}
            onClick={() => onSelect(date)}
            className={`flex w-12 shrink-0 flex-col items-center rounded-2xl pt-2 pb-2 ${
              isSelected ? "bg-night text-white dark:bg-foreground dark:text-night" : ""
            }`}
          >
            <span className={`text-xs ${isSelected ? "" : "text-muted"}`}>
              {date === today ? "今天" : weekdayOf(date)}
            </span>
            <span
              className={`font-mono text-xl leading-8 font-medium ${
                date === today && !isSelected ? "text-seal" : ""
              }`}
            >
              {Number(date.slice(8))}
            </span>
            <span
              className={`size-1 rounded-full ${
                !hasRecords ? "" : isSelected ? "bg-current" : "bg-seal"
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
