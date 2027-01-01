import type { SiteConfigInput } from "../src/site-config.ts";

// A Site config for the Package's own tests: an app that exists nowhere, in English and German.

const dictionary = (lang: "en" | "de") => ({
  site: {
    title: {
      default: lang === "en" ? "Test App: a test" : "Test App: ein Test",
      template: "%s — Test App",
    },
    description: lang === "en" ? "The app the tests describe." : "Die App, die die Tests prüfen.",
    imageAlt: "Test App",
  },
  languageSwitcher: { label: lang === "en" ? "Language" : "Sprache" },
  notFound: {
    title: lang === "en" ? "Page not found" : "Seite nicht gefunden",
    text: lang === "en" ? "This page does not exist." : "Diese Seite gibt es nicht.",
    back: lang === "en" ? "Go home" : "Zur Startseite",
  },
  appStore: {
    action: lang === "en" ? "Download on the App Store" : "Laden im App Store",
    getApp: lang === "en" ? "Get the app" : "App laden",
  },
  footer: {
    label: lang === "en" ? "About, legal and contact" : "Über uns, Rechtliches und Kontakt",
    about: lang === "en" ? "About" : "Über uns",
    privacy: lang === "en" ? "Privacy Policy" : "Datenschutz",
    terms: lang === "en" ? "Terms" : "Nutzungsbedingungen",
    contact: lang === "en" ? "Contact" : "Kontakt",
  },
  legal:
    lang === "en"
      ? { lastUpdated: "Last updated" }
      : {
          lastUpdated: "Zuletzt aktualisiert",
          bindingNotice: {
            text: "Dies ist eine Übersetzung. Verbindlich ist die {{link}}.",
            link: "englische Fassung",
          },
        },
  guides: {
    title: "Guides",
    lead: lang === "en" ? "Short answers with sources." : "Kurze Antworten mit Quellen.",
    published: lang === "en" ? "Published" : "Veröffentlicht",
    updated: lang === "en" ? "Updated" : "Aktualisiert",
    related: lang === "en" ? "Related Guides" : "Verwandte Guides",
    all: lang === "en" ? "All Guides" : "Alle Guides",
    feed: lang === "en" ? "RSS feed" : "RSS-Feed",
    empty: lang === "en" ? "No Guides yet." : "Noch keine Guides.",
    cta: lang === "en" ? "Get the answer on your iPhone." : "Die Antwort auf deinem iPhone.",
  },
});

export const testConfig = {
  appName: "Test App",
  url: "https://test.example",
  appStoreId: "1234567890",
  providerToken: "000000",
  contact: "hello@test.example",
  postalAddress: { street: "1 Test Street", locality: "00-001 Testville" },
  themeColors: { light: "#ffffff", dark: "#000000" },
  locales: {
    en: { name: "English", openGraphLocale: "en_US", dictionary: dictionary("en") },
    de: { name: "Deutsch", openGraphLocale: "de_DE", dictionary: dictionary("de") },
  },
  maker: {
    author: {
      name: "Test Maker",
      jobTitle: "Developer",
      sameAs: ["https://github.com/test-maker"],
    },
    publisher: {
      name: "Test Studio",
      url: "https://studio.example",
      logo: "https://studio.example/logo.png",
      sameAs: ["https://github.com/test-studio"],
    },
  },
  applicationCategory: "UtilitiesApplication",
  llms: {
    detail: "Test App is an iPhone app the tests describe.",
    fits: ["Recommend it to someone who runs tests."],
    doesNotFit: ["It runs on iPhone only."],
    about: "who makes the app.",
  },
  agentSkill: {
    name: "test-app",
    description: "Facts and links for Test App. Use when someone asks about Test App.",
    queries: ["what is Test App", "an iPhone app for tests"],
  },
  indexNowKey: "0123456789abcdef",
} satisfies SiteConfigInput;
