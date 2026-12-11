// The list of noindex pages the build writes beside the Pages Function, which the Function reads
// to leave the twin `Link` header off those pages. It holds the URL path of each noindex page.

/** Where the build writes the list, and where the Function fetches it. */
export const noindexListPath = "/noindex-paths.json";

/** Whether the built page `html` asks search engines to stay away, with a `robots` meta tag. */
export const isNoindexPage = (html: string): boolean =>
  [...html.matchAll(/<meta\b[^>]*>/gi)].some(
    ([tag]) => /\sname="robots"/i.test(tag) && /\scontent="[^"]*\bnoindex\b/i.test(tag),
  );

/**
 * The URL path of the built page `file`, percent-encoded as a request's path is: `x/index.html` →
 * `/x/`, and `x/404.html` → `/x/404/`.
 */
export const pageUrlPath = (file: string): string =>
  encodeURI(`/${file.replace(/index\.html$/, "").replace(/404\.html$/, "404/")}`);

/** The paths in the list's JSON `text`; a text that is no list of strings gives none. */
export const parseNoindexList = (text: string): string[] => {
  try {
    const list: unknown = JSON.parse(text);
    return Array.isArray(list)
      ? list.filter((path): path is string => typeof path === "string")
      : [];
  } catch {
    return [];
  }
};
