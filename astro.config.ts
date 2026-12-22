import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import { satteri } from "@astrojs/markdown-satteri";
import projectSections from "./src/lib/project-sections";

// GitHub Pages: the deploy workflow passes the origin and base path reported by
// actions/configure-pages, so one build works both at github.io/portfolio and on a
// custom domain served from the root. Locally the site runs from "/".
const site = process.env.SITE_URL || "https://aakashk.is-a.dev";
const base = process.env.BASE_PATH || "/";

export default defineConfig({
  site,
  base,
  integrations: [sitemap()],
  // Project pages are fetched the moment a link is hovered, so they open instantly
  prefetch: { prefetchAll: false, defaultStrategy: "hover" },
  markdown: {
    // Code in notes is coloured through CSS variables (see notes.css), so it
    // follows the phosphor palette in both themes
    shikiConfig: { theme: "css-variables" },
    // Project write-ups become the sectioned layout of the project page.
    // Quotes are left exactly as written.
    processor: satteri({
      hastPlugins: [projectSections],
      features: { smartPunctuation: false },
    }),
  },
  devToolbar: { enabled: false },
  vite: {
    build: {
      // Astro targets "esnext", which lets the CSS minifier strip vendor prefixes.
      // Keep them for Safari 16-17, which only blurs the glass panels through
      // -webkit-backdrop-filter.
      cssTarget: ["chrome111", "edge111", "firefox114", "safari16.4", "ios16.4"],
    },
  },
});
