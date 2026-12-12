import { describe, expect, it } from "vitest";

import { buildHead } from "../src/head.ts";
import { parseSiteConfig } from "../src/site-config.ts";
import { testConfig } from "./config.ts";

const config = parseSiteConfig(testConfig);
const alternates = [
  { hreflang: "en", href: "https://test.example/" },
  { hreflang: "de", href: "https://test.example/de/" },
  { hreflang: "x-default", href: "https://test.example/" },
];

describe("buildHead", () => {
  it("gives the Landing the site title, the site description and its canonical", () => {
    const head = buildHead({ config, locale: "de", pathname: "/de/", alternates, page: {} });
    expect(head.title).toBe("Test App: ein Test");
    expect(head.description).toBe("Die App, die die Tests prüfen.");
    expect(head.canonical).toBe("https://test.example/de/");
    expect(head.alternates).toEqual(alternates);
  });

  it("sets the page's title in the template", () => {
    const head = buildHead({
      config,
      locale: "en",
      pathname: "/about/",
      alternates: [],
      page: { title: "About", description: "Who makes it." },
    });
    expect(head.title).toBe("About — Test App");
    expect(head.description).toBe("Who makes it.");
  });

  it("keeps an article's title without the site name and makes it an Open Graph article", () => {
    const article = { publishedTime: "2026-01-01", modifiedTime: "2026-02-01" };
    const head = buildHead({
      config,
      locale: "en",
      pathname: "/guides/x/",
      alternates: [],
      page: { title: "How long does the battery last?", article },
    });
    expect(head.title).toBe("How long does the battery last?");
    expect(head.openGraph.type).toBe("article");
    expect(head.article).toEqual(article);
  });

  it("keeps a $ pattern in a page title as it is", () => {
    const head = buildHead({
      config,
      locale: "en",
      pathname: "/x/",
      alternates: [],
      page: { title: "Pay $& once" },
    });
    expect(head.title).toBe("Pay $& once — Test App");
  });

  it("gives a noindex page no canonical and no hreflang", () => {
    const head = buildHead({
      config,
      locale: "en",
      pathname: "/404/",
      alternates,
      page: { noindex: true },
    });
    expect(head.canonical).toBeUndefined();
    expect(head.alternates).toEqual([]);
    expect(head.openGraph.alternateLocales).toEqual([]);
  });

  it("names the page's Open Graph locale, its Twins' and its Locale's image", () => {
    const head = buildHead({ config, locale: "en", pathname: "/", alternates, page: {} });
    expect(head.openGraph).toEqual({
      type: "website",
      locale: "en_US",
      alternateLocales: ["de_DE"],
      image: "https://test.example/og/en.png",
      imageAlt: "Test App",
    });
  });

  it("carries the theme colours, the Smart App Banner and no verification tag unless set", () => {
    const head = buildHead({ config, locale: "en", pathname: "/", alternates, page: {} });
    expect(head.themeColors).toEqual({ light: "#ffffff", dark: "#000000" });
    expect(head.appleItunesApp).toBe("app-id=1234567890");
    expect(head.searchConsoleVerification).toBeUndefined();
    expect(head.bingVerification).toBeUndefined();

    const verified = parseSiteConfig({
      ...testConfig,
      searchConsoleVerification: "abc",
      bingVerification: "DEF",
    });
    const verifiedHead = buildHead({
      config: verified,
      locale: "en",
      pathname: "/",
      alternates,
      page: {},
    });
    expect(verifiedHead.searchConsoleVerification).toBe("abc");
    expect(verifiedHead.bingVerification).toBe("DEF");
  });

  it("refuses a Locale the Site config does not have", () => {
    expect(() =>
      buildHead({ config, locale: "fr", pathname: "/fr/", alternates: [], page: {} }),
    ).toThrow("The Site config has no Locale fr");
  });
});
