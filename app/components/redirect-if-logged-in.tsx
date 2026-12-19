import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/session";

async function Check() {
  if (await getCurrentUser()) redirect("/");
  return null;
}

export function RedirectIfLoggedIn() {
  return (
    <Suspense>
      <Check />
    </Suspense>
  );
}
