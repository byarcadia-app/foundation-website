import { describe, expect, it } from "vitest";

import { exists, read, readPackageComponents } from "./site.ts";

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

// Each Guide page comes from a Markdown file in src/content/guides/, its article rendered by the
// fixture's `guidePage`.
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

// The fixture names its own `legalPage` and `aboutPage`; the Package keeps the head around them.
describe("the fixture's Legal page and About page components", () => {
  it("renders each Legal page's article with the site's component, the Markdown inside it", () => {
    const html = read("de/privacy/index.html");
    expect(html).toContain(`data-legal-page="privacy"`);
    expect(html).toMatch(
      /<p class="mt-5 text-sm text-slate-500">\s*Zuletzt aktualisiert: <time datetime="2026-12-02">2. Dezember 2026<\/time>/,
    );
    expect(html).toMatch(/<div class="legal-text article-body mt-10">\s*<p>Fixture App ist/);
    expect(read("terms/index.html")).toContain(`data-legal-page="terms"`);
  });

  it("places a translation's binding notice where the site's component puts it", () => {
    expect(read("de/terms/index.html")).toContain(
      `<aside class="mt-6 text-sm italic">Dies ist eine Übersetzung. Verbindlich ist die <a href="https://fixture.example/terms/" class="underline">englische Fassung</a>.</aside>`,
    );
    expect(read("terms/index.html")).not.toContain("<aside");
  });

  it("renders the About page's article with the site's component, the Markdown inside it", () => {
    const html = read("about/index.html");
    expect(html).toContain(`data-about-page="en"`);
    expect(html).toMatch(/<div class="about-text article-body mt-10">\s*<p>Fixture App is made up/);
  });

  it("keeps the Package's AboutPage graph in the head of the About page", () => {
    const head = read("pl/about/index.html").split("</head>")[0] ?? "";
    expect(head).toContain(`"@type":"AboutPage"`);
  });
});

// The second build names no component option, so the Package's own components render every page.
describe("the Package's own Guide page and Guides index components", () => {
  it("renders each Guide page's article: the index link, the two dates, the text, the related Guides", () => {
    const html = readPackageComponents("guides/first-light/index.html");
    expect(html).not.toContain("data-guide-page");
    expect(html).toContain(`<a href="/guides/" class="text-sm underline underline-offset-4">`);
    expect(html).toMatch(/Published <time datetime="2026-11-02">November 2, 2026<\/time>/);
    expect(html).toMatch(/Updated <time datetime="2026-11-20">November 20, 2026<\/time>/);
    expect(html).toMatch(
      /<div class="flex max-w-prose flex-col gap-4 text-lg leading-relaxed">\s*<p>First light/,
    );
    expect(html).toMatch(/aria-labelledby="related-guides"[\s\S]*href="\/guides\/short-days\/"/);
  });

  it("renders each Locale's index: every Guide newest first and the feed, or the empty line", () => {
    const html = readPackageComponents("guides/index.html");
    expect(html).not.toContain("data-guides-index");
    expect(
      [...html.matchAll(/<h2 class="text-2xl font-semibold"><a href="([^"]+)"/g)].map(
        ([, href]) => href,
      ),
    ).toEqual(["/guides/short-days/", "/guides/first-light/"]);
    expect(html).toContain(
      `<a href="/guides/rss.xml" class="text-sm underline underline-offset-4">`,
    );
    expect(readPackageComponents("pl/guides/index.html")).toContain(
      `<p class="max-w-prose text-lg">W tym języku nie ma jeszcze poradników.</p>`,
    );
  });

  it("renders each Legal page's article: the title, the date, the notice first in .article-body", () => {
    const html = readPackageComponents("de/privacy/index.html");
    expect(html).not.toContain("data-legal-page");
    expect(html).toContain(
      [
        `<article class="py-12"><h1 class="text-4xl leading-tight font-bold">Datenschutz</h1>`,
        `<p>Zuletzt aktualisiert: <time datetime="2026-12-02">2. Dezember 2026</time></p>`,
        `<div class="article-body"><p><em>Dies ist eine Übersetzung. Verbindlich ist die `,
        `<a href="https://fixture.example/privacy/">englische Fassung</a>.</em></p>`,
        `<p>Fixture App ist`,
      ].join(""),
    );
    expect(readPackageComponents("privacy/index.html")).toContain(
      `<div class="article-body"><p>Fixture App is`,
    );
  });

  it("renders the About page's article: the title, then the Markdown in .article-body", () => {
    const html = readPackageComponents("about/index.html");
    expect(html).not.toContain("data-about-page");
    expect(html).toContain(
      `<article class="py-12"><h1 class="text-4xl leading-tight font-bold">About</h1><div class="article-body"><p>Fixture App is made up`,
    );
  });
});
