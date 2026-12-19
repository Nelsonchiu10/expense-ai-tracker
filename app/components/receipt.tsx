import type { ReactNode } from "react";

// 一張撕下來的收據；copies 會在後面墊上粉紅和黃色的複寫聯
export function Receipt({
  children,
  copies = false,
}: {
  children: ReactNode;
  copies?: boolean;
}) {
  return (
    <div className="receipt-shadow relative isolate">
      {copies && (
        <>
          <div
            aria-hidden
            className="torn absolute inset-0 -z-10 translate-y-3 rotate-[0.9deg] bg-copy-yellow"
          />
          <div
            aria-hidden
            className="torn absolute inset-0 -z-10 translate-y-1.5 -rotate-[0.7deg] bg-copy-pink"
          />
        </>
      )}
      <div className="torn bg-surface pb-6">{children}</div>
    </div>
  );
}

export function TearLine() {
  return (
    <div aria-hidden className="mx-5 border-t border-dashed border-foreground/25" />
  );
}
