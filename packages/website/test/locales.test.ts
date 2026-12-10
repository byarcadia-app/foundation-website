import { describe, expect, it } from "vitest";

import { localeUrl, sitemapLinks, splitPathname, toLocale, withXDefault } from "../src/locales.ts";
import { createRoutes, toPages } from "../src/routes.ts";
import type { Page } from "../src/routes.ts";

const site = "https://example.test";
const locales = ["en", "de", "pl"];

// The Landing in every Locale; Privacy in en and de; a Guide in en only.
const pages: Page[] = [
  { locale: "en", path: "" },
  { locale: "de", path: "" },
  { locale: "pl", path: "" },
  { locale: "en", path: "privacy" },
  { locale: "de", path: "privacy" },
  { locale: "en", path: "guides/first-steps" },
];

const routes = createRoutes(pages, site, locales);

describe("localeUrl", () => {
  it("keeps the default Locale at the root and prefixes the others", () => {
    expect(localeUrl("en", "")).toBe("/");
    expect(localeUrl("de", "")).toBe("/de/");
    expect(localeUrl("en", "privacy")).toBe("/privacy/");
    expect(localeUrl("pl", "guides/x")).toBe("/pl/guides/x/");
    expect(localeUrl("pl", "/guides/x/")).toBe("/pl/guides/x/");
  });
});

describe("withXDefault", () => {
  it("adds x-default pointing at the default Locale's version", () => {
    expect(
      withXDefault([
        { lang: "de", url: "https://example.test/de/" },
        { lang: "en", url: "https://example.test/" },
      ]),
    ).toEqual([
      { lang: "de", url: "https://example.test/de/" },
      { lang: "en", url: "https://example.test/" },
      { lang: "x-default", url: "https://example.test/" },
    ]);
  });

  it("leaves links with no default-Locale version unchanged", () => {
    const links = [{ lang: "de", url: "https://example.test/de/x/" }];
    expect(withXDefault(links)).toEqual(links);
  });
});

describe("sitemapLinks", () => {
  it("pairs Twins that include the default Locale, with x-default", () => {
    expect(
      sitemapLinks([
        { lang: "en", url: "https://example.test/" },
        { lang: "de", url: "https://example.test/de/" },
      ]),
    ).toEqual([
      { lang: "en", url: "https://example.test/" },
      { lang: "de", url: "https://example.test/de/" },
      { lang: "x-default", url: "https://example.test/" },
    ]);
  });

  it("gives none to Twins without the default Locale, as the head gives none", () => {
    expect(
      sitemapLinks([
        { lang: "de", url: "https://example.test/de/x/" },
        { lang: "pl", url: "https://example.test/pl/x/" },
      ]),
    ).toBeUndefined();
  });

  it("gives none to a page with no Twin", () => {
    expect(sitemapLinks([{ lang: "en", url: "https://example.test/x/" }])).toBeUndefined();
  });
});

describe("splitPathname", () => {
  it("reads the Locale and the path within it", () => {
    expect(splitPathname("/", locales)).toEqual({ locale: "en", path: "" });
    expect(splitPathname("/privacy/", locales)).toEqual({ locale: "en", path: "privacy" });
    expect(splitPathname("/de", locales)).toEqual({ locale: "de", path: "" });
    expect(splitPathname("/pl/guides/x/", locales)).toEqual({ locale: "pl", path: "guides/x" });
  });

  it("reads a first segment that is no Locale of the site as a path in the default Locale", () => {
    expect(splitPathname("/fr/x/", locales)).toEqual({ locale: "en", path: "fr/x" });
    expect(splitPathname("/en/x/", locales)).toEqual({ locale: "en", path: "en/x" });
  });
});

describe("toLocale", () => {
  it("keeps a Locale of the site and falls back to the default for anything else", () => {
    expect(toLocale("de", locales)).toBe("de");
    expect(toLocale("fr", locales)).toBe("en");
    expect(toLocale(undefined, locales)).toBe("en");
  });
});

describe("toPages", () => {
  it("reads the route pathnames Astro resolves, with or without a trailing slash", () => {
    expect(toPages(["/", "/de", "/de/privacy/", "/privacy"], locales)).toEqual([
      { locale: "en", path: "" },
      { locale: "de", path: "" },
      { locale: "de", path: "privacy" },
      { locale: "en", path: "privacy" },
    ]);
  });
});

describe("localesWithPage", () => {
  it("lists the Locales that have the page", () => {
    expect(routes.localesWithPage("")).toEqual(["en", "de", "pl"]);
    expect(routes.localesWithPage("privacy")).toEqual(["en", "de"]);
    expect(routes.localesWithPage("guides/first-steps")).toEqual(["en"]);
    expect(routes.localesWithPage("missing")).toEqual([]);
  });
});

describe("getTwinUrl", () => {
  it("returns the Twin when the target Locale has the page", () => {
    expect(routes.getTwinUrl("/privacy/", "de")).toBe("/de/privacy/");
    expect(routes.getTwinUrl("/de/privacy/", "en")).toBe("/privacy/");
    expect(routes.getTwinUrl("/pl/", "de")).toBe("/de/");
  });

  it("falls back to the Landing of the target Locale when there is no Twin", () => {
    expect(routes.getTwinUrl("/privacy/", "pl")).toBe("/pl/");
    expect(routes.getTwinUrl("/guides/first-steps/", "de")).toBe("/de/");
  });

  it("falls back to the Landing for a path that is no page, such as a 404", () => {
    expect(routes.getTwinUrl("/de/404/", "en")).toBe("/");
    expect(routes.getTwinUrl("/missing/", "pl")).toBe("/pl/");
  });
});

describe("getAlternates", () => {
  it("lists every Locale the page exists in, plus x-default for the default Locale", () => {
    expect(routes.getAlternates("/pl/")).toEqual([
      { hreflang: "en", href: "https://example.test/" },
      { hreflang: "de", href: "https://example.test/de/" },
      { hreflang: "pl", href: "https://example.test/pl/" },
      { hreflang: "x-default", href: "https://example.test/" },
    ]);
  });

  it("lists only the real Twins", () => {
    expect(routes.getAlternates("/privacy/")).toEqual([
      { hreflang: "en", href: "https://example.test/privacy/" },
      { hreflang: "de", href: "https://example.test/de/privacy/" },
      { hreflang: "x-default", href: "https://example.test/privacy/" },
    ]);
  });

  it("is empty for a page with no Twin", () => {
    expect(routes.getAlternates("/guides/first-steps/")).toEqual([]);
    expect(routes.getAlternates("/missing/")).toEqual([]);
  });

  it("is empty when the default Locale has no version of the page", () => {
    const withoutDefault = createRoutes(
      [
        { locale: "de", path: "x" },
        { locale: "pl", path: "x" },
      ],
      site,
      locales,
    );
    expect(withoutDefault.getAlternates("/de/x/")).toEqual([]);
  });
});
