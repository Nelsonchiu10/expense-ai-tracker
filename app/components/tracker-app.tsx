"use client";

import { useEffect, useRef, useState, type ReactNode, type TouchEvent } from "react";
import { addDays, addMonths, formatMonth, monthOf, yearOf } from "@/lib/date";
import type { CurrentUser } from "@/lib/auth-schema";
import type { SavedExpense } from "@/lib/expense-schema";
import { formatMoney, summarize } from "@/lib/summary";
import { AccountSheet } from "./account-sheet";
import { AddExpenseSheet } from "./add-expense-sheet";
import { CategoryStats } from "./category-stats";
import { Avatar } from "./avatar";
import { DateStrip } from "./date-strip";
import { DayView } from "./day-view";
import { MonthStrip } from "./month-strip";
import { MonthlyTotals } from "./monthly-totals";

const SWIPE_DISTANCE = 60;

type Tab = "day" | "stats";
type Range = "month" | "year";

async function fetchExpenses(period: string, signal: AbortSignal) {
  const response = await fetch(`/api/expenses?period=${period}`, { signal });
  // 登入已過期
  if (response.status === 401) window.location.replace("/login");
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const data: { expenses: SavedExpense[] } = await response.json();
  return data.expenses;
}

type Props = { user: CurrentUser; today: string };

export function TrackerApp({ user, today }: Props) {
  const [selected, setSelected] = useState(today);
  const [tab, setTab] = useState<Tab>("day");
  const [range, setRange] = useState<Range>("month");
  // key 是 YYYY-MM（單月）或 YYYY（整年）
  const [loaded, setLoaded] = useState<Record<string, SavedExpense[]>>({});
  const [failedPeriod, setFailedPeriod] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const sheetRef = useRef<HTMLDialogElement>(null);
  const accountRef = useRef<HTMLDialogElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const month = monthOf(selected);
  const year = yearOf(selected);
  const showYear = tab === "stats" && range === "year";
  const period = showYear ? year : month;
  const isCurrentPeriod = today.startsWith(period);
  const expenses = loaded[period];
  const summary = expenses && summarize(expenses);
  const total = summary ? formatMoney(summary.expenseTotal) : "—";

  useEffect(() => {
    if (loaded[period] || failedPeriod === period) return;
    const controller = new AbortController();
    fetchExpenses(period, controller.signal)
      .then((result) => setLoaded((current) => ({ ...current, [period]: result })))
      .catch(() => {
        if (!controller.signal.aborted) setFailedPeriod(period);
      });
    return () => controller.abort();
  }, [period, loaded, failedPeriod]);

  // 切回 app 時更新資料，才看得到其他人剛記的帳
  useEffect(() => {
    const controller = new AbortController();
    const refresh = () => {
      if (document.visibilityState !== "visible") return;
      fetchExpenses(period, controller.signal)
        // 只留下最新的這一份，其他月份等切換過去時再重新讀取
        .then((result) => setLoaded({ [period]: result }))
        // 更新失敗就繼續顯示原本的資料
        .catch(() => {});
    };
    document.addEventListener("visibilitychange", refresh);
    return () => {
      controller.abort();
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [period, loaded]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  function selectMonth(next: string) {
    setSelected(next === monthOf(today) ? today : `${next}-01`);
  }

  function handleTouchEnd(event: TouchEvent) {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start || tab !== "day") return;
    const dx = event.changedTouches[0].clientX - start.x;
    const dy = event.changedTouches[0].clientY - start.y;
    // 水平移動要明顯大於垂直移動，才不會和上下捲動打架
    if (Math.abs(dx) < SWIPE_DISTANCE || Math.abs(dx) < Math.abs(dy) * 2) return;
    setSelected(addDays(selected, dx < 0 ? 1 : -1));
  }

  function handleSaved(saved: SavedExpense[]) {
    // 清掉有變動的月份和年份，讓它們重新讀取
    const changed = new Set(
      saved.flatMap(({ date }) => [monthOf(date), yearOf(date)]),
    );
    setLoaded((current) =>
      Object.fromEntries(Object.entries(current).filter(([key]) => !changed.has(key))),
    );
    setFailedPeriod(null);
    setSelected(saved[0].date);
    setTab("day");
    setNotice(`已記下 ${saved.length} 筆`);
  }

  const changePeriod = (step: number) =>
    selectMonth(addMonths(month, showYear ? step * 12 : step));
  const openSheet = () => sheetRef.current?.showModal();

  return (
    <div className="desk relative flex h-full flex-col">
      <header className="shrink-0 pt-[max(0.75rem,env(safe-area-inset-top))] pb-5">
        <div className="flex items-center px-5">
          <MonthButton
            label={showYear ? "前一年" : "上個月"}
            path="M15 5l-7 7 7 7"
            onClick={() => changePeriod(-1)}
          />
          <h1 className="min-w-28 text-center font-medium">
            {showYear ? `${year} 年` : formatMonth(month)}
          </h1>
          <MonthButton
            label={showYear ? "後一年" : "下個月"}
            path="M9 5l7 7-7 7"
            onClick={() => changePeriod(1)}
          />
          <div className="ml-auto flex items-center gap-1">
            {selected !== today && (
              <button
                type="button"
                onClick={() => setSelected(today)}
                className="min-h-11 px-2 text-sm font-medium text-muted"
              >
                回到今天
              </button>
            )}
            <button
              type="button"
              aria-label={`帳號：${user.name}`}
              onClick={() => accountRef.current?.showModal()}
              className="grid size-11 place-items-center rounded-full"
            >
              <Avatar user={user} size={36} />
            </button>
          </div>
        </div>
        <p className="mt-4 px-5 text-sm text-muted">
          {isCurrentPeriod
            ? `${showYear ? "本年" : "本月"}目前支出`
            : `${showYear ? "全年" : "當月"}支出`}
        </p>
        <p
          className="mt-1.5 px-5 font-mono leading-none font-medium tracking-tight"
          // 金額越長字越小，避免超出螢幕
          style={{
            fontSize: `min(3.5rem, calc((min(100vw, 28rem) - 2.5rem) / ${total.length * 0.6}))`,
          }}
        >
          {total}
        </p>
        <p className="mt-3 px-5 text-sm text-muted">
          收入{" "}
          <span className="font-mono font-medium text-income">
            {summary ? formatMoney(summary.incomeTotal) : "—"}
          </span>
        </p>
      </header>

      {tab === "day" && (
        <DateStrip
          selected={selected}
          today={today}
          markedDates={new Set(expenses?.map((expense) => expense.date))}
          onSelect={setSelected}
        />
      )}

      {tab === "stats" && (
        <div className="flex shrink-0 flex-col gap-2 pb-3">
          <div
            role="group"
            aria-label="統計範圍"
            className="mx-5 grid grid-cols-2 rounded-full bg-foreground/8 p-1"
          >
            <RangeButton active={!showYear} onClick={() => setRange("month")}>
              月統計
            </RangeButton>
            <RangeButton active={showYear} onClick={() => setRange("year")}>
              年統計
            </RangeButton>
          </div>
          {!showYear && <MonthStrip selected={month} onSelect={selectMonth} />}
        </div>
      )}

      <main
        // 換頁籤或統計範圍時回到頂端
        key={showYear ? "year" : tab}
        className="flex-1 touch-pan-y overflow-y-auto overscroll-contain"
        onTouchStart={(event) => {
          const { clientX: x, clientY: y } = event.touches[0];
          touchStart.current = { x, y };
        }}
        onTouchEnd={handleTouchEnd}
      >
        {expenses ? (
          tab === "day" ? (
            // key：換日期時重播淡入
            <div key={selected} className="day-in">
              <DayView
                date={selected}
                expenses={expenses.filter((expense) => expense.date === selected)}
                onAdd={openSheet}
              />
            </div>
          ) : (
            <div className="flex flex-col gap-6 px-5 pt-3 pb-12">
              <CategoryStats
                expenses={expenses}
                emptyText={showYear ? "這一年還沒有支出" : "這個月還沒有支出"}
              />
              {showYear && (
                <MonthlyTotals
                  year={year}
                  currentMonth={monthOf(today)}
                  expenses={expenses}
                  onSelect={(next) => {
                    selectMonth(next);
                    setRange("month");
                  }}
                />
              )}
            </div>
          )
        ) : failedPeriod === period ? (
          <div role="alert" className="flex flex-col items-center gap-3 py-16">
            <p className="text-muted">讀取紀錄失敗</p>
            <button
              type="button"
              onClick={() => setFailedPeriod(null)}
              className="min-h-11 rounded-full border border-foreground/25 px-6 font-medium"
            >
              重試
            </button>
          </div>
        ) : (
          <p className="py-16 text-center text-muted">讀取中…</p>
        )}
      </main>

      <p
        role="status"
        className={`pointer-events-none absolute bottom-32 left-1/2 -translate-x-1/2 z-20 rounded-full bg-foreground px-5 py-2.5 text-sm font-medium whitespace-nowrap text-background transition-opacity ${
          notice ? "opacity-100" : "opacity-0"
        }`}
      >
        {notice}
      </p>

      <nav className="relative z-10 grid shrink-0 grid-cols-3 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)]">
        <TabButton active={tab === "day"} label="明細" onClick={() => setTab("day")}>
          <path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" />
        </TabButton>
        <button
          type="button"
          onClick={openSheet}
          className="-mt-5 flex flex-col items-center gap-1.5 pb-2.5 text-xs font-medium"
        >
          <span className="grid size-14 place-items-center rounded-full bg-seal-fill text-white shadow-[0_6px_14px_rgb(201_48_30/0.35)]">
            <Icon>
              <path d="M4.5 19.5l1-4.5L16 4.5l3.5 3.5L9 18.5zM13.5 7l3.5 3.5" />
            </Icon>
          </span>
          記一筆
        </button>
        <TabButton active={tab === "stats"} label="統計" onClick={() => setTab("stats")}>
          <path d="M5 20v-8M12 20V4M19 20v-5" />
        </TabButton>
      </nav>

      <AccountSheet ref={accountRef} user={user} />
      <AddExpenseSheet ref={sheetRef} onSaved={handleSaved} />
    </div>
  );
}

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className="size-6"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

function MonthButton(props: { label: string; path: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={props.label}
      onClick={props.onClick}
      className="grid size-11 place-items-center first:-ml-3"
    >
      <Icon>
        <path d={props.path} />
      </Icon>
    </button>
  );
}

function RangeButton(props: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={props.active}
      onClick={props.onClick}
      className={`min-h-10 rounded-full text-[0.9375rem] ${
        props.active ? "bg-surface font-medium shadow-sm" : "text-muted"
      }`}
    >
      {props.children}
    </button>
  );
}

function TabButton(props: {
  active: boolean;
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={props.active}
      onClick={props.onClick}
      className={`flex flex-col items-center justify-center gap-0.5 text-xs ${
        props.active ? "font-medium text-foreground" : "text-muted"
      }`}
    >
      <Icon>{props.children}</Icon>
      {props.label}
    </button>
  );
}
