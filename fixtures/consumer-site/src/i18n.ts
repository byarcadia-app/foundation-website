import type { Dictionary, FaqItem } from "@byarcadia-app/website";

// Every string the fixture shows, per Locale. The part the Package shows (`site`, `languageSwitcher`,
// `notFound`) goes to the Site config; the rest is the site's own. The app is made up.

export type SiteDictionary = Dictionary & {
  landing: { title: string; lead: string; faqTitle: string; faq: FaqItem[] };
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
    faqTitle: "Questions",
    faq: [
      {
        question: "Is Fixture App real?",
        answer: "No. It is a made-up app that exists only for tests.",
      },
      {
        question: "Where does it run?",
        answer: "Nowhere: its site is built and read by the test suite.",
      },
    ],
  },
  appStore: {
    action: "Download on the App Store",
    getApp: "Get the app",
    purchase: "One purchase, no subscription",
    price: "$4.99",
  },
  footer: {
    label: "About, legal and contact",
    about: "About",
    privacy: "Privacy Policy",
    terms: "Terms",
    contact: "Contact",
  },
  legal: { lastUpdated: "Last updated" },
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
    faqTitle: "Fragen",
    faq: [
      {
        question: "Gibt es Fixture App wirklich?",
        answer: "Nein. Die App ist erfunden und existiert nur für Tests.",
      },
      {
        question: "Wo läuft sie?",
        answer: "Nirgends: Ihre Website baut und liest nur die Testsuite.",
      },
    ],
  },
  appStore: {
    action: "Laden im App Store",
    getApp: "App laden",
    purchase: "Einmal kaufen, kein Abo",
    price: "4,99 €",
  },
  footer: {
    label: "Über uns, Rechtliches und Kontakt",
    about: "Über uns",
    privacy: "Datenschutz",
    terms: "Nutzungsbedingungen",
    contact: "Kontakt",
  },
  legal: {
    lastUpdated: "Zuletzt aktualisiert",
    bindingNotice: {
      text: "Dies ist eine Übersetzung. Verbindlich ist die {{link}}.",
      link: "englische Fassung",
    },
  },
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
    faqTitle: "Pytania",
    faq: [
      {
        question: "Czy Fixture App istnieje?",
        answer: "Nie. To zmyślona aplikacja, która istnieje tylko na potrzeby testów.",
      },
      {
        question: "Gdzie działa?",
        answer: "Nigdzie: jej stronę buduje i czyta tylko zestaw testów.",
      },
    ],
  },
  appStore: {
    action: "Pobierz z App Store",
    getApp: "Pobierz aplikację",
    purchase: "Jednorazowy zakup, bez subskrypcji",
    price: "19,99 zł",
  },
  footer: {
    label: "O nas, prawo i kontakt",
    about: "O nas",
    privacy: "Polityka prywatności",
    terms: "Regulamin",
    contact: "Kontakt",
  },
  legal: {
    lastUpdated: "Ostatnia aktualizacja",
    bindingNotice: { text: "To tłumaczenie. Wiążąca jest {{link}}.", link: "wersja angielska" },
  },
};

const dictionaries: Record<string, SiteDictionary> = { en, de, pl };

/** The dictionary of `locale`, from `Astro.currentLocale`; the default Locale's for any other. */
export const dictionaryOf = (locale: string | undefined): SiteDictionary =>
  dictionaries[locale ?? "en"] ?? en;
