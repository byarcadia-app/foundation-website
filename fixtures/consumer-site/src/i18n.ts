import type { Dictionary } from "@byarcadia-app/website";

// Every string the fixture shows, per Locale. The part the Package shows (`site`, `languageSwitcher`,
// `notFound`) goes to the Site config; the rest is the site's own. The app is made up.

export type SiteDictionary = Dictionary & {
  landing: { title: string; lead: string };
  footer: { contact: string };
};

export const en: SiteDictionary = {
  site: {
    title: { default: "Fixture App: plain sample pages", template: "%s — Fixture App" },
    description: "Fixture App is a made-up iPhone app whose site the Package tests build.",
    imageAlt: "Fixture App on a dark blue ground",
  },
  languageSwitcher: { label: "Language" },
  notFound: {
    title: "Page not found",
    text: "This page does not exist, or it moved.",
    back: "Go to the home page",
  },
  landing: {
    title: "A site to test against",
    lead: "Every page here exists so the Package's suite has something to read.",
  },
  footer: { contact: "Contact" },
};

export const de: SiteDictionary = {
  site: {
    title: { default: "Fixture App: schlichte Testseiten", template: "%s — Fixture App" },
    description: "Fixture App ist eine erfundene iPhone-App, deren Website die Tests bauen.",
    imageAlt: "Fixture App auf dunkelblauem Grund",
  },
  languageSwitcher: { label: "Sprache" },
  notFound: {
    title: "Seite nicht gefunden",
    text: "Diese Seite gibt es nicht, oder sie ist umgezogen.",
    back: "Zur Startseite",
  },
  landing: {
    title: "Eine Website zum Testen",
    lead: "Jede Seite hier gibt es, damit die Tests des Pakets etwas zu lesen haben.",
  },
  footer: { contact: "Kontakt" },
};

export const pl: SiteDictionary = {
  site: {
    title: { default: "Fixture App: proste strony testowe", template: "%s — Fixture App" },
    description: "Fixture App to zmyślona aplikacja na iPhone’a, której stronę budują testy.",
    imageAlt: "Fixture App na ciemnoniebieskim tle",
  },
  languageSwitcher: { label: "Język" },
  notFound: {
    title: "Nie znaleziono strony",
    text: "Ta strona nie istnieje albo została przeniesiona.",
    back: "Przejdź na stronę główną",
  },
  landing: {
    title: "Strona do testów",
    lead: "Każda strona istnieje tu po to, by testy pakietu miały co czytać.",
  },
  footer: { contact: "Kontakt" },
};

const dictionaries: Record<string, SiteDictionary> = { en, de, pl };

/** The dictionary of `locale`, from `Astro.currentLocale`; the default Locale's for any other. */
export const dictionaryOf = (locale: string | undefined): SiteDictionary =>
  dictionaries[locale ?? "en"] ?? en;
