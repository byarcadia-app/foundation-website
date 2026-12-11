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

const collectionMismatch = (listed: readonly string[], loaded: readonly string[]): Error => {
  const unloaded = listed.filter((id) => !loaded.includes(id));
  const unlisted = loaded.filter((id) => !listed.includes(id));
  return new Error(
    [
      "The guides collection and the files under src/content/guides/ differ.",
      ...(unloaded.length > 0
        ? [`Files the collection does not hold: ${unloaded.join(", ")}.`]
        : []),
      ...(unlisted.length > 0 ? [`Entries with no file: ${unlisted.join(", ")}.`] : []),
      "A Guide whose front matter fails drops out of the collection in dev: fix the error Astro shows for it.",
      "Otherwise give src/content.config.ts the Package's loader and schema:",
      "  guides: defineCollection({ loader: guidesLoader(), schema: guideSchema })",
    ].join("\n"),
  );
};

const readAllGuides = async (): Promise<Guide[]> => {
  const listed = listedIds().toSorted();
  // Astro warns when it reads a collection with no entry, and a site with no Guide has none to read.
  if (listed.length === 0) {
    return [];
  }
  const entries = z.array(entrySchema).parse(await getCollection("guides"));
  const loaded = entries.map(({ id }) => id).toSorted();
  if (listed.join("\n") !== loaded.join("\n")) {
    throw collectionMismatch(listed, loaded);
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

// A build reads the collection once; the dev server reads it on every request, so an edit shows.
let built: Promise<Guide[]> | undefined;

/** Every Guide of the site, newest first, with every link between Guides checked. */
export const getAllGuides = (): Promise<Guide[]> => {
  if (import.meta.env.DEV) {
    return readAllGuides();
  }
  built ??= readAllGuides();
  return built;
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
