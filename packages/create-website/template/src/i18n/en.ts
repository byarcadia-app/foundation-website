import type { SiteDictionary } from "./dictionary.ts";

// The English dictionary. Its copy is a placeholder until the copy grill: the developer approves the
// English first, and every other Locale is then written natively from its meaning.
export const en: SiteDictionary = {
  site: {
    title: {
      default: "%%APP_NAME%% for iPhone",
      template: "%s — %%APP_NAME%%",
    },
    description: "%%APP_NAME%% is an iPhone app by byArcadia.",
    imageAlt: "%%APP_NAME%%",
  },
  languageSwitcher: { label: "Language" },
  notFound: {
    title: "Page not found",
    text: "This page does not exist, or it moved.",
    back: "Go to the home page",
  },
  appStore: {
    action: "Download on the App Store",
    getApp: "Get the app",
  },
  footer: {
    label: "About, legal and contact",
    about: "About",
    privacy: "Privacy Policy",
    terms: "Terms",
    contact: "Contact",
  },
  legal: { lastUpdated: "Last updated" },
  guides: {
    title: "Guides",
    lead: "Questions %%APP_NAME%% helps with, answered with sources.",
    published: "Published",
    updated: "Updated",
    related: "Related Guides",
    all: "All Guides",
    feed: "RSS feed",
    empty: "There are no Guides in this language yet.",
    cta: "Get %%APP_NAME%% on your iPhone.",
  },
  landing: {
    hero: {
      title: "%%APP_NAME%%",
      lead: "The copy grill writes who the app is for and the moment it serves.",
    },
    faq: {
      title: "Questions",
      items: [
        {
          question: "What is %%APP_NAME%%?",
          answer: "An iPhone app by %%MAKER_NAME%%.",
        },
        { question: "Where do I get it?", answer: "On the App Store, for iPhone." },
      ],
    },
    guides: "Guides",
    close: "Made by %%MAKER_NAME%%, published by byArcadia.",
  },
};
