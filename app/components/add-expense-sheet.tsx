"use client";

import { useState, type FormEvent, type RefObject } from "react";
import type { SavedExpense } from "@/lib/expense-schema";

type Props = {
  ref: RefObject<HTMLDialogElement | null>;
  onSaved: (expenses: SavedExpense[]) => void;
};

export function AddExpenseSheet({ ref, onSaved }: Props) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (response.status === 401) {
        window.location.replace("/login");
        return;
      }
      const data = await response.json();
      if (!response.ok) {
        setError(data.error);
        return;
      }
      setText("");
      ref.current?.close();
      onSaved(data.expenses);
    } catch {
      setError("連線失敗，請稍後再試");
    } finally {
      setLoading(false);
    }
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby="add-title"
      // 點到 dialog 本身（內容以外）代表點了背景
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      className="sheet mx-auto mt-auto mb-0 w-full max-w-md rounded-t-[1.75rem] bg-surface text-foreground"
    >
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
      >
        <div className="flex items-center justify-between">
          <h2 id="add-title" className="text-lg font-semibold">
            記一筆
          </h2>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            className="-mr-2 min-h-11 px-2 text-muted"
          >
            關閉
          </button>
        </div>
        <textarea
          autoFocus
          aria-label="記帳內容"
          aria-describedby="add-hint"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="昨天午餐牛肉麵 150，搭計程車 230"
          rows={3}
          maxLength={1000}
          required
          disabled={loading}
          className="ruled resize-none font-hand text-[1.625rem] placeholder:text-muted/75 focus-visible:outline-none"
        />
        <p id="add-hint" className="text-sm text-muted">
          可以一次寫好幾筆，沒寫日期就記在今天。
        </p>
        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={loading || !text.trim()}
          className="min-h-14 rounded-2xl bg-seal-fill text-lg font-medium text-white active:brightness-90 disabled:opacity-50"
        >
          {loading ? "分析中…" : "儲存"}
        </button>
      </form>
    </dialog>
  );
}
