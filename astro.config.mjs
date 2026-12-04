import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

const defaultSiteUrl = "https://nicolasmantillamolina.vercel.app";
const rawSiteUrl = process.env.SITE_URL?.trim();
const siteUrl = rawSiteUrl && URL.canParse(rawSiteUrl) ? rawSiteUrl : defaultSiteUrl;

export default defineConfig({
  site: siteUrl,
  output: "static",
  server: {
    host: "0.0.0.0",
    port: 3000,
  },
  i18n: {
    defaultLocale: "en",
    locales: ["en", "es"],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  integrations: [
    sitemap({
      i18n: {
        defaultLocale: "en",
        locales: {
          en: "en",
          es: "es",
        },
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    server: {
      allowedHosts: true,
    },
  },
});
