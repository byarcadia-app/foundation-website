import { website } from "@byarcadia-app/website";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

import { siteConfig } from "./src/site.config.ts";

// `FIXTURE_GUIDES=package` builds the Guide page and the Guides index from the Package's own
// components, so the suite judges those as well as the fixture's.
const ownGuides = process.env.FIXTURE_GUIDES !== "package";

// The integration owns `site`, `i18n` and `trailingSlash`: the fixture gives it its Site config, the
// layout its injected pages render in, and its own Guide page article and Guides index content.
export default defineConfig({
  output: "static",
  integrations: [
    website({
      config: siteConfig,
      layout: "./src/layouts/layout.astro",
      ...(ownGuides && {
        guidePage: "./src/components/guide-page.astro",
        guidesIndex: "./src/components/guides-index.astro",
      }),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
