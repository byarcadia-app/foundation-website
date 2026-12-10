import { localeUrl } from "../locales.ts";
import type { Locale } from "../locales.ts";
import type { Page } from "../routes.ts";

// A Guide is one Markdown file at `src/content/guides/<locale>/<slug>.md`, and its collection id is
// `<locale>/<slug>`. These helpers turn ids into the pages and URLs the site knows.

/** The folder of the Guides, relative to the site's root. */
export const guidesFolder = "src/content/guides";

/** The path of the Guides index within a Locale. */
export const guidesPath = "guides";

/** The path of the Guide `slug` within its Locale. */
export const guidePath = (slug: string): string => `${guidesPath}/${slug}`;

/** The URL path of the RSS feed of `locale`'s Guides, such as `/de/guides/rss.xml`. */
export const feedUrl = (locale: Locale): string => `${localeUrl(locale, guidesPath)}rss.xml`;

/** The slug of the Guide at a page's path within its Locale, such as `guides/a` → `a`. */
export const guideSlug = (path: string): string | undefined => /^guides\/([^/]+)$/.exec(path)?.[1];

// A slug is a URL segment and a file name at once: lowercase words joined by hyphens, so the
// collection's id and the file name never differ.
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** The Locale folder and the slug of a collection id such as `de/golden-hour`. */
export const splitGuideId = (
  id: string,
  locales: readonly Locale[],
): { locale: Locale; slug: string } => {
  const [locale, slug, ...rest] = id.split("/");
  if (
    locale === undefined ||
    !locales.includes(locale) ||
    slug === undefined ||
    !slugPattern.test(slug) ||
    slug === "index" ||
    rest.length > 0
  ) {
    throw new Error(
      `The Guide ${guidesFolder}/${id}.md is not at ${guidesFolder}/<locale>/<slug>.md, with a Locale of the Site config and a slug of lowercase words joined by hyphens, other than index.`,
    );
  }
  return { locale, slug };
};

/**
 * The pages of the Guides: each Guide, and the Guides index of each Locale that has one. A Locale with
 * no Guide has no index among them, so no Twin link and no hreflang points at its index.
 */
export const toGuidePages = (ids: readonly string[], locales: readonly Locale[]): Page[] => {
  const guides = ids.map((id) => splitGuideId(id, locales));
  return locales.flatMap((locale) => {
    const slugs = guides.filter((guide) => guide.locale === locale).map(({ slug }) => slug);
    return slugs.length === 0
      ? []
      : [
          { locale, path: guidesPath },
          ...slugs.toSorted().map((slug) => ({ locale, path: guidePath(slug) })),
        ];
  });
};

/** The Guides indexes of the Locales with no Guide, as URL paths: they carry noindex. */
export const emptyGuidesIndexes = (pages: readonly Page[], locales: readonly Locale[]): string[] =>
  locales
    .filter((locale) => !pages.some((page) => page.locale === locale && page.path === guidesPath))
    .map((locale) => localeUrl(locale, guidesPath));
