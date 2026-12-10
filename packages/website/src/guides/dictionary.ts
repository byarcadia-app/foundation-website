import { z } from "astro/zod";

const text = z.string().trim().min(1);

/** The strings the Guide pages, the Guides index, the feed and the Guides list show, per Locale. */
export const guidesDictionarySchema = z.object({
  /** The name of the Guides: the index's title, the navigation link and the feed's title after the app's name. */
  title: text.max(60),
  /** The index's lead, which is its description and the feed's: at most 160 characters. */
  lead: text.max(160),
  /** Before a Guide's publication day: `Published`. */
  published: text,
  /** Before a Guide's last modified day: `Updated`. */
  updated: text,
  /** The heading of a Guide's related Guides. */
  related: text,
  /** The link back to the index, and the Landing list's link to it: `All Guides`. */
  all: text,
  /** The index's link to its feed: `RSS feed`. */
  feed: text,
  /** The index's text in a Locale with no Guide yet. */
  empty: text,
  /** The line above the App Store CTA that closes every Guide page. */
  cta: text,
});
