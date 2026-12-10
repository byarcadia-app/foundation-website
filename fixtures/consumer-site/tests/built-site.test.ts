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
