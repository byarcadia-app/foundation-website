import type { Locale } from "../locales.ts";
import type { Guide } from "./collection.ts";

// The visible part of the Guide page and the Guides index, which a site may render with its own
// components through `website({ guidePage, guidesIndex })`. The Package's routes keep the layout, the
// head and `noindex`, and hand each component these props.

/**
 * The props of the component that renders a Guide page's article: the site's `guidePage`, or the
 * Package's `guide-page.astro`. It renders the Guide's text, which its default slot holds.
 */
export type GuidePageProps = {
  /** The Guide the page shows. */
  guide: Guide;
  /** The Guides it lists as related, in its order, each in the same Locale. */
  related: readonly Guide[];
  /** The page's Locale. */
  locale: Locale;
};

/**
 * The props of the component that renders the Guides index's content, from its heading to its list:
 * the site's `guidesIndex`, or the Package's `guides-index.astro`.
 */
export type GuidesIndexProps = {
  /** The Guides written in `locale`, newest first: none in a Locale without a Guide yet. */
  guides: readonly Guide[];
  /** The page's Locale. */
  locale: Locale;
  /** The path of the Locale's feed, such as `/de/guides/rss.xml`. */
  feedUrl: string;
};
