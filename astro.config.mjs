import { defineConfig } from "astro/config";

import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";

// https://astro.build/config
export default defineConfig({
  // canonical URL・OGP・サイトマップの絶対 URL に使う
  site: "https://10tera.dev",
  integrations: [react(), sitemap()],
  image: {
    // 記事のサムネイル（OGP 画像）をビルド時にダウンロードして最適化する。
    // 記事のリストは自分で管理しているので、https の画像は許可する
    remotePatterns: [{ protocol: "https" }],
  },
});
