import { z } from "astro/zod";
import { getCollection } from "astro:content";
import { config, pages } from "virtual:@byarcadia-app/website/config";

import { localeUrl } from "../locales.ts";
import type { Locale } from "../locales.ts";
import { checkGuideLinks, resolveRelated } from "./links.ts";
import { guidePath, guideSlug, splitGuideId } from "./paths.ts";
import { guideSchema } from "./schema.ts";

// The Guides as the pages read them, from the site's `guides` collection. Each read checks the
// collection against the files the integration listed and every link between Guides, so a broken
// Guide fails the build on the first page that reads it.

/** One Guide, as a page renders it. */
export type Guide = {
  locale: Locale;
  slug: string;
  /** The Guide's URL path, with its Locale prefix and a trailing slash. */
  url: string;
  title: string;
  description: string;
  datePublished: Date;
  dateModified: Date;
  related: string[];
  /** The collection entry, which `render` from `astro:content` takes. */
  entry: z.output<typeof entrySchema>;
};

const locales: readonly Locale[] = Object.keys(config.locales);

// The collection's entries are typed by the site's own generated types, which the Package cannot see:
// each is parsed here. A loose object keeps what `render` reads beside the fields named.
const entrySchema = z.looseObject({
  id: z.string(),
  body: z.string().default(""),
  data: guideSchema,
});

/** The ids the integration found under `src/content/guides/`, from the pages it lists. */
const listedIds = (): string[] =>
  pages.flatMap(({ locale, path }) => {
    const slug = guideSlug(path);
    return slug === undefined ? [] : [`${locale}/${slug}`];
  });

const missingCollection = (listed: readonly string[], loaded: readonly string[]): Error =>
  new Error(
    [
      `The guides collection holds ${loaded.length === 0 ? "nothing" : loaded.join(", ")}, but src/content/guides/ holds ${listed.join(", ")}.`,
      "Give src/content.config.ts the Package's loader and schema:",
      "  guides: defineCollection({ loader: guidesLoader(), schema: guideSchema })",
    ].join("\n"),
  );

/** Every Guide of the site, newest first, with every link between Guides checked. */
export const getAllGuides = async (): Promise<Guide[]> => {
  const entries = z.array(entrySchema).parse(await getCollection("guides"));
  const listed = listedIds().toSorted();
  const loaded = entries.map(({ id }) => id).toSorted();
  if (listed.join("\n") !== loaded.join("\n")) {
    throw missingCollection(listed, loaded);
  }
  const guides = entries.map((entry): Guide => {
    const { locale, slug } = splitGuideId(entry.id, locales);
    return {
      locale,
      slug,
      url: localeUrl(locale, guidePath(slug)),
      title: entry.data.title,
      description: entry.data.description,
      datePublished: entry.data.datePublished,
      dateModified: entry.data.dateModified,
      related: entry.data.related,
      entry,
    };
  });
  checkGuideLinks(
    guides.map(({ locale, slug, related, entry }) => ({ locale, slug, related, body: entry.body })),
    pages,
    locales,
  );
  return guides.toSorted(
    (a, b) => b.datePublished.getTime() - a.datePublished.getTime() || a.slug.localeCompare(b.slug),
  );
};

/** The Guides written in `locale`, newest first. */
export const getGuides = async (locale: Locale): Promise<Guide[]> =>
  (await getAllGuides()).filter((guide) => guide.locale === locale);

/** The Guides `guide` lists as related, in the order it lists them. */
export const relatedGuides = (guide: Guide, inLocale: readonly Guide[]): Guide[] =>
  resolveRelated(
    guide.slug,
    guide.related,
    inLocale.map(({ slug }) => slug),
  ).flatMap((slug) => inLocale.filter((candidate) => candidate.slug === slug));
