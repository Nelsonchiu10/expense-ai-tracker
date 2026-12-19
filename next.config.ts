import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 開發圖示會擋到底部導覽列；關掉後錯誤訊息仍會顯示
  devIndicators: false,
  images: {
    // 大頭照放在 Vercel Blob
    remotePatterns: [new URL("https://*.public.blob.vercel-storage.com/avatars/**")],
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
