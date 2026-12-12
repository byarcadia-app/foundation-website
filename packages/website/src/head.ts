import type { Locale } from "./locales.ts";
import type { Alternate } from "./routes.ts";
import type { SiteConfig } from "./site-config.ts";

/** What a page tells `<Metadata>` about itself. */
export type PageMeta = {
  /** The page's own title; the template adds the site name. Without it the site's default title shows. */
  title?: string | undefined;
  /** The page's description. Without it the Locale's site description shows. */
  description?: string | undefined;
  /** A Guide's ISO dates. They make the page an Open Graph article, whose title carries no site name. */
  article?: { publishedTime: string; modifiedTime: string } | undefined;
  /** A page that is no search result, such as a 404: no canonical, no hreflang, `robots: noindex`. */
  noindex?: boolean | undefined;
};

/** Every value the head of one page carries. */
export type Head = {
  title: string;
  description: string;
  /** The page's own absolute URL, or `undefined` on a noindex page. */
  canonical: string | undefined;
  alternates: Alternate[];
  openGraph: {
    type: "website" | "article";
    locale: string;
    alternateLocales: string[];
    image: string;
    imageAlt: string;
  };
  article: PageMeta["article"];
  themeColors: SiteConfig["themeColors"];
  /** The Smart App Banner's `content`. */
  appleItunesApp: string;
  searchConsoleVerification: string | undefined;
  bingVerification: string | undefined;
};

/** The Open Graph image of `locale`, which every page of the Locale shares: `public/og/<locale>.png`. */
export const ogImageUrl = (site: string, locale: Locale): string =>
  new URL(`/og/${locale}.png`, site).href;

/**
 * The head of the page at `pathname` in `locale`. `alternates` are its hreflang links, which the
 * routes give; a noindex page drops them.
 */
export const buildHead = ({
  config,
  locale,
  pathname,
  alternates,
  page,
}: {
  config: SiteConfig;
  locale: Locale;
  pathname: string;
  alternates: readonly Alternate[];
  page: PageMeta;
}): Head => {
  const entry = config.locales[locale];
  if (entry === undefined) {
    throw new Error(`The Site config has no Locale ${locale}`);
  }
  const { site } = entry.dictionary;
  const noindex = page.noindex ?? false;
  const links = noindex ? [] : [...alternates];

  // A Guide's title is the search question it answers: a site name after it would push it past what a
  // result shows.
  let title = site.title.default;
  if (page.title !== undefined) {
    title = page.article ? page.title : site.title.template.replace("%s", () => page.title ?? "");
  }

  const alternateLocales = links
    .map(({ hreflang }) => config.locales[hreflang]?.openGraphLocale)
    .filter((value): value is string => value !== undefined && value !== entry.openGraphLocale);

  return {
    title,
    description: page.description ?? site.description,
    canonical: noindex ? undefined : new URL(pathname, config.url).href,
    alternates: links,
    openGraph: {
      type: page.article ? "article" : "website",
      locale: entry.openGraphLocale,
      alternateLocales,
      image: ogImageUrl(config.url, locale),
      imageAlt: site.imageAlt,
    },
    article: page.article,
    themeColors: config.themeColors,
    appleItunesApp: `app-id=${config.appStoreId}`,
    searchConsoleVerification: config.searchConsoleVerification,
    bingVerification: config.bingVerification,
  };
};
