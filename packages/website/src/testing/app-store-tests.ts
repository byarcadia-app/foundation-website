import { describe, expect, it } from "vitest";

import { campaignName, pageTypeOf, purchaseLine } from "../app-store.ts";
import type { Placement } from "../app-store.ts";
import { appStoreUrl } from "../campaigns.ts";
import { localeUrl, splitPathname } from "../locales.ts";
import type { Locale } from "../locales.ts";
import { decodeHtml } from "./built-site.ts";
import type { SuiteContext } from "./context.ts";

// The built-site checks of the App Store CTA and its Campaign links.

const placements: readonly Placement[] = ["header", "hero", "close"];

/** One link to the App Store as the page writes it: its URL, what it wraps and the markup after it. */
export type StoreLink = { url: URL; inner: string; after: string };

export const storeLinks = (html: string): StoreLink[] =>
  [...html.matchAll(/<a\b[^>]*\shref="(https?:\/\/(?:apps|itunes)\.apple\.com[^"]*)"[^>]*>/g)].map(
    ({ 0: tag, 1: href = "", index }) => {
      const rest = html.slice(index + tag.length);
      const end = rest.indexOf("</a>");
      return {
        url: new URL(decodeHtml(href)),
        inner: rest.slice(0, end),
        after: rest.slice(end + "</a>".length),
      };
    },
  );

/** A Campaign link carries `ct`; an App Store link without it is a citation, which no check reads. */
export const isCampaignLink = ({ url }: StoreLink): boolean => url.searchParams.has("ct");

/** What keeps the Campaign links of one page from being the app's own, named once each. Empty when none does. */
export const campaignProblems = (
  campaigns: readonly StoreLink[],
  {
    store,
    providerToken,
    named,
  }: { store: string; providerToken: string; named: readonly string[] },
): string[] => {
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const { url } of campaigns) {
    const ct = url.searchParams.get("ct") ?? "";
    if (url.origin + url.pathname !== store) {
      problems.push(`${ct} points at ${url.origin + url.pathname}, not ${store}`);
    }
    if (url.searchParams.get("pt") !== providerToken) {
      problems.push(`${ct} has pt=${url.searchParams.get("pt")}, not ${providerToken}`);
    }
    if (url.searchParams.get("mt") !== "8") {
      problems.push(`${ct} has mt=${url.searchParams.get("mt")}, not 8`);
    }
    if (!named.includes(ct)) {
      problems.push(`${ct} is no name of this page: ${named.join(", ")}`);
    }
    if (seen.has(ct)) {
      problems.push(`${ct} repeats on the page`);
    }
    seen.add(ct);
  }
  return problems;
};

const landingFile = (locale: Locale): string => `${localeUrl(locale, "").slice(1)}index.html`;

/** The URL path a built page answers at: `de/privacy/index.html` → `/de/privacy/`. */
const pathnameOf = (file: string): string => `/${file.replace(/index\.html$/, "")}`;

export const registerAppStoreTests = ({ config, site }: SuiteContext): void => {
  const { read, files } = site;
  const locales = Object.keys(config.locales);
  const store = appStoreUrl(config.appStoreId);

  describe("App Store", () => {
    it.each(locales)(
      "leads the hero and the close of the Landing in %s through Apple's badge",
      (locale) => {
        const { appStore } = config.locales[locale]?.dictionary ?? {};
        const found = storeLinks(read(landingFile(locale)));
        for (const placement of ["hero", "close"] as const) {
          const ct = campaignName("landing", placement, locale);
          const link = found.find(({ url }) => url.searchParams.get("ct") === ct);
          expect(link, ct).toBeDefined();
          // Apple's badge: black in the light scheme, white in the dark one.
          expect(link?.inner).toMatch(
            new RegExp(
              `<source srcset="/_astro/${locale}-white\\.[^"]+\\.svg" media="\\(prefers-color-scheme: dark\\)">`,
            ),
          );
          expect(link?.inner).toMatch(
            new RegExp(`<img src="/_astro/${locale}-black\\.[^"]+\\.svg"`),
          );
          expect(decodeHtml(link?.inner ?? "")).toContain(`alt="${appStore?.action}"`);
          const line = purchaseLine(appStore ?? {});
          const written = /^\s*<p[^>]*>([^<]*)<\/p>/.exec(link?.after ?? "")?.[1];
          const decoded = written === undefined ? undefined : decodeHtml(written);
          expect(decoded, ct).toBe(line === "" ? undefined : line);
        }
      },
    );

    it("makes every Campaign link of the build the app's own store URL, named by page type, placement and Locale, once per page", () => {
      let count = 0;
      for (const file of files().filter((name) => name.endsWith(".html"))) {
        const pathname = pathnameOf(file);
        const { locale } = splitPathname(pathname, locales);
        const type = pageTypeOf(pathname, locales);
        const named = placements.map((placement) => campaignName(type, placement, locale));
        const found = storeLinks(read(file)).filter(isCampaignLink);
        expect(
          campaignProblems(found, { store, providerToken: config.providerToken, named }),
          file,
        ).toEqual([]);
        count += found.length;
      }
      expect(count).toBeGreaterThan(0);
    });
  });
};
