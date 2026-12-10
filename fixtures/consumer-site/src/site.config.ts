import { defineSiteConfig } from "@byarcadia-app/website";

import { de, en, pl } from "./i18n.ts";

// The fixture's Site config: the one place its app facts live. `astro.config.ts` passes it to the
// integration and `tests/site.test.ts` checks the build against it.
export const siteConfig = defineSiteConfig({
  appName: "Fixture App",
  url: "https://fixture.example",
  appStoreId: "1000000000",
  providerToken: "100000",
  contact: "hello@fixture.example",
  themeColors: { light: "#f4f4f5", dark: "#1f2a44" },
  searchConsoleVerification: "fixture-search-console-token",
  locales: {
    en: { name: "English", openGraphLocale: "en_US", dictionary: en },
    de: { name: "Deutsch", openGraphLocale: "de_DE", dictionary: de },
    pl: { name: "Polski", openGraphLocale: "pl_PL", dictionary: pl },
  },
});
