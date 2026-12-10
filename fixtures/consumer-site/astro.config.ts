import { website } from "@byarcadia-app/website";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

import { siteConfig } from "./src/site.config.ts";

// `FIXTURE_COMPONENTS=package` builds the Guide page, the Guides index, the Legal pages and the About
// page from the Package's own components, so the suite judges those as well as the fixture's.
const ownComponents = process.env.FIXTURE_COMPONENTS !== "package";

// The integration owns `site`, `i18n` and `trailingSlash`: the fixture gives it its Site config, the
// layout its injected pages render in, and its own components for the visible part of the Guide page,
// the Guides index, the Legal pages and the About page.
export default defineConfig({
  output: "static",
  integrations: [
    website({
      config: siteConfig,
      layout: "./src/layouts/layout.astro",
      ...(ownComponents && {
        guidePage: "./src/components/guide-page.astro",
        guidesIndex: "./src/components/guides-index.astro",
        legalPage: "./src/components/legal-page.astro",
        aboutPage: "./src/components/about-page.astro",
      }),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
