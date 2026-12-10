import { existsSync } from "node:fs";
import { readFile, readdir, rename, rmdir, writeFile } from "node:fs/promises";
import { relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

import sitemap from "@astrojs/sitemap";
import type { AstroIntegration } from "astro";

import { aiSeoOutput, injectAiSeoRoutes } from "./ai-seo/integration.ts";
import { checkAstroConfig, pagePathnames, resolveLayout } from "./astro-config.ts";
import { guidesArea } from "./guides/area.ts";
import type { GuidesArea } from "./guides/area.ts";
import {
  headersFile,
  notFoundMoves,
  redirectSources,
  redirectsFile,
  routesFile,
} from "./hosting-files.ts";
import { legalRoutes } from "./legal-routes.ts";
import { defaultLocale, sitemapLinks } from "./locales.ts";
import { toPages } from "./routes.ts";
import type { Page } from "./routes.ts";
import { parseSiteConfig } from "./site-config.ts";
import type { SiteConfig, SiteConfigInput } from "./site-config.ts";

/** What a site passes to the integration in `astro.config.ts`. */
export type WebsiteOptions = {
  /** The Site config, from the site's `site.config.ts`. */
  config: SiteConfigInput;
  /**
   * The site's layout, relative to its root, such as `./src/layouts/layout.astro`: the pages the
   * integration injects, such as the 404s, render in it. It takes the props of the Package's
   * `layout.astro`, renders its default slot, and gives the contact address in its footer.
   */
  layout: string;
  /**
   * The site's component around a Guide's text, relative to its root, such as
   * `./src/components/guide-body.astro`: it takes the Guide's `slug` and `locale`, renders the text in
   * its default slot, and adds what the site's Guides show beside it, such as a figure. Without it the
   * text renders alone.
   */
  guide?: string | undefined;
};

const configModule = "virtual:@byarcadia-app/website/config";
const layoutModule = "virtual:@byarcadia-app/website/layout";
const guideModule = "virtual:@byarcadia-app/website/guide";

/** The declarations of the virtual modules, which the site's `.astro/types.d.ts` references. */
const virtualTypes = `declare module "${configModule}" {
  export const config: import("@byarcadia-app/website").SiteConfig;
  export const pages: readonly import("@byarcadia-app/website").Page[];
}
declare module "${layoutModule}" {
  const Layout: typeof import("@byarcadia-app/website/components/layout.astro").default;
  export default Layout;
}
declare module "${guideModule}" {
  const GuideBody: typeof import("@byarcadia-app/website/components/guide-body.astro").default;
  export default GuideBody;
}
`;

const packageFile = (path: string): string => fileURLToPath(new URL(path, import.meta.url));

/** Every file under `dir`, as `/`-separated paths relative to it. */
const listFiles = async (dir: URL): Promise<string[]> => {
  const root = fileURLToPath(dir);
  const entries = await readdir(root, { recursive: true, withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile())
    .map((entry) => relative(root, `${entry.parentPath}${sep}${entry.name}`).split(sep).join("/"));
};

const readIfExists = async (file: URL): Promise<string> =>
  existsSync(file) ? readFile(file, "utf8") : "";

/** Moves each prefixed Locale's 404 to where Cloudflare Pages serves it. */
const moveNotFoundPages = async (dir: URL, locales: readonly string[]): Promise<void> => {
  for (const { from, to, folder } of notFoundMoves(locales)) {
    if (existsSync(new URL(from, dir))) {
      await rename(new URL(from, dir), new URL(to, dir));
      await rmdir(new URL(`${folder}/`, dir));
    }
  }
};

/**
 * Writes `_headers` and `_redirects` over the site's own from `public/`, then `_routes.json` from every
 * file the build wrote. A site's own `public/_routes.json` wins.
 */
const hostingFiles = (config: SiteConfig): AstroIntegration => ({
  name: "@byarcadia-app/website:hosting-files",
  hooks: {
    "astro:build:done": async ({ dir }) => {
      const at = (file: string): URL => new URL(file, dir);
      await writeFile(at("_headers"), headersFile(await readIfExists(at("_headers"))));
      const redirects = redirectsFile(config, await readIfExists(at("_redirects")));
      await writeFile(at("_redirects"), redirects);
      if (!existsSync(at("_routes.json"))) {
        await writeFile(
          at("_routes.json"),
          routesFile(await listFiles(dir), redirectSources(redirects)),
        );
      }
    },
  },
});

/**
 * The Astro integration of a Consumer Site. It parses the Site config, owns `i18n`, `site` and
 * `trailingSlash`, writes the sitemap, injects `robots.txt`, `llms.txt`, the IndexNow key, the 404, the
 * Legal pages, the About page and the Guides pages and feed of every Locale, and at the end of the build
 * writes the Markdown twins, `llms-full.txt`, the agent-discovery files and the Cloudflare Pages files.
 */
export const website = ({ config: input, layout, guide }: WebsiteOptions): AstroIntegration => {
  const config = parseSiteConfig(input);
  const locales = Object.keys(config.locales);
  // The site's static pages, which the routes give once Astro resolves them; the dev server reloads
  // the config module when they change.
  let sitePages: Page[] = [];
  let pages: Page[] = [];
  let invalidate: (() => void) | undefined;
  let guides: GuidesArea | undefined;

  return {
    name: "@byarcadia-app/website",
    hooks: {
      "astro:config:setup": ({ config: astro, updateConfig, injectRoute }) => {
        checkAstroConfig(astro, config);
        const layoutPath = resolveLayout(astro.root, layout);
        const guidePath =
          guide === undefined
            ? packageFile("./components/guide-body.astro")
            : resolveLayout(astro.root, guide, "guide component");
        const area = guidesArea({ root: astro.root, locales, site: config.url });
        guides = area;

        updateConfig({
          site: config.url,
          trailingSlash: "always",
          i18n: {
            locales,
            defaultLocale,
            routing: {
              prefixDefaultLocale: false,
              redirectToDefaultLocale: false,
              fallbackType: "redirect",
            },
          },
          integrations: [
            sitemap({
              i18n: {
                defaultLocale,
                locales: Object.fromEntries(locales.map((locale) => [locale, locale])),
              },
              filter: area.inSitemap,
              // The sitemap pairs the Twins of a page as the head does: only with a default-Locale
              // version, which `x-default` points at. A Guide carries the day it was last modified.
              serialize: ({ links, ...item }) => {
                const twins = links && sitemapLinks(links);
                const lastmod = area.lastmod(item.url);
                return {
                  ...item,
                  ...(twins && { links: twins }),
                  ...(lastmod !== undefined && { lastmod }),
                };
              },
            }),
            // Astro runs an integration added here after every one the site lists, in this order:
            // the twins and llms-full.txt read every built page, then the hosting files see each
            // file the build and the other integrations wrote, the sitemap's too.
            aiSeoOutput(config),
            hostingFiles(config),
          ],
          vite: {
            plugins: [
              {
                name: "@byarcadia-app/website:virtual",
                configureServer: (server) => {
                  invalidate = () => {
                    const module = server.moduleGraph.getModuleById(`\0${configModule}`);
                    if (module) {
                      server.moduleGraph.invalidateModule(module);
                    }
                  };
                  // A Guide added or removed in dev changes the pages the switcher and hreflang see.
                  server.watcher.on("all", (event, file) => {
                    const added = event === "add" || event === "unlink";
                    if (!added || !area.isGuideFile(file)) {
                      return;
                    }
                    // A misplaced file is reported, and the pages stay as they were until it moves.
                    try {
                      if (area.relist()) {
                        pages = area.withGuidePages(sitePages);
                        invalidate?.();
                      }
                    } catch (error) {
                      server.config.logger.error(
                        error instanceof Error ? error.message : String(error),
                      );
                    }
                  });
                },
                resolveId: (id) =>
                  [configModule, layoutModule, guideModule].includes(id) ? `\0${id}` : null,
                load: (id) => {
                  if (id === `\0${configModule}`) {
                    return [
                      `export const config = ${JSON.stringify(config)};`,
                      `export const pages = ${JSON.stringify(pages)};`,
                    ].join("\n");
                  }
                  if (id === `\0${layoutModule}`) {
                    return `export { default } from ${JSON.stringify(layoutPath)};`;
                  }
                  if (id === `\0${guideModule}`) {
                    return `export { default } from ${JSON.stringify(guidePath)};`;
                  }
                  return null;
                },
              },
            ],
          },
        });

        const notFound = packageFile("./components/not-found.astro");
        for (const locale of locales) {
          injectRoute({
            pattern: locale === defaultLocale ? "/404" : `/${locale}/404`,
            entrypoint: notFound,
          });
        }
        injectRoute({ pattern: "/robots.txt", entrypoint: packageFile("./robots.txt.js") });
        // The Legal pages and the About page of every Locale: the site writes their Markdown.
        for (const { pattern, component } of legalRoutes(locales)) {
          injectRoute({ pattern, entrypoint: packageFile(`./components/${component}.astro`) });
        }
        injectAiSeoRoutes(injectRoute, config);
        for (const route of area.routes) {
          injectRoute(route);
        }
      },

      "astro:config:done": ({ injectTypes }) => {
        injectTypes({ filename: "virtual.d.ts", content: virtualTypes });
      },

      "astro:routes:resolved": ({ routes }) => {
        sitePages = toPages(pagePathnames(routes), locales);
        pages = guides ? guides.withGuidePages(sitePages) : sitePages;
        invalidate?.();
      },

      "astro:build:done": async ({ dir }) => {
        await moveNotFoundPages(dir, locales);
        // The sitemap writes after this hook, and its `lastmod` is each Guide page's own date.
        guides?.readLastmods(dir);
      },
    },
  };
};
