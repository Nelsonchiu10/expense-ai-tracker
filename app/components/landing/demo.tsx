"use client";

import { useState } from "react";
import { ExpenseLine } from "../expense-line";
import { Receipt, TearLine } from "../receipt";
import { DEMOS } from "./sample-data";

export function Demo() {
  const [selected, setSelected] = useState(0);
  const { text, lines } = DEMOS[selected];

  return (
    <div>
      <div role="group" aria-label="換一個範例" className="flex gap-2">
        {DEMOS.map((demo, index) => (
          <button
            key={demo.label}
            type="button"
            aria-pressed={index === selected}
            onClick={() => setSelected(index)}
            className={`min-h-11 flex-1 rounded-full border text-[0.9375rem] ${
              index === selected
                ? "border-transparent bg-night font-medium text-white dark:bg-foreground dark:text-night"
                : "border-foreground/20 text-muted"
            }`}
          >
            {demo.label}
          </button>
        ))}
      </div>

      {/* key：換範例時重新播放整段動畫 */}
      <div key={selected} aria-live="polite">
        <p className="ruled mt-4 min-h-24 font-hand text-[1.625rem] break-keep">
          <span className="write-in inline-block">
            {/* 不換行空格：金額不會和項目分開 */}
            {text.replaceAll(" ", "\u00a0")}
          </span>
        </p>

        {/* 出紙口 */}
        <div
          aria-hidden
          className="relative z-10 mt-7 h-3 rounded-full bg-night shadow-[inset_0_2px_3px_rgb(0_0_0/0.6)] dark:bg-black"
        />
        <div className="print-slot -mt-1.5 px-4">
          <div className="print-out">
            <Receipt>
              <p className="px-5 pt-7 pb-4 text-center text-[0.9375rem] font-medium">
                已記下 {lines.length} 筆
              </p>
              <TearLine />
              <ul className="py-2">
                {lines.map((line) => (
                  <li key={line.description}>
                    <ExpenseLine {...line} />
                  </li>
                ))}
              </ul>
            </Receipt>
          </div>
        </div>
      </div>
    </div>
  );
}
