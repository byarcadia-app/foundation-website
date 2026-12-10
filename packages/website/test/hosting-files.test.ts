import { describe, expect, it } from "vitest";

import {
  headersFile,
  isPage,
  notFoundMoves,
  redirectSources,
  redirectsFile,
  robotsTxt,
  routeRule,
  routesExclude,
  routesFile,
} from "../src/hosting-files.ts";

const app = { appStoreId: "1234567890", providerToken: "000000" };

describe("robotsTxt", () => {
  it("carries the content signals and the sitemap line", () => {
    const robots = robotsTxt("https://test.example");
    expect(robots).toContain("Content-Signal: search=yes, ai-input=yes, ai-train=yes");
    expect(robots).toContain("Sitemap: https://test.example/sitemap-index.xml");
  });
});

describe("headersFile", () => {
  it("caches the hashed assets for a year", () => {
    expect(headersFile()).toBe("/_astro/*\n  Cache-Control: public, max-age=31536000, immutable\n");
  });

  it("keeps the site's own rules after its own", () => {
    expect(headersFile("/x\n  X-Robots-Tag: noindex\n")).toBe(
      "/_astro/*\n  Cache-Control: public, max-age=31536000, immutable\n\n/x\n  X-Robots-Tag: noindex",
    );
  });
});

describe("redirectsFile", () => {
  it("sends /get to the App Store as the Campaign link site-get with a 302", () => {
    const [source, destination, status] = redirectsFile(app).trim().split(" ");
    const url = new URL(destination ?? "");
    expect(source).toBe("/get");
    expect(status).toBe("302");
    expect(url.origin + url.pathname).toBe("https://apps.apple.com/app/id1234567890");
    expect(url.searchParams.get("ct")).toBe("site-get");
    expect(url.searchParams.get("pt")).toBe("000000");
    expect(url.searchParams.get("mt")).toBe("8");
  });

  it("puts the site's own rules first, since the first match wins", () => {
    const file = redirectsFile(app, "/old /new 301\n");
    expect(file.split("\n")[0]).toBe("/old /new 301");
    expect(redirectSources(file)).toEqual(["/old", "/get"]);
  });
});

describe("redirectSources", () => {
  it("skips comments and blank lines", () => {
    expect(redirectSources("# a comment\n\n/a /b 301\n  /c /d 302  \n")).toEqual(["/a", "/c"]);
  });
});

describe("routeRule", () => {
  it("keeps a fixed source and cuts one with a placeholder or a splat to its fixed part", () => {
    expect(routeRule("/get")).toBe("/get");
    expect(routeRule("/blog/:slug")).toBe("/blog/*");
    expect(routeRule("/old/:id/edit")).toBe("/old/*");
    expect(routeRule("/docs/*")).toBe("/docs/*");
  });

  it("excludes a redirect with a placeholder by the rule that covers it", () => {
    expect(routesExclude(["index.html"], ["/old/:id"])).toEqual(["/old/*"]);
  });
});

describe("routesExclude", () => {
  const files = [
    "index.html",
    "index.md",
    "404.html",
    "robots.txt",
    "sitemap-0.xml",
    "favicon.svg",
    "_astro/a.css",
    "_astro/b.js",
    "og/en.png",
    "og/de.png",
    ".well-known/agent-skills/index.json",
    "de/index.html",
    "de/404.html",
    "de/guides/index.html",
    "de/guides/rss.xml",
    "_headers",
    "_redirects",
  ];

  it("excludes a folder without a page as one rule, and each file beside a page as its own", () => {
    expect(routesExclude(files, ["/get"])).toEqual([
      "/.well-known/*",
      "/_astro/*",
      "/de/guides/rss.xml",
      "/favicon.svg",
      "/get",
      "/og/*",
      "/robots.txt",
      "/sitemap-0.xml",
    ]);
  });

  it("counts a Markdown twin as a page and any other Markdown as a static file", () => {
    expect(isPage("index.md")).toBe(true);
    expect(isPage("de/404.md")).toBe(true);
    expect(isPage(".well-known/agent-skills/test-app/SKILL.md")).toBe(false);
    expect(
      routesExclude(
        ["index.html", "index.md", ".well-known/agent-skills/test-app/SKILL.md", "llms.txt"],
        [],
      ),
    ).toEqual(["/.well-known/*", "/llms.txt"]);
  });

  it("writes _routes.json that runs the Function for every page and nothing else", () => {
    expect(JSON.parse(routesFile(files, ["/get"]))).toEqual({
      version: 1,
      include: ["/*"],
      exclude: routesExclude(files, ["/get"]),
    });
  });

  it("refuses more rules than Cloudflare Pages reads", () => {
    const many = ["index.html", ...Array.from({ length: 100 }, (_, index) => `${index}.png`)];
    expect(() => routesFile(many, [])).toThrow(/_routes.json would hold 101 rules/);
  });
});

describe("notFoundMoves", () => {
  it("moves each prefixed Locale's 404 to the 404.html Cloudflare Pages serves", () => {
    expect(notFoundMoves(["en", "de"])).toEqual([
      { from: "de/404/index.html", to: "de/404.html", folder: "de/404" },
    ]);
  });
});
