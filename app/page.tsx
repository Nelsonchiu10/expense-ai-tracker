import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getToday } from "@/lib/date";
import { getCurrentUser } from "@/lib/session";
import { PhoneFrame } from "./components/phone-frame";
import { TrackerApp } from "./components/tracker-app";

async function Tracker() {
  // getCurrentUser 會讓這裡在每次請求時執行，所以「今天」也會是最新的
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  // key：換帳號時重建元件，不會殘留前一個人的資料
  return <TrackerApp key={user.id} user={user} today={getToday()} />;
}

export default function Home() {
  return (
    <PhoneFrame>
      <Suspense fallback={<div className="desk h-full" />}>
        <Tracker />
      </Suspense>
    </PhoneFrame>
  );
}
