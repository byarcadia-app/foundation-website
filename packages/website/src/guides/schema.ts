import { glob } from "astro/loaders";
import { z } from "astro/zod";

import { guidesFolder } from "./paths.ts";

// What a site's `src/content.config.ts` gives its `guides` collection:
//
//   import { guideSchema, guidesLoader } from "@byarcadia-app/website";
//   import { defineCollection } from "astro:content";
//   export const collections = { guides: defineCollection({ loader: guidesLoader(), schema: guideSchema }) };

/**
 * The front matter of a Guide. A missing, empty or unknown field fails the build with its name. The
 * limits are what a search result shows: about 60 characters of a title and 155 of a description.
 */
const day = z.union([z.date(), z.iso.date().transform((date) => new Date(date))]);

export const guideSchema = z
  .strictObject({
    /** The search question the Guide answers; no site name goes after it. */
    title: z.string().trim().min(1).max(60),
    /** The answer, or the date it turns on. */
    description: z.string().trim().min(1).max(160),
    /** The publication day, the day of the merge: `2026-12-02`. */
    datePublished: day,
    /** The day of the last change to a fact or a sentence. */
    dateModified: day,
    /** Slugs of other Guides of the same Locale: `related: [golden-hour-length]`. */
    related: z.array(z.string().min(1)).default([]),
  })
  .refine(({ datePublished, dateModified }) => dateModified >= datePublished, {
    message: "dateModified is before datePublished",
    path: ["dateModified"],
  });

/** The front matter of a Guide, once parsed. */
export type GuideData = z.output<typeof guideSchema>;

/** The loader of the `guides` collection: every `src/content/guides/<locale>/<slug>.md`. */
export const guidesLoader = (): ReturnType<typeof glob> =>
  glob({ pattern: "*/*.md", base: `./${guidesFolder}` });
