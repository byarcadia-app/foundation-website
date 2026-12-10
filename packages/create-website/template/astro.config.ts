import { website } from "@byarcadia-app/website";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

import { siteConfig } from "./src/site.config.ts";

// The integration owns `site`, `i18n` and `trailingSlash`: the site gives it its Site config and the
// layout its injected pages render in, and never sets those three itself.
export default defineConfig({
  output: "static",
  integrations: [website({ config: siteConfig, layout: "./src/layouts/layout.astro" })],
  vite: {
    plugins: [tailwindcss()],
  },
});
