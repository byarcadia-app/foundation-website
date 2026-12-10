// The RSS 2.0 feed of one Locale's Guides, written by hand: a feed is a few elements, and each text is
// escaped as XML, apostrophes included.

const entities: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&apos;",
};

/** `text` with the five characters XML reserves written as entities. */
export const escapeXml = (text: string): string =>
  text.replaceAll(/[&<>"']/g, (char) => entities[char] ?? char);

/** One Guide in the feed. */
export type FeedItem = {
  title: string;
  description: string;
  /** The Guide's absolute URL. */
  url: string;
  published: Date;
};

/** What the feed says about itself, and its Guides. */
export type Feed = {
  title: string;
  description: string;
  /** The absolute URL of the Guides index the feed belongs to. */
  url: string;
  /** The absolute URL of the feed itself. */
  self: string;
  /** The Locale's language code, such as `de`. */
  language: string;
  /** The Guides, newest first. */
  items: readonly FeedItem[];
};

const element = (name: string, text: string): string => `<${name}>${escapeXml(text)}</${name}>`;

/** The feed as an XML document. A Locale with no Guide gets a valid feed with no item. */
export const guidesFeed = ({ title, description, url, self, language, items }: Feed): string =>
  [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">`,
    "<channel>",
    element("title", title),
    element("description", description),
    element("link", url),
    `<atom:link href="${escapeXml(self)}" rel="self" type="application/rss+xml"/>`,
    element("language", language),
    ...items.map((item) =>
      [
        "<item>",
        element("title", item.title),
        element("description", item.description),
        element("link", item.url),
        `<guid isPermaLink="true">${escapeXml(item.url)}</guid>`,
        element("pubDate", item.published.toUTCString()),
        "</item>",
      ].join(""),
    ),
    "</channel>",
    "</rss>",
    "",
  ].join("\n");
