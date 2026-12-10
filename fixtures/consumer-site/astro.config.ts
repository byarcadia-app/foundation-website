import { website } from "@byarcadia-app/website";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

import { siteConfig } from "./src/site.config.ts";

// The integration owns `site`, `i18n` and `trailingSlash`: the fixture gives it its Site config, the
// layout its injected pages render in, and its own Guide page article and Guides index content.
export default defineConfig({
  output: "static",
  integrations: [
    website({
      config: siteConfig,
      layout: "./src/layouts/layout.astro",
      guidePage: "./src/components/guide-page.astro",
      guidesIndex: "./src/components/guides-index.astro",
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
