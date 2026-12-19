"use client";

import { useEffect, useRef, useState } from "react";
import { CATEGORIES } from "@/lib/expense-schema";
import { AuthSheet, type AuthMode } from "../auth-sheet";
import { CategoryIcon } from "../category-icon";
import { CategoryStats } from "../category-stats";
import { ExpenseLine } from "../expense-line";
import { CharacterSeal } from "../seal";
import { Demo } from "./demo";
import { COPIES, SAMPLE_MONTH } from "./sample-data";

// break-keep：中文只在標點後換行，不會把詞拆開
const HEADING =
  "font-hand text-[clamp(2.25rem,11.5vw,3rem)] leading-[1.2] font-bold break-keep";
const BODY = "mt-4 text-[1.0625rem] leading-[1.8]";

// 三聯單的三種紙色
const COPY_STYLES = [
  "bg-copy-yellow rotate-3",
  "bg-copy-pink -rotate-2 -mt-3",
  "bg-surface rotate-1 -mt-3",
];

export function Landing({ openRegister = false }: { openRegister?: boolean }) {
  const [mode, setMode] = useState<AuthMode>(openRegister ? "register" : "login");
  const sheetRef = useRef<HTMLDialogElement>(null);

  function showSheet() {
    const sheet = sheetRef.current;
    if (!sheet || sheet.open) return;
    sheet.showModal();
    sheet.querySelector("input")?.focus();
  }

  // 直接打開 /register 的人就是要註冊，不用再按一次
  useEffect(() => {
    if (openRegister) showSheet();
  }, [openRegister]);

  function open(next: AuthMode) {
    setMode(next);
    showSheet();
  }

  return (
    // 和記帳本一樣以手機版面為主，大螢幕上置中
    <div className="desk mx-auto max-w-md overflow-x-clip shadow-2xl">
      <header className="px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-20">
        <div className="flex items-center gap-2.5">
          <CharacterSeal text="帳" size={32} />
          <p className="font-medium">AI 記帳本</p>
        </div>
        <h1 className="mt-8 font-hand text-[clamp(3.25rem,17.5vw,4.75rem)] leading-[1.12] font-bold tracking-tight">
          寫一句話，
          <br />
          就記好帳
        </h1>
        <p className={`${BODY} mb-6 text-muted`}>
          把今天花了什麼寫下來，AI 會拆成一筆一筆，記進你們共用的帳本。
        </p>
        <Demo />
      </header>

      <main>
        <section className="px-5 pt-6 pb-24">
          <h2 className={HEADING}>一本帳，大家一起記</h2>
          <p className={`${BODY} text-muted`}>
            像三聯單一樣，每個人手上都有同一份。每一筆都蓋著記帳人的章，月底不用再互相問。
          </p>
          <ul className="receipt-shadow mt-10">
            {COPIES.map((copy, index) => (
              <li
                key={copy.description}
                className={`torn pt-3 pb-5 ${COPY_STYLES[index]}`}
              >
                <ExpenseLine {...copy} />
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-night px-5 pt-20 pb-24 text-white">
          <h2 className={HEADING}>錢花去哪，一眼看完</h2>
          <p className={`${BODY} mb-10 text-white/75`}>
            每個項目花了多少，從最多排到最少。可以看這個月、上個月，也可以看一整年。
          </p>
          <div className="text-foreground">
            <CategoryStats expenses={SAMPLE_MONTH} emptyText="" />
          </div>
        </section>

        <section className="px-5 pt-20 pb-24">
          <h2 className={HEADING}>不用選分類</h2>
          <p className={`${BODY} text-muted`}>
            寫「牛肉麵」就是餐飲，寫「高鐵票」就是交通。九個分類，AI 幫你歸好。
          </p>
          <ul className="mt-10 grid grid-cols-3 gap-px overflow-hidden rounded-2xl bg-line shadow-[0_12px_24px_-8px_rgb(var(--paper-shadow)/0.18)]">
            {CATEGORIES.map((category) => (
              <li
                key={category}
                className="flex flex-col items-center gap-3 bg-surface py-7"
              >
                <CategoryIcon category={category} className="size-9 text-accent" />
                <span className="text-[0.9375rem]">{category}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="flex flex-col items-center px-5 pt-6 pb-28 text-center">
          <CharacterSeal
            text="帳"
            size={96}
            className="-rotate-6 shadow-[0_14px_28px_-6px_rgb(201_48_30/0.45)]"
          />
          <h2 className={`${HEADING} mt-9`}>今天花了什麼？</h2>
          <p className={`${BODY} text-muted`}>
            跟帳本的成員拿驗證碼，
            <br />
            註冊後就能開始一起記。
          </p>
        </section>
      </main>

      {/* 固定在底部，單手就按得到 */}
      <div className="sticky bottom-0 z-20 grid grid-cols-[1fr_2fr] gap-3 border-t border-line bg-surface/90 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-[1.0625rem] font-medium backdrop-blur-lg">
        <button
          type="button"
          onClick={() => open("login")}
          className="min-h-13 rounded-2xl border border-foreground/25 active:bg-track"
        >
          登入
        </button>
        <button
          type="button"
          onClick={() => open("register")}
          className="min-h-13 rounded-2xl bg-seal-fill text-white active:brightness-90"
        >
          註冊帳號
        </button>
      </div>

      <AuthSheet ref={sheetRef} mode={mode} onModeChange={setMode} />
    </div>
  );
}
