import { config, pages } from "virtual:@byarcadia-app/website/config";

import { toLocale } from "./locales.ts";
import type { Locale } from "./locales.ts";
import { createRoutes } from "./routes.ts";
import type { Routes } from "./routes.ts";
import type { Dictionary, SiteConfig } from "./site-config.ts";

// The Site config and the site's pages as the components read them, from the integration's Vite plugin.

export const siteConfig: SiteConfig = config;

/** The site's Locales, in the Site config's order. */
export const locales: readonly Locale[] = Object.keys(config.locales);

export const routes: Routes = createRoutes(pages, config.url, locales);

/** The Locale of the page being rendered, from `Astro.currentLocale`. */
export const currentLocale = (astroLocale: string | undefined): Locale =>
  toLocale(astroLocale, locales);

/** The name and the Package's strings of `locale`. */
export const localeEntry = (
  locale: Locale,
): { name: string; openGraphLocale: string; dictionary: Dictionary } => {
  const entry = config.locales[locale];
  if (entry === undefined) {
    throw new Error(`The Site config has no Locale ${locale}`);
  }
  return entry;
};
