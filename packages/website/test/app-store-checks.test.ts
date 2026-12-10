import { describe, expect, it } from "vitest";

import { campaignProblems, isCampaignLink, storeLinks } from "../src/testing/app-store-tests.ts";

const store = "https://apps.apple.com/app/id1234567890";
const named = ["site-guides-header-en", "site-guides-hero-en", "site-guides-close-en"];
const rules = { store, providerToken: "000000", named };

const page = (...hrefs: string[]): string =>
  hrefs.map((href) => `<a href="${href.replaceAll("&", "&amp;")}">x</a>`).join("\n");

const campaign = (ct: string): string => `${store}?pt=000000&ct=${ct}&mt=8`;

/** What the built-site check says of a page: the problems of its Campaign links only. */
const problemsOf = (html: string): string[] =>
  campaignProblems(storeLinks(html).filter(isCampaignLink), rules);

describe("the Campaign link check", () => {
  it("leaves another app's App Store page alone", () => {
    const html = page("https://apps.apple.com/us/app/photopills/id596026805");
    expect(storeLinks(html)).toHaveLength(1);
    expect(problemsOf(html)).toEqual([]);
  });

  it("leaves a citation of the app's own listing alone, with or without pt and mt", () => {
    expect(problemsOf(page("https://apps.apple.com/app/id1234567890"))).toEqual([]);
    expect(problemsOf(page(`${store}?pt=1&mt=8`))).toEqual([]);
  });

  it("accepts the Campaign links of a page beside its citations", () => {
    const html = page(
      campaign("site-guides-hero-en"),
      "https://apps.apple.com/us/app/photopills/id596026805",
      campaign("site-guides-close-en"),
    );
    expect(problemsOf(html)).toEqual([]);
  });

  it("fails a Campaign link that points at another store URL", () => {
    const html = page(
      "https://apps.apple.com/us/app/photopills/id596026805?pt=000000&ct=site-guides-hero-en&mt=8",
    );
    expect(problemsOf(html)).toEqual([expect.stringMatching(/points at .*photopills/)]);
  });

  it("fails a Campaign link with the wrong pt or mt", () => {
    expect(problemsOf(page(`${store}?pt=1&ct=site-guides-hero-en&mt=8`))).toEqual([
      expect.stringMatching(/pt=1/),
    ]);
    expect(problemsOf(page(`${store}?pt=000000&ct=site-guides-hero-en&mt=1`))).toEqual([
      expect.stringMatching(/mt=1/),
    ]);
    expect(problemsOf(page(`${store}?pt=000000&ct=site-guides-hero-en`))).toEqual([
      expect.stringMatching(/mt=null/),
    ]);
  });

  it("fails a ct that is no name of the page, even an empty one", () => {
    expect(problemsOf(page(campaign("site-landing-hero-en")))).toEqual([
      expect.stringMatching(/no name of this page/),
    ]);
    expect(problemsOf(page(campaign("")))).toEqual([expect.stringMatching(/no name of this page/)]);
  });

  it("fails a ct that repeats on the page", () => {
    const html = page(campaign("site-guides-hero-en"), campaign("site-guides-hero-en"));
    expect(problemsOf(html)).toEqual([expect.stringMatching(/repeats on the page/)]);
  });
});
