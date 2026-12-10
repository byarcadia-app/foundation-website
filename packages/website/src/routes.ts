import { defaultLocale, localeUrl, splitPathname } from "./locales.ts";
import type { Locale } from "./locales.ts";

/** One page that exists: its Locale and its path within it (`""` is the Landing, `privacy` a Legal page). */
export type Page = {
  locale: Locale;
  path: string;
};

/** One hreflang link of a page. */
export type Alternate = {
  hreflang: string;
  href: string;
};

/** The route helpers over the pages that exist. */
export type Routes = {
  /** The Locales that have the page at `path`, in the Site config's order. */
  localesWithPage: (path: string) => Locale[];
  /** The Twin of the page at `pathname` in `target`, or that Locale's Landing when there is none. */
  getTwinUrl: (pathname: string, target: Locale) => string;
  /**
   * The hreflang alternates of the page at `pathname`: one per Locale it exists in, plus `x-default`
   * for the default Locale. Empty when the page has no Twin or no default-Locale version.
   */
  getAlternates: (pathname: string) => Alternate[];
};

/** The pages a list of route pathnames builds, such as `/de/privacy`, each in its Locale. */
export const toPages = (pathnames: readonly string[], locales: readonly Locale[]): Page[] =>
  pathnames.map((pathname) => splitPathname(pathname, locales));

/**
 * The route helpers over the pages that exist, so the language switcher and hreflang never point at a
 * page a Locale does not have. `site` is the origin that makes an alternate absolute.
 */
export const createRoutes = (
  pages: readonly Page[],
  site: string,
  locales: readonly Locale[],
): Routes => {
  const existing = new Set(pages.map(({ locale, path }) => localeUrl(locale, path)));

  const localesWithPage = (path: string): Locale[] =>
    locales.filter((locale) => existing.has(localeUrl(locale, path)));

  const getTwinUrl = (pathname: string, target: Locale): string => {
    const { path } = splitPathname(pathname, locales);
    return existing.has(localeUrl(target, path)) ? localeUrl(target, path) : localeUrl(target, "");
  };

  const getAlternates = (pathname: string): Alternate[] => {
    const { path } = splitPathname(pathname, locales);
    const versions = localesWithPage(path);
    if (versions.length < 2 || !versions.includes(defaultLocale)) {
      return [];
    }
    const alternates = versions.map((locale) => ({
      hreflang: locale,
      href: new URL(localeUrl(locale, path), site).href,
    }));
    return [
      ...alternates,
      { hreflang: "x-default", href: new URL(localeUrl(defaultLocale, path), site).href },
    ];
  };

  return { localesWithPage, getTwinUrl, getAlternates };
};
