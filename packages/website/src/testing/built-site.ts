import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";

// What a test reads of a built site: the files the build wrote, never how the build made them.

/** A link tag's `href`, with its `hreflang` when it has one. */
export type Link = { hreflang?: string; href: string };

/** The reader of one build output directory. */
export type BuiltSite = {
  /** Whether the build wrote the file at `path`, such as `de/index.html`. */
  exists: (path: string) => boolean;
  /** The text of the file at `path`. */
  read: (path: string) => string;
  /** Every file the build wrote, as `/`-separated paths relative to the output directory. */
  files: () => string[];
  /** The width and height of the PNG at `path`, from its IHDR chunk. */
  pngSize: (path: string) => { width: number; height: number };
};

/** The reader of the output at `dir`, read only when a test calls it. */
export const builtSite = (dir: () => string): BuiltSite => ({
  exists: (path) => existsSync(join(dir(), path)),
  read: (path) => readFileSync(join(dir(), path), "utf8"),
  files: () =>
    readdirSync(dir(), { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => relative(dir(), join(entry.parentPath, entry.name)).split(sep).join("/")),
  pngSize: (path) => {
    const bytes = readFileSync(join(dir(), path));
    return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
  },
});

const entities: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  "#39": "'",
  "#x27": "'",
};

/** `html` with the entities the build escapes text with turned back into their characters. */
export const decodeHtml = (html: string): string =>
  html.replaceAll(/&(amp|lt|gt|quot|#39|#x27);/g, (match, name: string) => entities[name] ?? match);

const attribute = (tag: string, name: string): string | undefined => {
  const value = new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1];
  return value === undefined ? undefined : decodeHtml(value);
};

/** The `<link>` tags of `html` with the given `rel`, in document order. */
export const links = (html: string, rel: string): Link[] =>
  [...html.matchAll(/<link\b[^>]*>/g)].flatMap(([tag]) => {
    if (attribute(tag, "rel") !== rel) {
      return [];
    }
    const href = attribute(tag, "href");
    const hreflang = attribute(tag, "hreflang");
    return href === undefined ? [] : [{ href, ...(hreflang !== undefined && { hreflang }) }];
  });

/** Every `<meta>` `content` whose `name` or `property` is `key`, in document order. */
export const metaAll = (html: string, key: string): string[] =>
  [...html.matchAll(/<meta\b[^>]*>/g)].flatMap(([tag]) => {
    const content = attribute(tag, "content");
    const matches = attribute(tag, "name") === key || attribute(tag, "property") === key;
    return matches && content !== undefined ? [content] : [];
  });

/** The `content` of the first `<meta>` whose `name` or `property` is `key`, or `undefined`. */
export const meta = (html: string, key: string): string | undefined => metaAll(html, key)[0];

/** The text of `<title>`. */
export const title = (html: string): string | undefined => {
  const text = /<title>([^<]*)<\/title>/.exec(html)?.[1];
  return text === undefined ? undefined : decodeHtml(text);
};

/** The `<loc>` of every URL of a sitemap. */
export const sitemapUrls = (xml: string): string[] =>
  [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url = ""]) => url);

/** The language links of one `<url>` of a sitemap, as `{ hreflang, href }`. */
export const sitemapAlternates = (
  xml: string,
  url: string,
): Array<{ hreflang: string; href: string }> => {
  const entry = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)]
    .map(([, body = ""]) => body)
    .find((body) => body.includes(`<loc>${url}</loc>`));
  return [...(entry ?? "").matchAll(/<xhtml:link\b[^>]*>/g)].flatMap(([tag]) => {
    const hreflang = attribute(tag, "hreflang");
    const href = attribute(tag, "href");
    return hreflang === undefined || href === undefined ? [] : [{ hreflang, href }];
  });
};
