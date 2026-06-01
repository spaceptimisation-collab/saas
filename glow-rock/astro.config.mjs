// @ts-check
import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

// [À REMPLACER] : domaine de production réel (sert au sitemap, canonical, OG, RSS)
const SITE = "https://www.glow-rock.example";

// https://astro.build/config
export default defineConfig({
  site: SITE,
  // FR à la racine, EN sous /en/ — hreflang gérés dans le composant SEO.
  i18n: {
    defaultLocale: "fr",
    locales: ["fr", "en"],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  integrations: [
    react(),
    mdx(),
    sitemap({
      i18n: {
        defaultLocale: "fr",
        locales: { fr: "fr-FR", en: "en-US" },
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
