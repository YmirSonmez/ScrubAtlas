import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import tailwind from "@tailwindcss/vite";
export default defineConfig({
  output: "static",
  base: process.env.SITE_BASE || "/",
  site: process.env.SITE_URL || undefined,
  trailingSlash: "always",
  integrations: [mdx()],
  vite: { plugins: [tailwind()] },
});
