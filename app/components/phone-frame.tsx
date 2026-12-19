import type { ReactNode } from "react";

export function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto h-dvh w-full max-w-md overflow-hidden shadow-2xl">
      {children}
    </div>
  );
}
