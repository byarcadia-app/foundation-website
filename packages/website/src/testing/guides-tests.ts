import { z } from "astro/zod";
import { describe, expect, it } from "vitest";

import { graphIds } from "../ai-seo/structured-data.ts";
import { campaignName } from "../app-store.ts";
import { feedUrl, guidesPath } from "../guides/paths.ts";
import { defaultLocale, localeUrl, splitPathname } from "../locales.ts";
import type { Locale } from "../locales.ts";
import type { SiteConfig } from "../site-config.ts";
import { decodeHtml, links, meta, sitemapUrls } from "./built-site.ts";
import type { BuiltSite } from "./built-site.ts";
import { xmlProblems, xmlTexts } from "./xml.ts";

// The Guides of a built site, judged from the output alone: every Guide page the build wrote must
// reach its index, its feed, the sitemap and its Twins, so a new Guide adds no test.

/** One Guide page the build wrote. */
type BuiltGuide = {
  locale: Locale;
  slug: string;
  /** The URL path, such as `/de/guides/a/`. */
  path: string;
  url: string;
  file: string;
};

const articleSchema = z.looseObject({
  "@type": z.literal("Article"),
  "@id": z.string(),
  headline: z.string(),
  description: z.string(),
  datePublished: z.string(),
  dateModified: z.string(),
  inLanguage: z.string(),
  mainEntityOfPage: z.string(),
  image: z.string(),
  author: z.object({ "@id": z.string() }),
  publisher: z.object({ "@id": z.string() }),
  about: z.object({ "@id": z.string() }),
});

const graphSchema = z.object({ "@graph": z.array(z.json()) });

/** Every node of a page's JSON-LD, whether each script holds one node or a `@graph`. */
const nodes = (html: string): z.output<ReturnType<typeof z.json>>[] =>
  [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(
    ([, json = ""]) => {
      const value = z.json().parse(JSON.parse(json));
      const graph = graphSchema.safeParse(value);
      return graph.success ? graph.data["@graph"] : [value];
    },
  );

const idSchema = z.looseObject({ "@id": z.string() });

/** The `@id` of every node of a page's JSON-LD. */
const nodeIds = (html: string): string[] =>
  nodes(html).flatMap((node) => {
    const id = idSchema.safeParse(node);
    return id.success ? [id.data["@id"]] : [];
  });

/** The Article nodes of a page's JSON-LD. */
const articles = (html: string): Array<z.output<typeof articleSchema>> =>
  nodes(html).flatMap((node) => {
    const article = articleSchema.safeParse(node);
    return article.success ? [article.data] : [];
  });

/** The text of the page's `<h1>`. */
const heading = (html: string): string | undefined => {
  const text = /<h1\b[^>]*>([^<]*)<\/h1>/.exec(html)?.[1];
  return text === undefined ? undefined : decodeHtml(text.trim());
};

/** Every `href` of an `<a>` of the page. */
const anchors = (html: string): string[] =>
  [...html.matchAll(/<a\b[^>]*\shref="([^"]*)"/g)].map(([, href = ""]) => decodeHtml(href));

/** Each `<loc>` of the sitemap that carries a `lastmod`, with it. */
const sitemapLastmods = (xml: string): Map<string, string> =>
  new Map(
    [...xml.matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod>/g)].map(
      ([, loc = "", lastmod = ""]) => [loc, lastmod],
    ),
  );

const byText = (a: string, b: string): number => a.localeCompare(b);

/** The file Cloudflare Pages serves for the page at `path`, such as `de/guides/index.html`. */
const fileOf = (path: string): string => `${path.replace(/^\//, "")}index.html`;

/** The URL path of `locale`'s Guides index. */
const indexPath = (locale: Locale): string => localeUrl(locale, guidesPath);

/** Registers the Guides part of the built-site suite. */
export const registerGuidesTests = ({
  config,
  site,
  sitemap,
}: {
  config: SiteConfig;
  site: BuiltSite;
  /** The text of the sitemap that lists the pages. */
  sitemap: () => string;
}): void => {
  const { exists, read, files } = site;
  const locales = Object.keys(config.locales);
  const absolute = (path: string): string => new URL(path, config.url).href;
  const ids = (locale: Locale) => graphIds(config.url, locale);

  /** Every Guide page the build wrote, found by its path: `<locale>/guides/<slug>/index.html`. */
  const guides = (): BuiltGuide[] =>
    files().flatMap((file) => {
      const match = /^(?:([a-z]{2,3})\/)?guides\/([^/]+)\/index\.html$/.exec(file);
      if (match === null) {
        return [];
      }
      const { locale } = splitPathname(`/${file}`, locales);
      const slug = match[2] ?? "";
      const path = localeUrl(locale, `${guidesPath}/${slug}`);
      return [{ locale, slug, path, url: absolute(path), file }];
    });
  const guidesIn = (locale: Locale): BuiltGuide[] =>
    guides().filter((guide) => guide.locale === locale);
  const withGuides = (): Locale[] => locales.filter((locale) => guidesIn(locale).length > 0);
  const withoutGuides = (): Locale[] => locales.filter((locale) => guidesIn(locale).length === 0);
  const feed = (locale: Locale): string => read(feedUrl(locale).replace(/^\//, ""));

  describe("Guides", () => {
    it("builds a Guides index and an RSS feed in every Locale", () => {
      for (const locale of locales) {
        expect(exists(fileOf(indexPath(locale))), locale).toBe(true);
        expect(read(fileOf(indexPath(locale))), locale).toContain(`<html lang="${locale}"`);
        expect(exists(feedUrl(locale).replace(/^\//, "")), locale).toBe(true);
      }
    });

    it("writes every feed as well-formed RSS 2.0 in its Locale, apostrophes and all", () => {
      for (const locale of locales) {
        const xml = feed(locale);
        expect(xmlProblems(xml), feedUrl(locale)).toEqual([]);
        expect(xml, feedUrl(locale)).toMatch(/^<\?xml version="1\.0" encoding="UTF-8"\?>\s*<rss /);
        expect(xml, feedUrl(locale)).toContain(`<rss version="2.0"`);
        expect(xmlTexts(xml, "language"), feedUrl(locale)).toEqual([locale]);
      }
    });

    it("lists every Guide of a Locale on its index and in its feed, with the page's title", () => {
      for (const locale of locales) {
        const own = guidesIn(locale);
        const index = read(fileOf(indexPath(locale)));
        const listed = anchors(index).filter((href) => own.some(({ path }) => path === href));
        expect([...new Set(listed)].toSorted(byText), locale).toEqual(
          own.map(({ path }) => path).toSorted(byText),
        );
        const xml = feed(locale);
        const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, item = ""]) => item);
        expect(items.flatMap((item) => xmlTexts(item, "link")).toSorted(byText), locale).toEqual(
          own.map(({ url }) => url).toSorted(byText),
        );
        for (const guide of own) {
          const html = read(guide.file);
          const item = items.find((text) => xmlTexts(text, "link").includes(guide.url)) ?? "";
          expect(xmlTexts(item, "title"), guide.path).toEqual([heading(html)]);
          expect(xmlTexts(item, "description"), guide.path).toEqual([meta(html, "description")]);
          const [published = ""] = xmlTexts(item, "pubDate");
          expect(Number.isNaN(Date.parse(published)), `${guide.path} pubDate`).toBe(false);
        }
      }
    });

    it("titles each Guide with its own question, shared as an article with its two dates", () => {
      for (const guide of guides()) {
        const html = read(guide.file);
        const published = meta(html, "article:published_time") ?? "";
        const modified = meta(html, "article:modified_time") ?? "";
        expect(meta(html, "og:type"), guide.path).toBe("article");
        expect(published, guide.path).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(modified, guide.path).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(modified >= published, `${guide.path} modified before published`).toBe(true);
        expect(meta(html, "og:title"), guide.path).toBe(heading(html));
      }
    });

    it("describes each Guide as one Article in its JSON-LD", () => {
      for (const guide of guides()) {
        const html = read(guide.file);
        expect(articles(html), guide.path).toEqual([
          expect.objectContaining({
            "@id": `${guide.url}#article`,
            headline: heading(html),
            description: meta(html, "description"),
            image: absolute(`og/${guide.locale}.png`),
            inLanguage: guide.locale,
            datePublished: meta(html, "article:published_time"),
            dateModified: meta(html, "article:modified_time"),
            mainEntityOfPage: guide.url,
            author: { "@id": ids(guide.locale).author },
            publisher: { "@id": ids(guide.locale).publisher },
            about: { "@id": ids(guide.locale).app },
          }),
        ]);
        // The maker and the app the Article points to are nodes of the same page.
        const { author, publisher, app } = ids(guide.locale);
        expect(nodeIds(html), guide.path).toEqual(expect.arrayContaining([author, publisher, app]));
      }
    });

    it("closes each Guide with the App Store CTA as the Campaign of its Locale", () => {
      for (const guide of guides()) {
        const campaigns = anchors(read(guide.file))
          .filter((href) => href.startsWith("https://apps.apple.com/"))
          .map((href) => new URL(href).searchParams.get("ct"));
        expect(campaigns, guide.path).toContain(campaignName("guides", "close", guide.locale));
      }
    });

    it("gives each Guide its modified day as lastmod in the sitemap, and no other page one", () => {
      const lastmods = sitemapLastmods(sitemap());
      expect([...lastmods.keys()].toSorted(byText)).toEqual(
        guides()
          .map(({ url }) => url)
          .toSorted(byText),
      );
      for (const guide of guides()) {
        expect(lastmods.get(guide.url)?.slice(0, 10), guide.path).toBe(
          meta(read(guide.file), "article:modified_time"),
        );
      }
    });

    it("pairs each Guide with its real Twins only: the Locales that have its slug", () => {
      for (const guide of guides()) {
        const twins = locales.filter((locale) =>
          guidesIn(locale).some(({ slug }) => slug === guide.slug),
        );
        const expected =
          twins.length > 1 && twins.includes(defaultLocale)
            ? [
                ...twins.map((locale) => ({
                  hreflang: locale,
                  href: absolute(localeUrl(locale, `${guidesPath}/${guide.slug}`)),
                })),
                {
                  hreflang: "x-default",
                  href: absolute(localeUrl(defaultLocale, `${guidesPath}/${guide.slug}`)),
                },
              ]
            : [];
        const alternates = links(read(guide.file), "alternate").filter(({ hreflang }) => hreflang);
        expect(
          alternates.toSorted((a, b) => byText(a.hreflang ?? "", b.hreflang ?? "")),
          guide.path,
        ).toEqual(expected.toSorted((a, b) => byText(a.hreflang, b.hreflang)));
      }
    });

    it("switches each Guide to its Twin, or to the Landing of a Locale without one", () => {
      for (const guide of guides()) {
        const html = read(guide.file);
        for (const target of locales.filter((locale) => locale !== guide.locale)) {
          const twin = guidesIn(target).some(({ slug }) => slug === guide.slug);
          const href = twin
            ? localeUrl(target, `${guidesPath}/${guide.slug}`)
            : localeUrl(target, "");
          expect(html, `${guide.path} → ${target}`).toContain(
            `href="${href}" lang="${target}" hreflang="${target}"`,
          );
        }
      }
    });

    it("links from each Guide and index only to Guides that exist", () => {
      const pages = [
        ...guides().map(({ file }) => file),
        ...withGuides().map((locale) => fileOf(indexPath(locale))),
      ];
      for (const page of pages) {
        for (const href of anchors(read(page))) {
          const path = href.split(/[?#]/)[0] ?? "";
          if (/^\/(?:[a-z]{2,3}\/)?guides\/[^/]+\/$/.test(path)) {
            expect(exists(fileOf(path)), `${page} links ${href}`).toBe(true);
          }
        }
      }
    });

    it("points the index of a Locale with Guides at its feed", () => {
      for (const locale of withGuides()) {
        const html = read(fileOf(indexPath(locale)));
        expect(html, locale).toMatch(
          new RegExp(
            `<link rel="alternate" type="application/rss\\+xml"[^>]*href="${feedUrl(locale)}"`,
          ),
        );
        expect(meta(html, "robots"), locale).toBeUndefined();
      }
    });

    it("keeps the index of a Locale with no Guide out of search and out of navigation", () => {
      const urls = sitemapUrls(sitemap());
      for (const locale of withoutGuides()) {
        const html = read(fileOf(indexPath(locale)));
        expect(meta(html, "robots"), locale).toBe("noindex");
        expect(html, locale).not.toContain(`type="application/rss+xml"`);
        expect(urls, locale).not.toContain(absolute(indexPath(locale)));
        for (const file of files().filter((path) => path.endsWith(".html"))) {
          if (splitPathname(`/${file}`, locales).locale === locale) {
            expect(anchors(read(file)), file).not.toContain(indexPath(locale));
          }
        }
      }
    });

    it("lists every Guide of the default Locale in llms.txt, with its description", () => {
      const text = read("llms.txt");
      for (const guide of guidesIn(defaultLocale)) {
        const html = read(guide.file);
        expect(text, guide.path).toContain(
          `- [${heading(html)}](${guide.url}): ${meta(html, "description")}`,
        );
      }
    });
  });
};
