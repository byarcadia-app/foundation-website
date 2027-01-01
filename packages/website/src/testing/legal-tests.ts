import { describe, expect, it } from "vitest";

import { graphIds } from "../ai-seo/structured-data.ts";
import { aboutPath, legalKinds } from "../legal.ts";
import type { LegalKind } from "../legal.ts";
import { defaultLocale, localeUrl } from "../locales.ts";
import type { Locale } from "../locales.ts";
import type { SiteConfig } from "../site-config.ts";
import { jsonLd } from "./ai-seo-tests.ts";
import { decodeHtml, links, sitemapUrls } from "./built-site.ts";
import type { SuiteContext } from "./context.ts";
import { pageTexts } from "./page-texts.ts";

// The built-site checks of the Legal pages, the About page and the contact address.

const pageFile = (locale: Locale, path: string): string =>
  `${localeUrl(locale, path).slice(1)}index.html`;

/** Cloudflare Pages serves the nearest `404.html` up the tree: the root's, or the Locale folder's. */
const notFoundFile = (locale: Locale): string =>
  locale === defaultLocale ? "404.html" : `${locale}/404.html`;

/** An address anywhere in a text. The domain starts with a letter, so `icon@2x.png` is no address. */
const address = /[\w.+-]+@[a-z][a-z0-9-]*(?:\.[a-z0-9-]+)*\.[a-z]{2,}/g;

/** The files whose text can hold an address. */
const textFiles = (files: readonly string[]): string[] =>
  files.filter((file) => /\.(html|md|txt|xml)$/.test(file));

const regexEscape = (value: string): string => value.replaceAll(/[.*+?^${}()|[\]\\]/g, "\\$&");

const sorted = (values: readonly string[]): string[] =>
  values.toSorted((a, b) => a.localeCompare(b));

const stdEula = "https://www.apple.com/legal/internet-services/itunes/dev/stdeula/";

/** The article of a page: what its `<main>` holds, without the layout's header and footer. */
const mainOf = (html: string): string => /<main\b[^>]*>([\s\S]*)<\/main>/.exec(html)?.[1] ?? "";

const spaced = (value: string): string => value.replaceAll(/\s+/g, " ").trim();

/** What the provider's details lack in an About page's own text: one line per missing value. */
export const providerProblems = (
  html: string,
  { postalAddress, taxId }: Pick<SiteConfig, "postalAddress" | "taxId">,
): string[] => {
  const text = spaced(pageTexts(mainOf(html)));
  const shown = {
    "postalAddress.street": postalAddress.street,
    "postalAddress.locality": postalAddress.locality,
    ...(taxId !== undefined && { taxId }),
  };
  return Object.entries(shown)
    .filter(([, value]) => !text.includes(spaced(value)))
    .map(([field, value]) => `the About page does not show ${field}: ${value}`);
};

export const registerLegalTests = ({ config, site }: SuiteContext): void => {
  const { read, files } = site;
  const locales = Object.keys(config.locales);
  const absolute = (path: string): string => new URL(path, config.url).href;
  const sitemap = (): string => sitemapUrls(read("sitemap-0.xml")).join("\n");
  const cases = locales.flatMap((locale) => legalKinds.map((kind) => ({ locale, kind })));
  const translations = cases.filter(({ locale }) => locale !== defaultLocale);
  const htmlOf = ({ locale, kind }: { locale: Locale; kind: LegalKind }): string =>
    read(pageFile(locale, kind));

  describe("Legal pages", () => {
    it.each(cases)("builds the $kind page in $locale, indexed, with its Twins", (c) => {
      const html = htmlOf(c);
      expect(html).toContain(`<html lang="${c.locale}"`);
      expect(html).toContain("<h1");
      expect(links(html, "canonical")).toEqual([{ href: absolute(localeUrl(c.locale, c.kind)) }]);
      expect(sitemap()).toContain(absolute(localeUrl(c.locale, c.kind)));
      const alternates = links(html, "alternate").filter(({ hreflang }) => hreflang !== undefined);
      expect(sorted(alternates.flatMap(({ hreflang }) => hreflang ?? []))).toEqual(
        sorted([...locales, "x-default"]),
      );
      expect(alternates.find(({ hreflang }) => hreflang === "x-default")?.href).toBe(
        absolute(localeUrl(defaultLocale, c.kind)),
      );
    });

    it.each(cases)("shows the last-updated date of the $kind page in $locale", (c) => {
      const label = config.locales[c.locale]?.dictionary.legal.lastUpdated;
      const match = new RegExp(
        `${regexEscape(label ?? "")}: <time datetime="([\\d-]+)">([^<]+)</time>`,
      ).exec(htmlOf(c));
      expect(match).not.toBeNull();
      const [, iso = "", written = ""] = match ?? [];
      const format = new Intl.DateTimeFormat(c.locale, { dateStyle: "long", timeZone: "UTC" });
      expect(written).toBe(format.format(new Date(iso)));
    });

    it.each(legalKinds)("dates the %s page the same in every Locale", (kind) => {
      const dates = locales.map(
        (locale) => /<time datetime="([\d-]+)">/.exec(htmlOf({ locale, kind }))?.[1],
      );
      expect(dates.every((date) => date !== undefined)).toBe(true);
      expect(new Set(dates).size).toBe(1);
    });

    it.each(translations)(
      "gives the $kind page in $locale the notice that the English version is binding",
      (c) => {
        const notice = config.locales[c.locale]?.dictionary.legal.bindingNotice;
        expect(notice).toBeDefined();
        const english = absolute(localeUrl(defaultLocale, c.kind));
        const [before = "", after = ""] = (notice?.text ?? "").split("{{link}}");
        // The site's `legalPage` places the notice and may style its link; its words stay the same.
        const words = (value: string): string => regexEscape(value.replaceAll(/\s+/g, " ").trim());
        const link = `<a [^>]*href="${regexEscape(english)}"[^>]*> ?${words(notice?.link ?? "")} ?</a>`;
        const html = decodeHtml(htmlOf(c)).replaceAll(/\s+/g, " ");
        expect(html).toMatch(new RegExp(`${words(before)} ?${link} ?${words(after)}`));
      },
    );

    it.each(locales)("links Apple's standard EULA from the Terms in %s", (locale) => {
      expect(htmlOf({ locale, kind: "terms" })).toContain(`href="${stdEula}"`);
    });

    it.each(locales)(
      "links About, both Legal pages and the contact from the footer of every page in %s",
      (locale) => {
        const pages = [
          pageFile(locale, ""),
          notFoundFile(locale),
          pageFile(locale, aboutPath),
          ...legalKinds.map((kind) => pageFile(locale, kind)),
        ];
        for (const page of pages) {
          const footer = /<footer[\s\S]*<\/footer>/.exec(read(page))?.[0] ?? "";
          for (const path of [aboutPath, ...legalKinds]) {
            expect(footer, `${page} ${path}`).toContain(`href="${localeUrl(locale, path)}"`);
          }
          expect(footer, page).toContain(`href="mailto:${config.contact}"`);
        }
      },
    );
  });

  describe("About page", () => {
    it.each(locales)("builds in %s, indexed, with its Twins", (locale) => {
      const html = read(pageFile(locale, aboutPath));
      const url = absolute(localeUrl(locale, aboutPath));
      expect(html).toContain(`<html lang="${locale}"`);
      expect(html).toContain("<h1");
      expect(links(html, "canonical")).toEqual([{ href: url }]);
      expect(sitemap()).toContain(url);
      expect(
        sorted(
          links(html, "alternate")
            .map(({ hreflang }) => hreflang)
            .filter((hreflang) => hreflang !== undefined),
        ),
      ).toEqual(sorted([...locales, "x-default"]));
    });

    it.each(locales)(
      "carries the AboutPage graph in %s, about the app, its main entity the author",
      (locale) => {
        const html = read(pageFile(locale, aboutPath));
        const url = absolute(localeUrl(locale, aboutPath));
        const ids = graphIds(config.url, locale);
        const nodes = jsonLd(html).flatMap((graph) => graph["@graph"]);
        // The page's own heading, in `<main>`: the layout's header may hold an `<h1>` of its own.
        const heading = /<h1\b[^>]*>([\s\S]*?)<\/h1>/.exec(mainOf(html))?.[1] ?? "";
        const title = decodeHtml(heading.replaceAll(/<[^>]*>/g, ""))
          .replaceAll(/\s+/g, " ")
          .trim();
        expect(nodes.filter((node) => node["@type"] === "AboutPage")).toEqual([
          {
            "@type": "AboutPage",
            "@id": `${url}#about`,
            url,
            name: title,
            inLanguage: locale,
            about: { "@id": ids.app },
            mainEntity: { "@id": ids.author },
          },
        ]);
        // The app and the maker it points at are nodes of the same page.
        expect(nodes.map((node) => node["@id"])).toEqual(
          expect.arrayContaining([ids.app, ids.author, ids.publisher]),
        );
      },
    );

    it.each(locales)(
      "shows the maker's postal address, and the tax number if any, in %s",
      (locale) => {
        expect(providerProblems(read(pageFile(locale, aboutPath)), config)).toEqual([]);
      },
    );
  });

  describe("contact address", () => {
    it("is the only address the build gives, in any page, Markdown twin or text file", () => {
      const found = new Set(textFiles(files()).flatMap((file) => read(file).match(address) ?? []));
      expect([...found]).toEqual([config.contact]);
    });

    it("sits inside the email-obfuscation opt-out on every page", () => {
      // A bare redirect page, which Astro writes for a Locale without a Twin, has no layout.
      const pages = textFiles(files()).filter(
        (name) => name.endsWith(".html") && !read(name).includes('http-equiv="refresh"'),
      );
      expect(pages.length).toBeGreaterThan(0);
      for (const file of pages) {
        const [before = "", inside = "", after = ""] = read(file).split(/<!--\/?email_off-->/);
        expect(inside, file).toContain(config.contact);
        expect(before + after, file).not.toMatch(address);
      }
    });
  });
};
