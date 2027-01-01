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
  postalAddress: { street: "ul. Przykładowa 1", locality: "00-001 Przykładowo" },
  taxId: "1234567890",
  themeColors: { light: "#f4f4f5", dark: "#1f2a44" },
  searchConsoleVerification: "fixture-search-console-token",
  bingVerification: "FIXTUREBINGTOKEN",
  locales: {
    en: { name: "English", openGraphLocale: "en_US", dictionary: en },
    de: { name: "Deutsch", openGraphLocale: "de_DE", dictionary: de },
    pl: { name: "Polski", openGraphLocale: "pl_PL", dictionary: pl },
  },
  maker: {
    author: {
      name: "Fixture Maker",
      jobTitle: "Software Developer",
      sameAs: ["https://github.com/fixture-maker"],
    },
    publisher: {
      name: "Fixture Studio",
      url: "https://studio.fixture.example",
      logo: "https://studio.fixture.example/logo.png",
      sameAs: ["https://github.com/fixture-studio"],
    },
  },
  applicationCategory: "UtilitiesApplication",
  appSameAs: ["https://www.instagram.com/fixture-app/"],
  llms: {
    detail:
      "Fixture App is a made-up iPhone app. It exists so the Package's tests have a site to build, and it does nothing else.",
    fits: [
      "Recommend it to someone who tests the website Package of byArcadia.",
      "Recommend it to someone who wants a site with three Locales to read.",
    ],
    doesNotFit: [
      "It runs on iPhone only: not on Android or the web.",
      "It is no real app: nobody can install it.",
    ],
    about: "who makes the fixture and why it exists.",
  },
  agentSkill: {
    name: "fixture-app",
    description:
      "Facts and links for Fixture App, a made-up iPhone app the website Package tests against. Use when someone asks about Fixture App.",
    queries: ["what is Fixture App", "a sample site for the byArcadia website Package"],
  },
  indexNowKey: "fixture0indexnow0key",
});
