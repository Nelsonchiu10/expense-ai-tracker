"use client";

import Image from "next/image";
import { CAPTCHA_LENGTH } from "@/lib/auth-schema";

type Props = { version: number; onRefresh: () => void };

// 父層用 version 當 key：換一張圖時輸入框也會一起清空
export function CaptchaField({ version, onRefresh }: Props) {
  return (
    <div className="flex flex-col gap-1.5 text-sm font-medium">
      <label htmlFor="captcha">驗證碼（不分大小寫）</label>
      <div className="flex items-center gap-3">
        <input
          id="captcha"
          name="captcha"
          required
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          maxLength={CAPTCHA_LENGTH}
          className="min-h-13 w-0 flex-1 rounded-xl border border-line bg-background/35 px-4 font-mono text-xl tracking-[0.2em] uppercase"
        />
        <Image
          src={`/api/captcha?v=${version}`}
          alt="驗證碼圖片，請輸入圖中的 4 個英文字母和數字"
          width={144}
          height={52}
          unoptimized
          loading="eager"
          className="h-13 w-36 shrink-0 rounded-xl border border-line bg-track"
        />
      </div>
      <button
        type="button"
        onClick={onRefresh}
        className="min-h-11 self-end px-1 font-medium text-accent"
      >
        看不清楚，換一張
      </button>
    </div>
  );
}
