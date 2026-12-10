import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { localeUrl } from "../locales.ts";
import type { Page } from "../routes.ts";
import { guideSlug } from "./paths.ts";

// What the integration reads of the Guides outside the content collection, which a config hook
// cannot read: the files' names when routes resolve, and each built Guide's date when the build ends.

/** The collection id of every Guide under `dir`, `<locale>/<slug>`, in path order. */
export const listGuideIds = (dir: string): string[] =>
  existsSync(dir)
    ? readdirSync(dir, { recursive: true, encoding: "utf8" })
        .map((file) => file.split("\\").join("/"))
        // The loader's glob: `<locale>/<slug>.md`. Anything else is no Guide.
        .filter((file) => /^[^/]+\/[^/]+\.md$/.test(file))
        .map((file) => file.replace(/\.md$/, ""))
        .toSorted()
    : [];

/**
 * The `lastmod` of each built Guide by its absolute URL: the `article:modified_time` its page carries,
 * so the sitemap and the page never disagree. `dir` is the build output.
 */
export const readGuideLastmods = (
  dir: string,
  pages: readonly Page[],
  site: string,
): Map<string, string> =>
  new Map(
    pages.flatMap(({ locale, path }) => {
      const url = localeUrl(locale, path);
      const file = join(dir, url, "index.html");
      if (guideSlug(path) === undefined || !existsSync(file)) {
        return [];
      }
      const modified = /<meta property="article:modified_time" content="([^"]+)"/.exec(
        readFileSync(file, "utf8"),
      )?.[1];
      return modified === undefined ? [] : [[new URL(url, site).href, modified] as const];
    }),
  );
