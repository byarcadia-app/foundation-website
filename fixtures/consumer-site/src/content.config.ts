import { guideSchema, guidesLoader } from "@byarcadia-app/website";
import { defineCollection } from "astro:content";

// The Guides: one Markdown file per Locale at `src/content/guides/<locale>/<slug>.md`. The Package
// builds their pages, indexes and feeds from this collection.
export const collections = {
  guides: defineCollection({ loader: guidesLoader(), schema: guideSchema }),
};
