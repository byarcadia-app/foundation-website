import { relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

import { defaultLocale } from "../locales.ts";
import type { Locale } from "../locales.ts";
import type { Page } from "../routes.ts";
import { listGuideIds, readGuideLastmods } from "./files.ts";
import { emptyGuidesIndexes, guidesFolder, guidesPath, toGuidePages } from "./paths.ts";

// What the integration does for the Guides, in one place: the routes it injects, the pages it adds to
// the site's list, and what it tells the sitemap.

/** The Guides as the integration's hooks see them. */
export type GuidesArea = {
  /** The routes of every Locale: its Guide pages, its Guides index and its feed. */
  routes: Array<{ pattern: string; entrypoint: string }>;
  /**
   * The site's pages with the Guides' own: each Guide, and the index of each Locale that has one. A
   * dynamic route has no path when routes resolve, and an empty Locale's index is no page to link.
   */
  withGuidePages: (pages: readonly Page[]) => Page[];
  /** Reads the Guide files again; true when the list changed. */
  relist: () => boolean;
  /** Whether `file`, an absolute path, is a Guide file or folder. */
  isGuideFile: (file: string) => boolean;
  /** Whether the sitemap lists the absolute URL `url`: an empty Locale's index is noindex. */
  inSitemap: (url: string) => boolean;
  /** The `lastmod` of a Guide's absolute URL, once the build wrote its page. */
  lastmod: (url: string) => string | undefined;
  /** Reads the date of every built Guide from the build output at `dir`. */
  readLastmods: (dir: URL) => void;
};

const packageFile = (path: string): string => fileURLToPath(new URL(path, import.meta.url));

export const guidesArea = ({
  root,
  locales,
  site,
}: {
  /** The site's root. */
  root: URL;
  locales: readonly Locale[];
  /** The site's origin. */
  site: string;
}): GuidesArea => {
  const dir = fileURLToPath(new URL(`${guidesFolder}/`, root));
  let pages = toGuidePages(listGuideIds(dir), locales);
  let lastmods = new Map<string, string>();

  const routes = locales.flatMap((locale) => {
    const prefix = locale === defaultLocale ? "" : `/${locale}`;
    return [
      {
        pattern: `${prefix}/guides`,
        entrypoint: packageFile("../components/guides-index-route.astro"),
      },
      {
        pattern: `${prefix}/guides/[slug]`,
        entrypoint: packageFile("../components/guide-route.astro"),
      },
      { pattern: `${prefix}/guides/rss.xml`, entrypoint: packageFile("./rss.xml.js") },
    ];
  });

  return {
    routes,
    withGuidePages: (sitePages) => [
      ...sitePages.filter(({ path }) => path !== guidesPath),
      ...pages,
    ],
    relist: () => {
      const next = toGuidePages(listGuideIds(dir), locales);
      const changed = JSON.stringify(next) !== JSON.stringify(pages);
      pages = next;
      return changed;
    },
    isGuideFile: (file) => !relative(dir, file).startsWith(`..${sep}`),
    inSitemap: (url) =>
      !emptyGuidesIndexes(pages, locales).some((path) => new URL(path, site).href === url),
    lastmod: (url) => lastmods.get(url),
    readLastmods: (output) => {
      lastmods = readGuideLastmods(fileURLToPath(output), pages, site);
    },
  };
};
