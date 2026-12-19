import type { Metadata } from "next";
import { Landing } from "../components/landing/landing";
import { RedirectIfLoggedIn } from "../components/redirect-if-logged-in";

export const metadata: Metadata = { title: "登入｜AI 記帳本" };

export default function LoginPage() {
  return (
    <>
      <RedirectIfLoggedIn />
      <Landing />
    </>
  );
}
