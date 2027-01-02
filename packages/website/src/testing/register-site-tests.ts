import { z } from "astro/zod";
import { describe, expect, it } from "vitest";

import { appStoreUrl, withCampaign } from "../campaigns.ts";
import {
  getCampaign,
  isPage,
  maxRoutesRules,
  redirectSources,
  routeRule,
} from "../hosting-files.ts";
import { defaultLocale, localeUrl, splitPathname } from "../locales.ts";
import type { Locale } from "../locales.ts";
import { parseSiteConfig } from "../site-config.ts";
import type { SiteConfigInput } from "../site-config.ts";
import { registerAiSeoTests } from "./ai-seo-tests.ts";
import { registerAppStoreTests } from "./app-store-tests.ts";
import {
  builtSite,
  links,
  meta,
  metaAll,
  sitemapAlternates,
  sitemapUrls,
  title,
} from "./built-site.ts";
import { registerGuidesTests } from "./guides-tests.ts";
import { registerLegalTests } from "./legal-tests.ts";
import { registerPrivacyTests } from "./privacy-tests.ts";
import type { PrivacyException } from "./privacy-tests.ts";

/** What `registerSiteTests` checks a site against. */
export type SiteTestsOptions = {
  /** The site's Site config, the one its `astro.config.ts` passes to the integration. */
  config: SiteConfigInput;
  /**
   * The directory the site's build wrote to, read once the tests run, such as
   * `() => inject("siteDir")` when a global setup provides it.
   */
  siteDir: () => string;
  /** The true sentences that only read like a privacy promise, each with its reason. */
  privacyExceptions?: readonly PrivacyException[];
  /**
   * The Locales the suite has no privacy phrases for, whose claims a person reads instead. The suite
   * fails on such a Locale that is not here, and on one here that it does check.
   */
  privacyUnchecked?: readonly Locale[];
};

const routesSchema = z.object({
  version: z.literal(1),
  include: z.tuple([z.literal("/*")]),
  exclude: z.array(z.string()),
});

/** The file Cloudflare Pages serves for the page at `pathname`, such as `de/index.html`. */
const pageFile = (pathname: string): string => `${pathname.replace(/^\//, "")}index.html`;

/** Whether a `_routes.json` pattern covers `path`: a trailing `*` matches any rest. */
const covers = (pattern: string, path: string): boolean =>
  pattern.endsWith("*") ? path.startsWith(pattern.slice(0, -1)) : path === pattern;

/** Values in a stable order, for a list whose order nothing promises. */
const ordered = (values: ReadonlyArray<string | undefined>): Array<string | undefined> =>
  values.toSorted((a, b) => (a ?? "").localeCompare(b ?? ""));

/** Language links in a stable order, since neither the head nor the sitemap promises one. */
const byHreflang = (a: { hreflang?: string }, b: { hreflang?: string }): number =>
  (a.hreflang ?? "").localeCompare(b.hreflang ?? "");

const landingFile = (locale: Locale): string => pageFile(localeUrl(locale, ""));

/** Cloudflare Pages serves the nearest `404.html` up the tree: the root's, or the Locale folder's. */
const notFoundFile = (locale: Locale): string =>
  locale === defaultLocale ? "404.html" : `${locale}/404.html`;

/**
 * Registers the built-site suite: what a visitor, a search engine and a crawler see of a site's
 * output, judged against its Site config. Call it once in a test file; the build must have run.
 */
export const registerSiteTests = ({
  config: input,
  siteDir,
  privacyExceptions = [],
  privacyUnchecked = [],
}: SiteTestsOptions): void => {
  const config = parseSiteConfig(input);
  const built = builtSite(siteDir);
  const { exists, read, files, pngSize } = built;
  const locales = Object.keys(config.locales);
  const absolute = (path: string): string => new URL(path, config.url).href;
  const dictionary = (locale: Locale) => config.locales[locale]?.dictionary;
  const sitemap = (): string => read("sitemap-0.xml");
  /** Every page a search engine is given: the sitemap's URLs. */
  const indexedPages = (): Array<{ url: string; file: string; locale: Locale }> =>
    sitemapUrls(sitemap()).map((url) => {
      const { pathname } = new URL(url);
      return { url, file: pageFile(pathname), locale: splitPathname(pathname, locales).locale };
    });
  const htmlFiles = (): string[] => files().filter((file) => file.endsWith(".html"));
  /** The `exclude` patterns of `_routes.json`, whose `include` is every path. */
  const routesExclude = (): string[] =>
    routesSchema.parse(JSON.parse(read("_routes.json"))).exclude;

  describe("pages", () => {
    it.each(locales)("builds the Landing in %s", (locale) => {
      expect(exists(landingFile(locale))).toBe(true);
      expect(read(landingFile(locale))).toContain(`<html lang="${locale}"`);
    });

    it("builds the default Locale at the root and every other under its prefix", () => {
      expect(exists("index.html")).toBe(true);
      for (const locale of locales.filter((other) => other !== defaultLocale)) {
        expect(exists(`${locale}/index.html`), locale).toBe(true);
      }
    });
  });

  describe("metadata", () => {
    // A search result shows about 60 characters of a title and 155 of a description, and cuts the rest.
    it("keeps every page's title to 60 characters and its description to 160", () => {
      const pages = [...indexedPages().map(({ file }) => file), ...locales.map(notFoundFile)];
      expect(pages).toContain("index.html");
      for (const page of pages) {
        const html = read(page);
        const pageTitle = title(html) ?? "";
        const description = meta(html, "description") ?? "";
        expect(pageTitle, `${page} title`).not.toBe("");
        expect(pageTitle.length, `${page} title: ${pageTitle}`).toBeLessThanOrEqual(60);
        expect(meta(html, "og:title"), `${page} og:title`).toBe(pageTitle);
        expect(description, `${page} description`).not.toBe("");
        expect(description.length, `${page} description`).toBeLessThanOrEqual(160);
        expect(meta(html, "og:description"), `${page} og:description`).toBe(description);
      }
    });

    it("uses the site title on the Landing and the title template on a page's own title", () => {
      for (const locale of locales) {
        const site = dictionary(locale)?.site;
        const notFound = dictionary(locale)?.notFound;
        expect(title(read(landingFile(locale)))).toBe(site?.title.default);
        expect(title(read(notFoundFile(locale)))).toBe(
          site?.title.template.replace("%s", notFound?.title ?? ""),
        );
      }
    });

    it("points the canonical of every page at itself", () => {
      for (const { url, file } of indexedPages()) {
        const html = read(file);
        expect(links(html, "canonical"), file).toEqual([{ href: url }]);
        expect(meta(html, "og:url"), file).toBe(url);
      }
    });

    it("sets the Open Graph locale of every page and lists its Twins' as alternates", () => {
      const xml = sitemap();
      for (const { url, file, locale } of indexedPages()) {
        const twins = sitemapAlternates(xml, url)
          .map(({ hreflang }) => hreflang)
          .filter((hreflang) => hreflang !== "x-default" && hreflang !== locale)
          .map((twin) => config.locales[twin]?.openGraphLocale);
        const html = read(file);
        expect(meta(html, "og:locale"), file).toBe(config.locales[locale]?.openGraphLocale);
        expect(ordered(metaAll(html, "og:locale:alternate")), file).toEqual(ordered(twins));
      }
    });

    it("shares every page with its Locale's 1200 × 630 image and a large Twitter card", () => {
      for (const { file, locale } of indexedPages()) {
        const html = read(file);
        const image = absolute(`og/${locale}.png`);
        expect(meta(html, "og:image"), file).toBe(image);
        expect(meta(html, "og:image:alt"), file).toBe(dictionary(locale)?.site.imageAlt);
        expect(meta(html, "twitter:card"), file).toBe("summary_large_image");
        expect(meta(html, "twitter:image"), file).toBe(image);
      }
      for (const locale of locales) {
        expect(pngSize(`og/${locale}.png`), locale).toEqual({ width: 1200, height: 630 });
      }
    });

    it("carries the theme colours of the Site config on every page", () => {
      const pages = htmlFiles();
      expect(pages.length).toBeGreaterThan(0);
      for (const page of pages) {
        expect(metaAll(read(page), "theme-color"), page).toEqual([
          config.themeColors.light,
          config.themeColors.dark,
        ]);
      }
    });

    it("carries the Smart App Banner on every page", () => {
      for (const page of htmlFiles()) {
        expect(meta(read(page), "apple-itunes-app"), page).toBe(`app-id=${config.appStoreId}`);
      }
    });

    it("writes the Search Console verification tag only when the Site config has one", () => {
      for (const page of htmlFiles()) {
        expect(meta(read(page), "google-site-verification"), page).toBe(
          config.searchConsoleVerification,
        );
      }
    });

    it("writes the Bing verification tag only when the Site config has one", () => {
      for (const page of htmlFiles()) {
        expect(meta(read(page), "msvalidate.01"), page).toBe(config.bingVerification);
      }
    });

    it("links the favicon and the touch icon, and both are in the build", () => {
      const html = read("index.html");
      expect(links(html, "icon")).toEqual([{ href: "/favicon.svg" }]);
      expect(links(html, "apple-touch-icon")).toEqual([{ href: "/apple-touch-icon.png" }]);
      expect(read("favicon.svg")).toContain("<svg");
      expect(pngSize("apple-touch-icon.png")).toEqual({ width: 180, height: 180 });
    });

    it("gives the contact address on every page, inside Cloudflare's email_off markers only", () => {
      for (const page of htmlFiles()) {
        const [before = "", inside = "", after = ""] = read(page).split(/<!--\/?email_off-->/);
        expect(inside, page).toContain(`mailto:${config.contact}`);
        expect(before + after, page).not.toContain(config.contact);
      }
    });
  });

  describe("hreflang", () => {
    it("pairs every page with the Twins the sitemap lists, and x-default", () => {
      const xml = sitemap();
      for (const { url, file } of indexedPages()) {
        const alternates = links(read(file), "alternate").filter(({ hreflang }) => hreflang);
        expect(alternates.toSorted(byHreflang), file).toEqual(
          sitemapAlternates(xml, url).toSorted(byHreflang),
        );
      }
    });

    it.each(locales)("pairs the Landing in %s with every Locale and x-default", (locale) => {
      const alternates = links(read(landingFile(locale)), "alternate").filter(
        ({ hreflang }) => hreflang,
      );
      expect(alternates.toSorted(byHreflang)).toEqual(
        [
          ...locales.map((twin) => ({ hreflang: twin, href: absolute(localeUrl(twin, "")) })),
          { hreflang: "x-default", href: absolute(localeUrl(defaultLocale, "")) },
        ].toSorted(byHreflang),
      );
    });
  });

  describe("language switcher", () => {
    it.each(locales)("links the Landing in %s to the Landing of every other Locale", (locale) => {
      const html = read(landingFile(locale));
      expect(html).toContain(`aria-current="page"`);
      for (const target of locales.filter((other) => other !== locale)) {
        expect(html).toContain(`href="${localeUrl(target, "")}" lang="${target}"`);
        expect(html).toContain(config.locales[target]?.name);
      }
    });
  });

  describe("404", () => {
    it.each(locales)("sits where Cloudflare Pages serves the 404 of %s", (locale) => {
      expect(exists(notFoundFile(locale))).toBe(true);
      expect(read(notFoundFile(locale))).toContain(`<html lang="${locale}"`);
      expect(exists(`${locale}/404/index.html`)).toBe(false);
    });

    it.each(locales)("keeps the 404 of %s out of the index", (locale) => {
      const html = read(notFoundFile(locale));
      expect(meta(html, "robots")).toBe("noindex");
      expect(links(html, "canonical")).toEqual([]);
      expect(links(html, "alternate").filter(({ hreflang }) => hreflang)).toEqual([]);
    });

    it.each(locales)("links the 404 of %s back to its Landing", (locale) => {
      expect(read(notFoundFile(locale))).toContain(`href="${localeUrl(locale, "")}"`);
    });
  });

  describe("sitemap", () => {
    it("is the one the index points at", () => {
      expect(read("sitemap-index.xml")).toContain(`<loc>${absolute("sitemap-0.xml")}</loc>`);
    });

    it("lists the Landing of every Locale", () => {
      const urls = sitemapUrls(sitemap());
      for (const locale of locales) {
        expect(urls).toContain(absolute(localeUrl(locale, "")));
      }
    });

    it("leaves the 404 pages out", () => {
      const urls = sitemapUrls(sitemap());
      for (const locale of locales) {
        expect(urls).not.toContain(absolute(localeUrl(locale, "404")));
        expect(urls).not.toContain(absolute(notFoundFile(locale)));
      }
    });
  });

  registerGuidesTests({ config, site: built, sitemap });

  describe("robots.txt", () => {
    it("carries the content signals and the sitemap line", () => {
      const robots = read("robots.txt");
      expect(robots).toContain("Content-Signal: search=yes, ai-input=yes, ai-train=yes");
      expect(robots).toContain(`Sitemap: ${absolute("sitemap-index.xml")}`);
    });
  });

  describe("hosting files", () => {
    it("gives hashed assets immutable cache headers", () => {
      expect(read("_headers")).toContain(
        "/_astro/*\n  Cache-Control: public, max-age=31536000, immutable",
      );
    });

    it("redirects /get with a 302 to the Campaign link site-get", () => {
      const link = withCampaign(appStoreUrl(config.appStoreId), config.providerToken, getCampaign);
      expect(read("_redirects")).toContain(`/get ${link} 302`);
    });

    it("excludes every redirect source from the Pages Function, so _redirects still applies", () => {
      const sources = redirectSources(read("_redirects"));
      expect(sources.length).toBeGreaterThan(0);
      for (const source of sources) {
        expect(
          routesExclude().some((pattern) => covers(pattern, routeRule(source))),
          source,
        ).toBe(true);
      }
    });

    it("excludes every static file from the Pages Function and no page", () => {
      const exclude = routesExclude();
      const control = ["_headers", "_redirects", "_routes.json"];
      for (const file of files()) {
        const excluded = exclude.some((pattern) => covers(pattern, `/${file}`));
        if (!control.includes(file)) {
          expect(excluded, `/${file}`).toBe(!isPage(file));
        }
      }
      expect(exclude).toContain("/_astro/*");
      expect(exclude.length + 1).toBeLessThanOrEqual(maxRoutesRules);
    });
  });

  registerLegalTests({ config, site: built });
  registerAppStoreTests({ config, site: built });
  registerAiSeoTests({ config, site: built, siteDir });
  registerPrivacyTests({
    config,
    site: built,
    exceptions: privacyExceptions,
    unchecked: privacyUnchecked,
  });
};
