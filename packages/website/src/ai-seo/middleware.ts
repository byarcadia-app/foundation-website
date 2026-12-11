// The Pages Function of a Consumer Site, which its `functions/_middleware.ts` re-exports. A client that
// prefers text/markdown gets the page's Markdown twin, or the Markdown 404 for a page that does not
// exist; everyone else gets the HTML page. Both carry `Vary: Accept`, since one URL answers with two
// bodies. It reads nothing but the request and the build output, so the Function bundles no Site
// config, and it types the Pages context itself, so the site needs no Workers types. The pages that
// carry `noindex` come from a list the build writes, never from the HTML.

import { noindexListPath, parseNoindexList } from "./noindex.ts";

export type PagesContext = {
  request: Request;
  env: { ASSETS: { fetch: (input: URL) => Promise<Response> } };
  next: () => Promise<Response>;
};

const markdownType = "text/markdown; charset=utf-8";

type Match = {
  q: number;
  /** 2 for the exact type, 1 for its `major/*` range, 0 for `*\/*`. */
  specificity: number;
  index: number;
};

/** 2 for the exact type, 1 for its `major/*` range, 0 for `*\/*`, -1 for any other. */
const specificityOf = (name: string, type: string, major: string | undefined): number => {
  if (name === type) {
    return 2;
  }
  if (name === `${major}/*`) {
    return 1;
  }
  return name === "*/*" ? 0 : -1;
};

/** The media range of `accept` that applies to `type`: its most specific match, the first one on a tie (RFC 9110). */
const matchOf = (accept: string, type: string): Match | undefined => {
  const [major] = type.split("/");
  let best: Match | undefined;

  for (const [index, range] of accept.split(",").entries()) {
    const [name = "", ...params] = range.split(";").map((part) => part.trim().toLowerCase());
    const specificity = specificityOf(name, type, major);
    if (specificity >= 0 && !(best && best.specificity >= specificity)) {
      const q = Number(params.find((param) => param.startsWith("q="))?.slice(2) ?? 1);
      best = { q: Number.isNaN(q) ? 1 : q, specificity, index };
    }
  }

  return best;
};

/**
 * Whether `accept` asks for Markdown over HTML: a higher q-value, or on a tie a named `text/markdown`
 * over a wildcard, then the one listed first. A browser's `text/html, …, *\/*;q=0.8` and a bare
 * any-type range stay HTML.
 */
export const prefersMarkdown = (accept: string | null): boolean => {
  const markdown = accept ? matchOf(accept, "text/markdown") : undefined;
  if (!accept || !markdown || markdown.q <= 0) {
    return false;
  }
  const html = matchOf(accept, "text/html");
  if (!html || markdown.q !== html.q) {
    return !html || markdown.q > html.q;
  }
  return markdown.specificity === html.specificity
    ? markdown.index < html.index
    : markdown.specificity > html.specificity;
};

const withHeaders = (
  response: Response,
  headers: Record<string, string>,
  status = response.status,
): Response => {
  const result = new Response(response.body, { status, headers: response.headers });
  for (const [name, value] of Object.entries(headers)) {
    result.headers.set(name, value);
  }
  return result;
};

/**
 * The Markdown 404 for `url`: its Locale's, where the first segment of its path names a Locale that
 * has one, or the default Locale's at the root.
 */
const notFoundTwin = async (url: URL, assets: PagesContext["env"]["ASSETS"]): Promise<Response> => {
  const [first = ""] = url.pathname.split("/").filter(Boolean);
  if (/^[a-z]{2,3}$/.test(first)) {
    const twin = await assets.fetch(new URL(`/${first}/404.md`, url));
    if (twin.ok) {
      return twin;
    }
  }
  return assets.fetch(new URL("/404.md", url));
};

/** Whether the build listed the path of `url` as a noindex page; a missing list names none. */
const isNoindex = async (url: URL, assets: PagesContext["env"]["ASSETS"]): Promise<boolean> => {
  const list = await assets.fetch(new URL(noindexListPath, url));
  return list.ok && parseNoindexList(await list.text()).includes(url.pathname);
};

export const onRequest = async ({ request, env, next }: PagesContext): Promise<Response> => {
  const url = new URL(request.url);
  if (request.method !== "GET" && request.method !== "HEAD") {
    return next();
  }

  // A twin fetched by its own URL: the HTML page stays the one to index, and a 404 twin is none.
  if (url.pathname.endsWith(".md")) {
    const twin = await next();
    const page = url.pathname.endsWith("/index.md")
      ? url.pathname.slice(0, -"index.md".length)
      : undefined;
    return twin.ok
      ? withHeaders(twin, {
          "Content-Type": markdownType,
          ...(page && { Link: `<${new URL(page, url).href}>; rel="canonical"` }),
          ...(url.pathname.endsWith("/404.md") && { "X-Robots-Tag": "noindex" }),
        })
      : twin;
  }

  const markdown = prefersMarkdown(request.headers.get("Accept"));

  if (markdown && url.pathname.endsWith("/")) {
    const twin = await env.ASSETS.fetch(new URL(`${url.pathname}index.md`, url));
    if (twin.ok) {
      return withHeaders(twin, {
        "Content-Type": markdownType,
        Vary: "Accept",
        Link: `<${url.origin}${url.pathname}>; rel="canonical"`,
      });
    }
  }

  const page = await next();

  if (markdown && page.status === 404) {
    const twin = await notFoundTwin(url, env.ASSETS);
    if (twin.ok) {
      return withHeaders(
        twin,
        {
          "Content-Type": markdownType,
          Vary: "Accept",
          "Cache-Control": "no-store",
          "X-Robots-Tag": "noindex",
        },
        404,
      );
    }
  }

  const response = withHeaders(page, {});
  response.headers.append("Vary", "Accept");
  if (
    page.ok &&
    url.pathname.endsWith("/") &&
    page.headers.get("Content-Type")?.startsWith("text/html")
  ) {
    // A noindex page has no twin worth pointing at: the head leaves its twin link off too.
    if (!(await isNoindex(url, env.ASSETS))) {
      response.headers.append(
        "Link",
        `<${url.pathname}index.md>; rel="alternate"; type="text/markdown"`,
      );
    }
    response.headers.append("Link", '</llms.txt>; rel="describedby"; type="text/plain"');
    response.headers.append("Link", '</.well-known/ard.json>; rel="ard"; type="application/json"');
  }
  return response;
};
