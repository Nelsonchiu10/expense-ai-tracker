"use client";

import { useState, type ComponentProps, type FormEvent, type RefObject } from "react";
import { PASSWORD_MIN_LENGTH } from "@/lib/auth-schema";
import { CaptchaField } from "./captcha-field";

export type AuthMode = "login" | "register";

const CONTENT = {
  login: {
    title: "登入",
    submit: "登入",
    pending: "登入中…",
    switchText: "還沒有帳號？",
    switchLabel: "註冊",
  },
  register: {
    title: "建立帳號",
    submit: "註冊",
    pending: "註冊中…",
    switchText: "已經有帳號？",
    switchLabel: "登入",
  },
};

type Props = {
  ref: RefObject<HTMLDialogElement | null>;
  mode: AuthMode;
  onModeChange: (mode: AuthMode) => void;
};

export function AuthSheet({ ref, mode, onModeChange }: Props) {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [captchaVersion, setCaptchaVersion] = useState(0);
  const refreshCaptcha = () => setCaptchaVersion((version) => version + 1);
  const content = CONTENT[mode];
  const isRegister = mode === "register";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (response.ok) {
        // 整頁重新載入，確保不會留下前一個帳號的畫面狀態
        window.location.replace("/");
        return;
      }
      setError((await response.json()).error);
    } catch {
      setError("連線失敗，請稍後再試");
    }
    // 驗證碼只能用一次，失敗後要換一張新的
    if (isRegister) refreshCaptcha();
    setLoading(false);
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby="auth-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      className="sheet mx-auto mt-auto mb-0 max-h-dvh w-full max-w-md rounded-t-[1.75rem] bg-surface text-foreground"
    >
      <div className="flex flex-col gap-5 p-6 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div className="flex items-center justify-between">
          <h2 id="auth-title" className="font-hand text-3xl font-bold">
            {content.title}
          </h2>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            className="-mr-2 min-h-11 px-2 text-muted"
          >
            關閉
          </button>
        </div>
        {/* method="post"：就算 JavaScript 還沒載入，密碼也不會出現在網址上 */}
        <form method="post" onSubmit={handleSubmit} className="flex flex-col gap-4">
          {isRegister && (
            <Field label="名字" name="name" autoComplete="name" maxLength={50} />
          )}
          <Field
            label="Email"
            name="email"
            type="email"
            autoComplete={isRegister ? "email" : "username"}
          />
          <Field
            label={isRegister ? `密碼（至少 ${PASSWORD_MIN_LENGTH} 個字）` : "密碼"}
            name="password"
            type="password"
            autoComplete={isRegister ? "new-password" : "current-password"}
            minLength={isRegister ? PASSWORD_MIN_LENGTH : undefined}
            maxLength={128}
          />
          {isRegister && (
            <CaptchaField
              key={captchaVersion}
              version={captchaVersion}
              onRefresh={refreshCaptcha}
            />
          )}
          {error && (
            <p role="alert" className="text-sm text-danger">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="mt-2 min-h-14 rounded-2xl bg-seal-fill text-lg font-medium text-white active:brightness-90 disabled:opacity-50"
          >
            {loading ? content.pending : content.submit}
          </button>
        </form>
        <p className="text-center text-muted">
          {content.switchText}
          <button
            type="button"
            onClick={() => {
              setError("");
              onModeChange(isRegister ? "login" : "register");
            }}
            className="p-3 font-medium text-accent"
          >
            {content.switchLabel}
          </button>
        </p>
      </div>
    </dialog>
  );
}

function Field({ label, ...input }: ComponentProps<"input"> & { label: string }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-medium">
      {label}
      <input
        {...input}
        required
        className="min-h-13 rounded-xl border border-line bg-background/35 px-4 text-base font-normal"
      />
    </label>
  );
}
