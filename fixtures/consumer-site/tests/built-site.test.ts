import { describe, expect, it } from "vitest";

import { exists, read } from "./site.ts";

// The seam every later ticket tests through: the suite reads the built output, never the source.
describe("the built fixture site", () => {
  it("writes the Landing", () => {
    expect(exists("index.html")).toBe(true);
    expect(read("index.html")).toContain("<h1");
  });

  it("links a stylesheet that carries Tailwind's output", () => {
    const href = /<link rel="stylesheet" href="([^"]+)"/.exec(read("index.html"))?.[1];
    expect(href).toBeDefined();
    expect(read(href?.replace(/^\//, "") ?? "")).toContain(".text-2xl");
  });
});

// The fixture writes no Guide page of its own: each comes from a Markdown file in src/content/guides/.
describe("the fixture's Guides", () => {
  it("builds a page for each Guide file, in its own Locale only", () => {
    for (const page of [
      "guides/first-light/",
      "guides/short-days/",
      "de/guides/first-light/",
      "de/guides/winter-light/",
    ]) {
      expect(exists(`${page}index.html`), page).toBe(true);
    }
    expect(exists("de/guides/short-days/index.html")).toBe(false);
    expect(exists("pl/guides/first-light/index.html")).toBe(false);
  });

  it("lists the Guides on the Landing of a Locale that has them, and only there", () => {
    expect(read("index.html")).toContain(`id="guides-title"`);
    expect(read("de/index.html")).toContain(`id="guides-title"`);
    expect(read("pl/index.html")).not.toContain(`id="guides-title"`);
  });

  it("keeps the apostrophe and the ampersand of a title in the feed, as XML entities", () => {
    expect(read("guides/rss.xml")).toContain(
      "<title>What&apos;s first light &amp; when does it start?</title>",
    );
  });

  it("links a Guide to its related Guides", () => {
    expect(read("guides/first-light/index.html")).toMatch(
      /aria-labelledby="related-guides"[\s\S]*href="\/guides\/short-days\/"/,
    );
  });
});

// The fixture names its own `guidePage` and `guidesIndex`; the Package keeps the head around them.
describe("the fixture's Guide page and Guides index components", () => {
  it("renders each Guide page's article with the site's component, the Guide's text inside it", () => {
    const html = read("de/guides/first-light/index.html");
    expect(html).toContain(`data-guide-page="first-light"`);
    expect(html).toMatch(/<a href="\/de\/about\/" rel="author"[^>]*>\s*Fixture Maker\s*<\/a>/);
    expect(html).toMatch(/<div class="guide-text max-w-prose">\s*<p>/);
    expect(read("guides/first-light/index.html")).toContain(
      `<time datetime="2026-11-20">November 20, 2026</time>`,
    );
  });

  it("keeps the Package's head on a Guide page: the Article JSON-LD and the feed link", () => {
    const html = read("guides/first-light/index.html");
    expect(html).toContain(`"@type":"Article"`);
    expect(html).toContain(`<link rel="alternate" type="application/rss+xml"`);
  });

  it("renders each Locale's index with the site's component, a thumbnail per Guide", () => {
    const html = read("guides/index.html");
    expect(html).toContain("data-guides-index");
    expect([...html.matchAll(/data-thumbnail="([^"]+)"/g)].map(([, slug]) => slug)).toEqual([
      "short-days",
      "first-light",
    ]);
    expect(html).toContain(`href="/guides/rss.xml"`);
  });

  it("renders the index of a Locale with no Guide with the site's component, still noindex", () => {
    const html = read("pl/guides/index.html");
    expect(html).toContain("data-guides-index");
    expect(html).not.toContain("data-thumbnail");
    expect(html).toContain(`<meta name="robots" content="noindex"`);
  });
});
