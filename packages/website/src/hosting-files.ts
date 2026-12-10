import { appStoreUrl, withCampaign } from "./campaigns.ts";
import { defaultLocale } from "./locales.ts";
import type { Locale } from "./locales.ts";

// The files Cloudflare Pages reads from the build output, and `robots.txt`. Each is a pure function of
// what the build wrote, so its tests need no build.

/** The campaign of the `/get` short link, which has no page type or Locale. */
export const getCampaign = "site-get";

/** The files that steer Cloudflare Pages; none is served. */
export const controlFiles: readonly string[] = ["_headers", "_redirects", "_routes.json"];

/** Cloudflare Pages counts the `include` and `exclude` rules of `_routes.json` together, up to 100. */
export const maxRoutesRules = 100;

/** `robots.txt`: the content signals say what crawlers may do with the pages, then the sitemap. */
export const robotsTxt = (site: string): string => `User-agent: *
Content-Signal: search=yes, ai-input=yes, ai-train=yes
Allow: /

Sitemap: ${new URL("sitemap-index.xml", site).href}
`;

/** `_headers`: Astro's hashed assets never change, then the site's own rules from `public/_headers`. */
export const headersFile = (siteHeaders = ""): string =>
  [`/_astro/*\n  Cache-Control: public, max-age=31536000, immutable\n`, siteHeaders.trim()]
    .filter(Boolean)
    .join("\n");

/**
 * `_redirects`: the site's own rules from `public/_redirects` first, since the first match wins, then
 * `/get`, the short link to share: a 302 to the App Store as the Campaign link `site-get`. Astro's own
 * `redirects` option writes an HTML page with a meta refresh, not a 302.
 */
export const redirectsFile = (
  { appStoreId, providerToken }: { appStoreId: string; providerToken: string },
  siteRedirects = "",
): string =>
  [
    siteRedirects.trim(),
    `/get ${withCampaign(appStoreUrl(appStoreId), providerToken, getCampaign)} 302`,
  ]
    .filter(Boolean)
    .join("\n")
    .concat("\n");

/** The source path of every rule of a `_redirects` file. */
export const redirectSources = (redirects: string): string[] =>
  redirects
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line !== "" && !line.startsWith("#"))
    .flatMap((line) => line.split(/\s+/).slice(0, 1));

/**
 * The `_routes.json` rule that covers a `_redirects` source. `_routes.json` reads only a trailing `*`,
 * so a source with a `:placeholder` or a `*` becomes its fixed part plus `*`: `/blog/:slug` → `/blog/*`.
 */
export const routeRule = (source: string): string => {
  const segments = source.split("/");
  const open = segments.findIndex((segment) => segment.startsWith(":") || segment.includes("*"));
  return open === -1 ? source : `${segments.slice(0, open).join("/")}/*`;
};

/**
 * Whether the Pages Function serves `file`: a page, or its Markdown twin. Any other Markdown, such as
 * an agent skill's `SKILL.md`, is a static file.
 */
export const isPage = (file: string): boolean =>
  file.endsWith(".html") || /(^|\/)(index|404)\.md$/.test(file);

/**
 * The `exclude` rules of `_routes.json`: every redirect source, so `_redirects` still applies, and every
 * static file, so no asset counts against the Functions quota. A folder that holds no page becomes one
 * rule (`/_astro/*`); a file beside a page is its own rule. `files` are the output's paths, `/`-separated.
 */
export const routesExclude = (files: readonly string[], sources: readonly string[]): string[] => {
  const pageFolders = new Set(
    files.filter(isPage).flatMap((file) => {
      const parts = file.split("/");
      return parts.slice(0, -1).map((_, index) => parts.slice(0, index + 1).join("/"));
    }),
  );
  const rule = (file: string): string => {
    const parts = file.split("/");
    for (let depth = 1; depth < parts.length; depth += 1) {
      const folder = parts.slice(0, depth).join("/");
      if (!pageFolders.has(folder)) {
        return `/${folder}/*`;
      }
    }
    return `/${file}`;
  };
  const rules = files.filter((file) => !isPage(file) && !controlFiles.includes(file)).map(rule);
  return [...new Set([...sources.map(routeRule), ...rules])].toSorted();
};

/** `_routes.json`: the Pages Function runs for every page, and for nothing else. */
export const routesFile = (files: readonly string[], sources: readonly string[]): string => {
  const exclude = routesExclude(files, sources);
  const count = exclude.length + 1;
  if (count > maxRoutesRules) {
    throw new Error(
      `_routes.json would hold ${count} rules, past Cloudflare's ${maxRoutesRules}: move the static files beside the pages into a folder of their own.`,
    );
  }
  return `${JSON.stringify({ version: 1, include: ["/*"], exclude }, null, 2)}\n`;
};

/**
 * Where each prefixed Locale's 404 moves. Astro writes `/de/404` to `de/404/index.html`; Cloudflare Pages
 * answers a missing URL with the nearest `404.html` up the tree. The root's is already `404.html`.
 */
export const notFoundMoves = (
  locales: readonly Locale[],
): Array<{ from: string; to: string; folder: string }> =>
  locales
    .filter((locale) => locale !== defaultLocale)
    .map((locale) => ({
      from: `${locale}/404/index.html`,
      to: `${locale}/404.html`,
      folder: `${locale}/404`,
    }));
