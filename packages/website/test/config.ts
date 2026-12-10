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
});

export const testConfig = {
  appName: "Test App",
  url: "https://test.example",
  appStoreId: "1234567890",
  providerToken: "000000",
  contact: "hello@test.example",
  themeColors: { light: "#ffffff", dark: "#000000" },
  locales: {
    en: { name: "English", openGraphLocale: "en_US", dictionary: dictionary("en") },
    de: { name: "Deutsch", openGraphLocale: "de_DE", dictionary: dictionary("de") },
  },
} satisfies SiteConfigInput;
