import { defineConfig } from "astro/config";

import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";

// https://astro.build/config
export default defineConfig({
  // canonical URL・OGP・サイトマップの絶対 URL に使う
  site: "https://10tera.dev",
  integrations: [react(), sitemap()],
});
