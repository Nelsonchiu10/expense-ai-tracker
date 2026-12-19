import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, LXGW_WenKai_TC, Noto_Sans_TC } from "next/font/google";
import "./globals.css";

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

// 中文字體檔很多，不預先載入，瀏覽器只會下載用到的部分
const notoSansTC = Noto_Sans_TC({
  variable: "--font-noto-tc",
  preload: false,
});

const wenkai = LXGW_WenKai_TC({
  variable: "--font-wenkai",
  weight: ["400", "700"],
  preload: false,
});

export const metadata: Metadata = {
  title: "AI 記帳本",
  description: "輸入一段文字，AI 自動幫你記帳",
};

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f1f4f9" },
    { media: "(prefers-color-scheme: dark)", color: "#1a2138" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="zh-Hant"
      className={`${plexMono.variable} ${notoSansTC.variable} ${wenkai.variable} h-full antialiased`}
    >
      <body className="h-full">{children}</body>
    </html>
  );
}
