import type { Dictionary, FaqItem } from "@byarcadia-app/website";

/**
 * Every string one Locale shows. The Package reads its part (`site`, `languageSwitcher`, `notFound`,
 * `appStore`, `footer`, `legal`, `guides`) from the Site config; `landing` is the site's own.
 */
export type SiteDictionary = Dictionary & {
  landing: {
    hero: { title: string; lead: string };
    faq: { title: string; items: FaqItem[] };
    guides: string;
    close: string;
  };
};
