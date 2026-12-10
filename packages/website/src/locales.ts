// The Locales of a site: `en` lives at the root, every other Locale under `/<locale>/`. The list comes
// from the Site config, so each helper that needs it takes it.

/** The Locale at the root, and the version `x-default` points at. */
export const defaultLocale = "en";

/** A Locale's code, such as `de`. */
export type Locale = string;

/** A link to one language version of a page, as `@astrojs/sitemap` writes it. */
export type LanguageLink = { lang: string; url: string };

/**
 * A page's language versions plus `x-default`, the version for a visitor in any other language: the
 * default Locale's. Unchanged when the page has no version in the default Locale.
 */
export const withXDefault = (links: readonly LanguageLink[]): LanguageLink[] => {
  const fallback = links.find(({ lang }) => lang === defaultLocale);
  return fallback ? [...links, { lang: "x-default", url: fallback.url }] : [...links];
};

/**
 * The language links the sitemap gives a page, which match its head: its Twins plus `x-default`, or
 * none when it has no Twin or no version in the default Locale.
 */
export const sitemapLinks = (links: readonly LanguageLink[]): LanguageLink[] | undefined =>
  links.length > 1 && links.some(({ lang }) => lang === defaultLocale)
    ? withXDefault(links)
    : undefined;

/** The URL path of `path` (without Locale prefix, such as `privacy`) in `locale`, with trailing slash. */
export const localeUrl = (locale: Locale, path: string): string => {
  const clean = path.split("/").filter(Boolean).join("/");
  const prefix = locale === defaultLocale ? "" : `/${locale}`;
  return clean === "" ? `${prefix}/` : `${prefix}/${clean}/`;
};

/** The Locale of the page being rendered, from `Astro.currentLocale`. */
export const toLocale = (value: string | undefined, locales: readonly Locale[]): Locale =>
  value !== undefined && locales.includes(value) ? value : defaultLocale;

/** The Locale a URL pathname belongs to, and the path within it: `/de/privacy/` → `de`, `privacy`. */
export const splitPathname = (
  pathname: string,
  locales: readonly Locale[],
): { locale: Locale; path: string } => {
  const [first, ...rest] = pathname.split("/").filter(Boolean);
  if (first !== undefined && first !== defaultLocale && locales.includes(first)) {
    return { locale: first, path: rest.join("/") };
  }
  return { locale: defaultLocale, path: [first, ...rest].filter(Boolean).join("/") };
};
