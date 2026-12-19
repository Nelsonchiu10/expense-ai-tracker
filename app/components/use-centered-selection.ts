import { useEffect, useRef } from "react";

// 讓橫向捲動列中選到的按鈕保持在中間；換到另一組（例如換月份）時直接跳過去，不播放動畫
export function useCenteredSelection(selected: string, group: string) {
  const stripRef = useRef<HTMLDivElement>(null);
  const shownGroup = useRef<string | null>(null);

  useEffect(() => {
    const strip = stripRef.current;
    const item = strip?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!strip || !item) return;
    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    strip.scrollTo({
      left: item.offsetLeft - (strip.clientWidth - item.offsetWidth) / 2,
      behavior: shownGroup.current === group && !reduceMotion ? "smooth" : "instant",
    });
    shownGroup.current = group;
  }, [selected, group]);

  return stripRef;
}
