import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import {
  appStoreLink,
  badgeWidth,
  campaignName,
  pageTypeOf,
  purchaseLine,
} from "../src/app-store.ts";
import type { Placement } from "../src/app-store.ts";
import { parseSiteConfig } from "../src/site-config.ts";
import { testConfig } from "./config.ts";

const config = parseSiteConfig(testConfig);
const locales = Object.keys(config.locales);

describe("pageTypeOf", () => {
  it("names the page type in every Locale", () => {
    expect(pageTypeOf("/", locales)).toBe("landing");
    expect(pageTypeOf("/de/", locales)).toBe("landing");
    expect(pageTypeOf("/guides/", locales)).toBe("guides");
    expect(pageTypeOf("/de/guides/golden-hour/", locales)).toBe("guides");
    expect(pageTypeOf("/de/about/", locales)).toBe("about");
    expect(pageTypeOf("/privacy/", locales)).toBe("legal");
    expect(pageTypeOf("/de/terms/", locales)).toBe("legal");
    expect(pageTypeOf("/de/404/", locales)).toBe("other");
  });
});

describe("appStoreLink", () => {
  const pages = [
    { pathname: "", type: "landing" },
    { pathname: "guides/golden-hour", type: "guides" },
    { pathname: "about", type: "about" },
    { pathname: "privacy", type: "legal" },
    { pathname: "terms", type: "legal" },
  ];

  it.each(locales)(
    "names every link after its page type, its placement and the Locale %s",
    (locale) => {
      for (const { pathname, type } of pages) {
        for (const placement of ["header", "hero", "close"] as const satisfies Placement[]) {
          const prefix = locale === "en" ? "" : `/${locale}`;
          const url = new URL(
            appStoreLink({
              config,
              locales,
              locale,
              pathname: `${prefix}/${pathname}/`,
              placement,
            }),
          );
          expect(url.origin + url.pathname).toBe("https://apps.apple.com/app/id1234567890");
          expect(url.searchParams.get("ct")).toBe(`site-${type}-${placement}-${locale}`);
          expect(url.searchParams.get("pt")).toBe(config.providerToken);
          expect(url.searchParams.get("mt")).toBe("8");
        }
      }
    },
  );

  it("takes the provider token from the Site config", () => {
    const url = new URL(
      appStoreLink({
        config: { ...config, providerToken: "424242" },
        locales,
        locale: "en",
        pathname: "/",
        placement: "hero",
      }),
    );
    expect(url.searchParams.get("pt")).toBe("424242");
  });
});

describe("campaignName", () => {
  it("joins the page type, the placement and the Locale", () => {
    expect(campaignName("guides", "close", "de")).toBe("site-guides-close-de");
  });
});

describe("purchaseLine", () => {
  it("puts the price before what the purchase is", () => {
    expect(purchaseLine({ price: "4,99 €", purchase: "Einmal kaufen" })).toBe(
      "4,99 € · Einmal kaufen",
    );
  });

  it("gives what exists, and nothing when neither does", () => {
    expect(purchaseLine({ purchase: "Einmal kaufen" })).toBe("Einmal kaufen");
    expect(purchaseLine({ price: "4,99 €" })).toBe("4,99 €");
    expect(purchaseLine({})).toBe("");
  });
});

const badgeOf = (locale: string, variant: "black" | "white"): string =>
  readFileSync(new URL(`../src/assets/badges/${locale}-${variant}.svg`, import.meta.url), "utf8");

describe("the badges the Package ships", () => {
  // The names Apple's artwork carries: `es` is its Latin American Spanish, `ESMX`.
  it.each([
    ["en", "US-UK"],
    ["de", "DE"],
    ["es", "ESMX"],
    ["fr", "FR"],
    ["nl", "NL"],
    ["pl", "PL"],
  ])("are Apple's artwork in %s, black and white", (locale, apple) => {
    const name = `<title>Download_on_the_App_Store_Badge_${apple}_RGB_`;
    expect(badgeOf(locale, "black")).toContain(`${name}blk_`);
    expect(badgeOf(locale, "white")).toContain(`${name}wht_`);
  });

  it("are as wide as their artwork at the height of the CTA, so none is stretched", () => {
    expect(badgeWidth(badgeOf("en", "black"), 40)).toBe(120);
    expect(badgeWidth(badgeOf("fr", "black"), 40)).toBe(127);
    expect(badgeWidth(badgeOf("fr", "white"), 48)).toBe(152);
  });

  it("take the width from any viewBox a site's own file writes", () => {
    expect(badgeWidth(`<svg viewBox='0,0,240,80'></svg>`, 40)).toBe(120);
    expect(badgeWidth(`<svg viewBox="-2 -2 126.5 40"></svg>`, 40)).toBe(127);
  });

  it("get no width from a file without a viewBox", () => {
    expect(badgeWidth(`<svg width="120" height="40"></svg>`, 40)).toBeUndefined();
  });
});
