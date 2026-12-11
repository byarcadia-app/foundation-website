import { describe, expect, it } from "vitest";

import { onRequest, prefersMarkdown } from "../../src/ai-seo/middleware.ts";

const site = "https://test.example";
const browser =
  "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8";

describe("prefersMarkdown", () => {
  const cases: Array<[string | null, boolean]> = [
    [browser, false],
    ["*/*", false],
    ["text/*", false],
    [null, false],
    ["", false],
    ["text/markdown", true],
    ["text/markdown, text/html;q=0.9", true],
    ["text/markdown, */*", true],
    ["text/markdown, text/html", true],
    ["text/html, text/markdown", false],
    ["text/html, text/markdown;q=0.1", false],
    ["text/markdown;q=0, */*", false],
    ["TEXT/MARKDOWN; charset=utf-8", true],
  ];

  for (const [accept, expected] of cases) {
    it(`${expected ? "prefers" : "does not prefer"} Markdown for Accept: ${accept}`, () => {
      expect(prefersMarkdown(accept)).toBe(expected);
    });
  }
});

const html =
  (status = 200) =>
  async () =>
    new Response("<!doctype html>", {
      status,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });

const request = (pathname: string, accept?: string, method = "GET") =>
  new Request(`${site}${pathname}`, { method, headers: accept ? { Accept: accept } : {} });

const redirectToPrivacy = async () =>
  new Response(null, { status: 308, headers: { Location: "/privacy/" } });

const rawTwin = async () =>
  new Response("# Privacy", { headers: { "Content-Type": "application/octet-stream" } });

describe("onRequest", () => {
  const twins: Record<string, string> = {
    "/index.md": "# Home",
    "/privacy/index.md": "# Privacy",
    "/404.md": "# Not found",
    "/pl/404.md": "# Nie znaleziono",
    "/noindex-paths.json": JSON.stringify(["/404/", "/pl/guides/"]),
  };
  const env = {
    ASSETS: {
      fetch: async ({ pathname }: URL) =>
        pathname in twins
          ? new Response(twins[pathname])
          : new Response("missing", { status: 404 }),
    },
  };
  it("answers Markdown with the twin, marked as varying by Accept", async () => {
    const response = await onRequest({
      request: request("/privacy/", "text/markdown"),
      env,
      next: html(),
    });

    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("text/markdown; charset=utf-8");
    expect(response.headers.get("Vary")).toBe("Accept");
    expect(response.headers.get("Link")).toBe(`<${site}/privacy/>; rel="canonical"`);
    expect(await response.text()).toBe("# Privacy");
  });

  it("answers a browser with the HTML page, its twin, llms.txt and the ARD manifest linked", async () => {
    const response = await onRequest({ request: request("/", browser), env, next: html() });

    expect(response.headers.get("Content-Type")).toBe("text/html; charset=utf-8");
    expect(response.headers.get("Vary")).toBe("Accept");
    expect(response.headers.get("Link") ?? "").toMatch(
      /<\/index\.md>; rel="alternate"; type="text\/markdown"/,
    );
    expect(response.headers.get("Link") ?? "").toMatch(/<\/llms\.txt>; rel="describedby"/);
    expect(response.headers.get("Link") ?? "").toMatch(/<\/\.well-known\/ard\.json>; rel="ard"/);
  });

  it("leaves the twin link off a noindex page and keeps its other links", async () => {
    for (const path of ["/pl/guides/", "/404/"]) {
      const response = await onRequest({ request: request(path, browser), env, next: html() });
      const link = response.headers.get("Link") ?? "";
      expect(link, path).not.toContain('rel="alternate"');
      expect(link, path).toMatch(/<\/llms\.txt>; rel="describedby"/);
    }
  });

  it("keeps the twin link on a page the list does not name", async () => {
    const response = await onRequest({ request: request("/guides/", browser), env, next: html() });

    expect(response.headers.get("Link") ?? "").toContain(
      '</guides/index.md>; rel="alternate"; type="text/markdown"',
    );
  });

  it("keeps the twin link when the build wrote no list", async () => {
    const bare = { ASSETS: { fetch: async () => new Response("missing", { status: 404 }) } };
    const response = await onRequest({
      request: request("/pl/guides/", browser),
      env: bare,
      next: html(),
    });

    expect(response.headers.get("Link") ?? "").toContain('rel="alternate"');
  });

  it("answers a missing page with the Markdown 404 of its language", async () => {
    const english = await onRequest({
      request: request("/nothing-here", "text/markdown"),
      env,
      next: html(404),
    });
    const polish = await onRequest({
      request: request("/pl/nic-tu-nie-ma/", "text/markdown"),
      env,
      next: html(404),
    });

    expect(english.status).toBe(404);
    expect(english.headers.get("Content-Type")).toBe("text/markdown; charset=utf-8");
    expect(await english.text()).toBe("# Not found");
    expect(polish.status).toBe(404);
    expect(await polish.text()).toBe("# Nie znaleziono");
  });

  it("marks the Markdown 404 noindex and never cached", async () => {
    const response = await onRequest({
      request: request("/nothing-here/", "text/markdown"),
      env,
      next: html(404),
    });

    expect(response.headers.get("X-Robots-Tag")).toBe("noindex");
    expect(response.headers.get("Cache-Control")).toBe("no-store");
  });

  it("answers with the root's Markdown 404 where the first segment has none", async () => {
    const response = await onRequest({
      request: request("/de/nothing-here/", "text/markdown"),
      env,
      next: html(404),
    });

    expect(response.status).toBe(404);
    expect(await response.text()).toBe("# Not found");
  });

  it("keeps the HTML 404 for a browser", async () => {
    const response = await onRequest({
      request: request("/nothing-here", browser),
      env,
      next: html(404),
    });

    expect(response.status).toBe(404);
    expect(response.headers.get("Content-Type")).toBe("text/html; charset=utf-8");
    expect(response.headers.get("Link")).toBe(null);
  });

  it("leaves the redirect to the trailing-slash URL to Pages", async () => {
    const response = await onRequest({
      request: request("/faq", "text/markdown"),
      env,
      next: redirectToPrivacy,
    });

    expect(response.status).toBe(308);
    expect(response.headers.get("Location")).toBe("/privacy/");
  });

  it("serves a twin fetched by its URL as Markdown that points to its page", async () => {
    const response = await onRequest({
      request: request("/privacy/index.md"),
      env,
      next: rawTwin,
    });

    expect(response.headers.get("Content-Type")).toBe("text/markdown; charset=utf-8");
    expect(response.headers.get("Link")).toBe(`<${site}/privacy/>; rel="canonical"`);
    expect(response.headers.get("X-Robots-Tag")).toBe(null);
  });

  it("marks a 404 twin fetched by its URL noindex", async () => {
    for (const path of ["/404.md", "/pl/404.md"]) {
      const response = await onRequest({ request: request(path), env, next: rawTwin });
      expect(response.headers.get("X-Robots-Tag"), path).toBe("noindex");
    }
  });

  it("passes any method but GET and HEAD through", async () => {
    const response = await onRequest({
      request: request("/", "text/markdown", "POST"),
      env,
      next: html(405),
    });

    expect(response.status).toBe(405);
    expect(response.headers.get("Vary")).toBe(null);
  });
});
