import { website } from "@byarcadia-app/website";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

import { siteConfig } from "./src/site.config.ts";

// The integration owns `site`, `i18n` and `trailingSlash`: the site gives it its Site config and the
// layout its injected pages render in, and never sets those three itself. Once the site has its own
// look for them, `guidePage` and `guidesIndex` name its components for the Guide page's article and the
// Guides index's content, such as `guidePage: "./src/components/guide-page.astro"`, and `legalPage`
// and `aboutPage` name its components for the article of a Legal page and of the About page.
export default defineConfig({
  output: "static",
  integrations: [website({ config: siteConfig, layout: "./src/layouts/layout.astro" })],
  vite: {
    plugins: [tailwindcss()],
  },
});
