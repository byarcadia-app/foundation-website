import { existsSync } from "node:fs";
import { appendFile, mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { basename } from "node:path";
import { fileURLToPath } from "node:url";

import type { AstroIntegration, HookParameters } from "astro";

import { defaultLocale } from "../locales.ts";
import type { Locale } from "../locales.ts";
import type { SiteConfig } from "../site-config.ts";
import { agentDiscoveryFiles } from "./agent-discovery.ts";
import { indexNowKeyFile } from "./indexnow.ts";
import { buildLlmsFull, notFoundLinks } from "./llms-full.ts";
import { formatTwin, isRedirectPage, toTwin } from "./markdown-twin.ts";
import type { Twin } from "./markdown-twin.ts";
import { isNoindexPage, noindexListPath, pageUrlPath } from "./noindex.ts";

// The AI-SEO layer's part of the build: the text routes it injects, and what it writes once every
// page is built: the Markdown twins, `llms-full.txt`, the agent-discovery files and their headers.

const packageFile = (path: string): string => fileURLToPath(new URL(path, import.meta.url));

/** Injects `/llms.txt` and the IndexNow key file at `/<key>.txt`. */
export const injectAiSeoRoutes = (
  injectRoute: HookParameters<"astro:config:setup">["injectRoute"],
  config: SiteConfig,
): void => {
  injectRoute({ pattern: "/llms.txt", entrypoint: packageFile("./llms.txt.js") });
  injectRoute({
    pattern: `/${indexNowKeyFile(config.indexNowKey)}`,
    entrypoint: packageFile("./indexnow-key.js"),
  });
};

/** The 404 twin of `locale`, where the Pages Function looks for it. */
export const notFoundTwinFile = (locale: Locale): string =>
  locale === defaultLocale ? "404.md" : `${locale}/404.md`;

/**
 * The `_headers` rules of the AI-SEO files: `llms-full.txt`, the list of noindex pages and the 404 twins are no search results.
 * The Pages Function marks a 404 twin it serves the same way.
 */
export const aiSeoHeaders = (locales: readonly Locale[]): string =>
  ["/llms-full.txt", noindexListPath, ...locales.map((locale) => `/${notFoundTwinFile(locale)}`)]
    .map((path) => `${path}\n  X-Robots-Tag: noindex\n`)
    .join("\n");

/** The built pages that get a twin, as `/`-separated paths: every `index.html` and `404.html`. */
const builtPages = async (dir: URL): Promise<string[]> => {
  const files = await readdir(dir, { recursive: true, encoding: "utf8" });
  return files
    .filter((file) => ["index.html", "404.html"].includes(basename(file)))
    .map((file) => file.replaceAll("\\", "/"));
};

/**
 * Writes, at the end of the build, the Markdown twin of every built page beside it (`x/index.html` →
 * `x/index.md`, `404.html` → `404.md`), `llms-full.txt` from the twins, the agent-discovery files from
 * `llms.txt`, and their `_headers` rules. It runs before the hosting files, so `_routes.json` sees
 * every file it writes and `_headers` keeps its rules.
 */
export const aiSeoOutput = (config: SiteConfig): AstroIntegration => ({
  name: "@byarcadia-app/website:ai-seo",
  hooks: {
    "astro:build:done": async ({ dir, logger }) => {
      const at = (path: string): URL => new URL(path, dir);
      const write = async (path: string, content: string): Promise<void> => {
        await mkdir(new URL(".", at(path)), { recursive: true });
        await writeFile(at(path), content);
      };
      const locales = Object.keys(config.locales);
      const pages = await builtPages(dir);
      const twins = new Map<string, Twin>();
      const noindexPaths: string[] = [];

      for (const page of pages) {
        const html = await readFile(at(page), "utf8");
        // A redirect Astro writes for its `redirects` option is no page and gets no twin.
        if (isRedirectPage(html)) {
          continue;
        }
        if (isNoindexPage(html)) {
          noindexPaths.push(pageUrlPath(page));
        }
        const pageUrl = new URL(page.replace(/(index|404)\.html$/, ""), config.url);
        const twin = toTwin(html, pageUrl);
        if (basename(page) === "404.html") {
          twin.body = `${twin.body}\n\n${notFoundLinks(config.url)}`;
        } else {
          twins.set(pageUrl.pathname, twin);
        }
        await write(page.replace(/\.html$/, ".md"), formatTwin(twin));
      }

      if (!existsSync(at("llms.txt"))) {
        throw new Error("@byarcadia-app/website: the build wrote no llms.txt to read.");
      }
      const llmsTxt = await readFile(at("llms.txt"), "utf8");
      await write(noindexListPath.slice(1), `${JSON.stringify(noindexPaths.toSorted())}\n`);
      await write("llms-full.txt", buildLlmsFull({ llmsTxt, site: config.url, locales, twins }));
      for (const { path, content } of agentDiscoveryFiles(config, llmsTxt)) {
        await write(path, content);
      }
      await appendFile(at("_headers"), `\n${aiSeoHeaders(locales)}`);
      logger.info(
        `Wrote the Markdown twins, the noindex list, llms-full.txt and the agent-discovery files`,
      );
    },
  },
});
