"use client";

import { useState, type RefObject } from "react";
import type { CurrentUser } from "@/lib/auth-schema";
import { AvatarUpload } from "./avatar-upload";

type Props = { ref: RefObject<HTMLDialogElement | null>; user: CurrentUser };

export function AccountSheet({ ref, user }: Props) {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (response.ok) {
        // 整頁重新載入，清掉瀏覽器裡的記帳資料
        window.location.replace("/login");
        return;
      }
    } catch {
      // 連線失敗和伺服器錯誤顯示同一個訊息
    }
    setError("登出失敗，請稍後再試");
    setLoading(false);
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby="account-name"
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      className="sheet mx-auto mt-auto mb-0 w-full max-w-md rounded-t-[1.75rem] bg-surface text-foreground"
    >
      <div className="flex flex-col gap-5 p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 id="account-name" className="text-xl font-semibold break-words">
              {user.name}
            </h2>
            <p className="text-sm break-all text-muted">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            className="-mr-2 min-h-11 shrink-0 px-2 text-muted"
          >
            關閉
          </button>
        </div>
        <AvatarUpload user={user} />
        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
        <button
          type="button"
          onClick={handleLogout}
          disabled={loading}
          className="min-h-14 rounded-2xl bg-track text-lg font-medium text-danger disabled:opacity-50"
        >
          {loading ? "登出中…" : "登出"}
        </button>
      </div>
    </dialog>
  );
}
