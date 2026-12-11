import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import type { LoaderContext } from "astro/loaders";
import { afterEach, describe, expect, it, vi } from "vitest";

import { guidesArea } from "../src/guides/area.ts";
import { guideGraph } from "../src/guides/article.ts";
import { formatGuideDate, toIsoDate } from "../src/guides/dates.ts";
import { escapeXml, guidesFeed } from "../src/guides/feed.ts";
import { listGuideIds, readGuideLastmods } from "../src/guides/files.ts";
import { checkGuideLinks, guideLinks, resolveRelated } from "../src/guides/links.ts";
import type { LinkedGuide } from "../src/guides/links.ts";
import {
  emptyGuidesIndexes,
  feedUrl,
  guidePath,
  guideSlug,
  splitGuideId,
  toGuidePages,
} from "../src/guides/paths.ts";
import { guideSchema, guidesLoader } from "../src/guides/schema.ts";
import { parseSiteConfig } from "../src/site-config.ts";
import { xmlProblems, xmlTexts } from "../src/testing/xml.ts";
import { testConfig } from "./config.ts";

const locales = ["en", "de", "pl"];

const dirs: string[] = [];
const tempDir = (): string => {
  const dir = mkdtempSync(join(tmpdir(), "website-guides-"));
  dirs.push(dir);
  return dir;
};
afterEach(() => {
  for (const dir of dirs.splice(0)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

const write = (dir: string, file: string, text: string): void => {
  mkdirSync(join(dir, file, ".."), { recursive: true });
  writeFileSync(join(dir, file), text);
};

describe("splitGuideId", () => {
  it("reads the Locale folder and the slug of a collection id", () => {
    expect(splitGuideId("de/golden-hour", locales)).toEqual({ locale: "de", slug: "golden-hour" });
  });

  it("fails on a folder that is no Locale, a nested file or a slug that is no URL segment", () => {
    expect(() => splitGuideId("fr/golden-hour", locales)).toThrow(/fr\/golden-hour\.md/);
    expect(() => splitGuideId("golden-hour", locales)).toThrow(/golden-hour\.md/);
    expect(() => splitGuideId("en/deep/golden-hour", locales)).toThrow(/deep/);
    expect(() => splitGuideId("en/Golden_Hour", locales)).toThrow(/Golden_Hour/);
    // Astro's loader drops `/index` from an id, so `en/index.md` would load as `en`.
    expect(() => splitGuideId("en/index", locales)).toThrow(/en\/index\.md/);
  });
});

describe("the Guides' paths", () => {
  it("puts a Guide under the Guides index and the feed beside it", () => {
    expect(guidePath("golden-hour")).toBe("guides/golden-hour");
    expect(feedUrl("en")).toBe("/guides/rss.xml");
    expect(feedUrl("de")).toBe("/de/guides/rss.xml");
  });

  it("reads the slug of a Guide's path, and of no other page", () => {
    expect(guideSlug("guides/a")).toBe("a");
    expect(guideSlug("guides")).toBeUndefined();
    expect(guideSlug("privacy")).toBeUndefined();
  });
});

describe("toGuidePages", () => {
  it("lists each Guide and the index of every Locale that has one, in the Site config's order", () => {
    expect(toGuidePages(["en/b", "de/a", "en/a"], locales)).toEqual([
      { locale: "en", path: "guides" },
      { locale: "en", path: "guides/a" },
      { locale: "en", path: "guides/b" },
      { locale: "de", path: "guides" },
      { locale: "de", path: "guides/a" },
    ]);
  });

  it("lists nothing for a Locale with no Guide, whose index is then empty", () => {
    const pages = toGuidePages(["en/a"], locales);
    expect(pages.some(({ locale }) => locale === "pl")).toBe(false);
    expect(emptyGuidesIndexes(pages, locales)).toEqual(["/de/guides/", "/pl/guides/"]);
    expect(toGuidePages([], locales)).toEqual([]);
  });
});

const valid = {
  title: "Golden hour vs blue hour",
  description: "What they are.",
  datePublished: "2026-12-02",
  dateModified: "2026-12-03",
};

describe("guideSchema", () => {
  it("reads the four fields, turns the dates into dates and defaults related to none", () => {
    const guide = guideSchema.parse(valid);
    expect(guide.title).toBe(valid.title);
    expect(guide.datePublished.toISOString()).toBe("2026-12-02T00:00:00.000Z");
    expect(guide.related).toEqual([]);
    expect(guideSchema.parse({ ...valid, related: ["a", "b"] }).related).toEqual(["a", "b"]);
    // YAML reads an unquoted day as a Date already.
    const parsed = guideSchema.parse({ ...valid, datePublished: new Date("2026-12-02") });
    expect(parsed.datePublished.toISOString()).toBe("2026-12-02T00:00:00.000Z");
  });

  it.each(Object.keys(valid))("fails on a missing %s, and names it", (field) => {
    const rest = Object.fromEntries(Object.entries(valid).filter(([key]) => key !== field));
    expect(guideSchema.safeParse(rest).error?.issues.map(({ path }) => path)).toEqual([[field]]);
  });

  it("fails on an empty field, a date that is no date, an empty slug and an unknown field", () => {
    expect(guideSchema.safeParse({ ...valid, title: " " }).success).toBe(false);
    expect(guideSchema.safeParse({ ...valid, dateModified: "soon" }).success).toBe(false);
    // YAML reads an empty value as null and a bare year as a number: neither is a day.
    expect(guideSchema.safeParse({ ...valid, datePublished: null }).success).toBe(false);
    expect(guideSchema.safeParse({ ...valid, datePublished: 2026 }).success).toBe(false);
    expect(guideSchema.safeParse({ ...valid, datePublished: new Date("x") }).success).toBe(false);
    expect(guideSchema.safeParse({ ...valid, related: [""] }).success).toBe(false);
    expect(guideSchema.safeParse({ ...valid, relatd: ["a"] }).success).toBe(false);
  });

  it("fails on a title past 60 characters and a description past 160", () => {
    expect(guideSchema.safeParse({ ...valid, title: "t".repeat(61) }).success).toBe(false);
    expect(guideSchema.safeParse({ ...valid, description: "d".repeat(161) }).success).toBe(false);
  });

  it("fails on a Guide modified before it was published", () => {
    const result = guideSchema.safeParse({ ...valid, datePublished: "2026-12-05" });
    expect(result.error?.issues[0]?.path).toEqual(["dateModified"]);
  });
});

describe("resolveRelated", () => {
  const available = ["a", "b", "c"];

  it("keeps the order of the listed slugs and drops duplicates", () => {
    expect(resolveRelated("a", ["c", "b", "c"], available)).toEqual(["c", "b"]);
    expect(resolveRelated("a", [], available)).toEqual([]);
  });

  it("throws on a slug that names no Guide, and on the Guide itself", () => {
    expect(() => resolveRelated("a", ["b", "missing"], available)).toThrow(/: missing$/);
    expect(() => resolveRelated("a", ["a"], available)).toThrow(/: a$/);
  });
});

describe("guideLinks", () => {
  it("lists the inline and reference links to Guides paths, front matter left out", () => {
    const markdown = [
      "---",
      "note: [x](/guides/front/)",
      "---",
      "See [one](/guides/one/), [two](/de/guides/two#part) and [all](/guides/).",
      "[ext](https://x.org/guides/z/), [img](/guidesx/), [privacy](/privacy/).",
      "",
      "[three]: /pl/guides/three/",
    ].join("\n");
    expect(guideLinks(markdown)).toEqual([
      "/guides/one/",
      "/de/guides/two/",
      "/guides/",
      "/pl/guides/three/",
    ]);
  });

  it("leaves out files under a Guides path, and links shown as code", () => {
    const markdown = [
      "[Subscribe](/guides/rss.xml) and ![chart](/de/guides/chart.png).",
      "Write `[x](/guides/inline/)` to link a Guide.",
      "",
      "```md",
      "[y](/guides/fenced/)",
      "```",
      "",
      "Then [real](/guides/real/).",
    ].join("\n");
    expect(guideLinks(markdown)).toEqual(["/guides/real/"]);
  });
});

const guide = (overrides: Partial<LinkedGuide>): LinkedGuide => ({
  locale: "en",
  slug: "a",
  related: [],
  body: "",
  ...overrides,
});

describe("checkGuideLinks", () => {
  const pages = toGuidePages(["en/a", "en/b", "de/a"], locales);

  it("accepts related Guides of the Locale and links to Guides that exist", () => {
    const body = "[b](/guides/b/), [twin](/de/guides/a/) and [all](/guides/).";
    expect(() =>
      checkGuideLinks([guide({ related: ["b"], body }), guide({ slug: "b" })], pages, locales),
    ).not.toThrow();
  });

  it("fails on an unknown or self related slug, naming the file", () => {
    expect(() => checkGuideLinks([guide({ related: ["c"] })], pages, locales)).toThrow(
      /src\/content\/guides\/en\/a\.md: .*: c/,
    );
    expect(() => checkGuideLinks([guide({ related: ["a"] })], pages, locales)).toThrow(/: a/);
  });

  it("fails on a related slug that exists only in another Locale", () => {
    expect(() =>
      checkGuideLinks([guide({ locale: "de", related: ["b"] })], pages, locales),
    ).toThrow(/de\/a\.md/);
  });

  it("fails on a link in the text to a Guide that does not exist, or to an empty index", () => {
    expect(() =>
      checkGuideLinks([guide({ body: "[gone](/guides/gone/)" })], pages, locales),
    ).toThrow(/the link \/guides\/gone\/ names no Guide/);
    expect(() => checkGuideLinks([guide({ body: "[pl](/pl/guides/)" })], pages, locales)).toThrow(
      /\/pl\/guides\//,
    );
    expect(() => checkGuideLinks([guide({ body: "[b](/de/guides/b/)" })], pages, locales)).toThrow(
      /\/de\/guides\/b\//,
    );
  });

  it("names every broken link in one error", () => {
    const body = "[x](/guides/x/) [y](/guides/y/)";
    expect(() => checkGuideLinks([guide({ related: ["z"], body })], pages, locales)).toThrow(
      /: z\n.*\/guides\/x\/.*\n.*\/guides\/y\//,
    );
  });
});

describe("the Guides' dates", () => {
  const date = new Date("2026-12-02T00:00:00Z");

  it("writes the calendar day in UTC", () => {
    expect(toIsoDate(date)).toBe("2026-12-02");
    expect(toIsoDate(new Date("2026-12-02T23:59:59Z"))).toBe("2026-12-02");
  });

  it("writes the day in each Locale's own way, on the same day in every time zone", () => {
    expect(formatGuideDate(date, "en")).toBe("December 2, 2026");
    expect(formatGuideDate(date, "de")).toBe("2. Dezember 2026");
    expect(formatGuideDate(date, "pl")).toBe("2 grudnia 2026");
  });
});

describe("guidesFeed", () => {
  const feed = guidesFeed({
    title: "Test App: Guides",
    description: "Answers <with> sources & more",
    url: "https://test.example/guides/",
    self: "https://test.example/guides/rss.xml",
    language: "en",
    items: [
      {
        title: `What's "first light" & when?`,
        description: "It's early.",
        url: "https://test.example/guides/first-light/",
        published: new Date("2026-12-02T00:00:00Z"),
      },
    ],
  });

  it("is well-formed XML, with every reserved character as an entity", () => {
    expect(xmlProblems(feed)).toEqual([]);
    expect(feed).toContain("<title>What&apos;s &quot;first light&quot; &amp; when?</title>");
    expect(xmlTexts(feed, "title")).toEqual(["Test App: Guides", `What's "first light" & when?`]);
    expect(xmlTexts(feed, "description")[0]).toBe("Answers <with> sources & more");
  });

  it("carries the channel's language and each item's link, guid and RFC 822 date", () => {
    expect(feed).toMatch(/^<\?xml version="1\.0" encoding="UTF-8"\?>\n<rss version="2\.0"/);
    expect(xmlTexts(feed, "language")).toEqual(["en"]);
    expect(xmlTexts(feed, "guid")).toEqual(["https://test.example/guides/first-light/"]);
    expect(xmlTexts(feed, "pubDate")).toEqual(["Wed, 02 Dec 2026 00:00:00 GMT"]);
  });

  it("is a valid feed with no item for a Locale with no Guide", () => {
    const empty = guidesFeed({
      title: "T",
      description: "D",
      url: "https://test.example/pl/guides/",
      self: "https://test.example/pl/guides/rss.xml",
      language: "pl",
      items: [],
    });
    expect(xmlProblems(empty)).toEqual([]);
    expect(empty).not.toContain("<item>");
  });

  it("escapes the five characters XML reserves", () => {
    expect(escapeXml(`<a href="x">Tom's & Jerry</a>`)).toBe(
      "&lt;a href=&quot;x&quot;&gt;Tom&apos;s &amp; Jerry&lt;/a&gt;",
    );
  });
});

describe("xmlProblems", () => {
  it("finds a loose ampersand, an HTML-only entity, a stray < and unbalanced tags", () => {
    expect(xmlProblems("<a>Tom & Jerry</a>")).toEqual([expect.stringMatching(/loose &/)]);
    expect(xmlProblems("<a>it&rsquo;s</a>")).toEqual([expect.stringMatching(/loose &/)]);
    expect(xmlProblems("<a>1 < 2</a>")).toEqual([expect.stringMatching(/stray </)]);
    expect(xmlProblems("<a><b></a>")).toContainEqual(expect.stringMatching(/<\/a> closes <b>/));
    expect(xmlProblems("<a/><b/>")).toEqual(["2 root elements, not 1"]);
  });
});

describe("guideGraph", () => {
  it("describes a Guide as an Article by the maker, about the app, beside those nodes", () => {
    const { "@graph": graph } = guideGraph({
      config: parseSiteConfig(testConfig),
      locale: "de",
      description: "Die App.",
      url: "https://test.example/de/guides/a/",
      title: "A",
      summary: "D",
      image: "https://test.example/og/de.png",
      datePublished: "2026-12-02",
      dateModified: "2026-12-03",
    });
    expect(graph[0]).toMatchObject({
      "@type": "Article",
      "@id": "https://test.example/de/guides/a/#article",
      headline: "A",
      description: "D",
      mainEntityOfPage: "https://test.example/de/guides/a/",
      inLanguage: "de",
      author: { "@id": "https://test.example/#author" },
      publisher: { "@id": "https://test.example/#publisher" },
      about: { "@id": "https://test.example/de/#app" },
    });
    expect(graph.map((node) => node["@id"])).toEqual([
      "https://test.example/de/guides/a/#article",
      "https://test.example/de/#app",
      "https://test.example/#author",
      "https://test.example/#publisher",
    ]);
  });
});

describe("listGuideIds", () => {
  it("lists every <locale>/<slug>.md in path order, and nothing else", () => {
    const dir = tempDir();
    write(dir, "en/b.md", "");
    write(dir, "en/a.md", "");
    write(dir, "de/a.md", "");
    write(dir, "en/notes.txt", "");
    write(dir, "README.md", "");
    write(dir, "en/drafts/c.md", "");
    expect(listGuideIds(dir)).toEqual(["de/a", "en/a", "en/b"]);
  });

  it("lists nothing when the folder does not exist", () => {
    expect(listGuideIds(join(tempDir(), "missing"))).toEqual([]);
  });
});

// Astro's glob loader reads the store and the logger first, so a context whose every other member
// throws shows whether the loader went on to the glob: it did if `load` rejects.
// A member that throws on any read shows whether the loader went on to Astro's glob loader.
const untouched = (): object =>
  new Proxy(
    {},
    {
      get: () => {
        throw new Error("glob ran");
      },
    },
  );

const loaderContext = (
  root: string,
  options: { watcher?: object; store?: object } = {},
): LoaderContext =>
  // SAFETY: a test double; the loader reads `config.root`, `watcher` and `store.clear`, and the glob loader throws on the rest.
  ({
    config: { root: pathToFileURL(`${root}/`) },
    logger: untouched(),
    store: options.store ?? untouched(),
    watcher: options.watcher,
  }) as LoaderContext;

describe("guidesLoader", () => {
  it("loads nothing from a build of a site with no Guides folder or an empty one, and empties the store", async () => {
    const dir = tempDir();
    const clear = vi.fn();
    await expect(
      guidesLoader().load(loaderContext(dir, { store: { clear } })),
    ).resolves.toBeUndefined();
    mkdirSync(join(dir, "src/content/guides"), { recursive: true });
    await expect(
      guidesLoader().load(loaderContext(dir, { store: { clear } })),
    ).resolves.toBeUndefined();
    expect(clear).toHaveBeenCalledTimes(2);
  });

  it("hands a site with a Guide to Astro's glob loader", async () => {
    const dir = tempDir();
    write(dir, "src/content/guides/en/a.md", "");
    await expect(guidesLoader().load(loaderContext(dir))).rejects.toThrow("glob ran");
  });

  it("hands the dev server to the glob loader even with no Guide, so a first Guide shows", async () => {
    await expect(guidesLoader().load(loaderContext(tempDir(), { watcher: {} }))).rejects.toThrow(
      "glob ran",
    );
  });
});

describe("readGuideLastmods", () => {
  it("reads each built Guide's modified day by its absolute URL", () => {
    const dir = tempDir();
    write(
      dir,
      "guides/a/index.html",
      `<meta property="article:modified_time" content="2026-12-03">`,
    );
    write(
      dir,
      "de/guides/a/index.html",
      `<meta property="article:modified_time" content="2026-12-04">`,
    );
    write(dir, "guides/index.html", "<title>Guides</title>");
    const pages = toGuidePages(["en/a", "de/a"], locales);
    expect(readGuideLastmods(dir, pages, "https://test.example")).toEqual(
      new Map([
        ["https://test.example/guides/a/", "2026-12-03"],
        ["https://test.example/de/guides/a/", "2026-12-04"],
      ]),
    );
  });
});

/** A site root with the Guide `a` in English and German. */
const site = (): URL => {
  const root = tempDir();
  write(root, "src/content/guides/en/a.md", "");
  write(root, "src/content/guides/de/a.md", "");
  return pathToFileURL(`${root}/`);
};

describe("guidesArea", () => {
  it("injects a Guide route, an index and a feed in every Locale", () => {
    const area = guidesArea({ root: site(), locales, site: "https://test.example" });
    expect(area.routes.map(({ pattern }) => pattern)).toEqual([
      "/guides",
      "/guides/[slug]",
      "/guides/rss.xml",
      "/de/guides",
      "/de/guides/[slug]",
      "/de/guides/rss.xml",
      "/pl/guides",
      "/pl/guides/[slug]",
      "/pl/guides/rss.xml",
    ]);
  });

  it("adds the Guide pages to the site's and drops the index of a Locale with no Guide", () => {
    const area = guidesArea({ root: site(), locales, site: "https://test.example" });
    const sitePages = [
      { locale: "en", path: "" },
      { locale: "en", path: "guides" },
      { locale: "pl", path: "guides" },
    ];
    expect(area.withGuidePages(sitePages)).toEqual([
      { locale: "en", path: "" },
      { locale: "en", path: "guides" },
      { locale: "en", path: "guides/a" },
      { locale: "de", path: "guides" },
      { locale: "de", path: "guides/a" },
    ]);
  });

  it("keeps an empty Locale's index out of the sitemap", () => {
    const area = guidesArea({ root: site(), locales, site: "https://test.example" });
    expect(area.inSitemap("https://test.example/pl/guides/")).toBe(false);
    expect(area.inSitemap("https://test.example/de/guides/")).toBe(true);
    expect(area.inSitemap("https://test.example/guides/a/")).toBe(true);
  });

  it("finds a Guide added later, and tells a Guide file from any other", () => {
    const root = site();
    const area = guidesArea({ root, locales, site: "https://test.example" });
    const guides = fileURLToPath(new URL("src/content/guides/", root));
    expect(area.relist()).toBe(false);
    write(guides, "pl/a.md", "");
    expect(area.relist()).toBe(true);
    expect(area.inSitemap("https://test.example/pl/guides/")).toBe(true);
    expect(area.isGuideFile(join(guides, "pl/a.md"))).toBe(true);
    expect(area.isGuideFile(fileURLToPath(new URL("src/pages/index.astro", root)))).toBe(false);
  });

  it("fails on a Guide file outside a Locale folder of the Site config", () => {
    const root = site();
    write(fileURLToPath(root), "src/content/guides/fr/a.md", "");
    expect(() => guidesArea({ root, locales, site: "https://test.example" })).toThrow(/fr\/a\.md/);
  });
});
