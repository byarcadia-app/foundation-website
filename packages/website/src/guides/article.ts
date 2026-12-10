import { appAndMaker, graphIds } from "../ai-seo/structured-data.ts";
import type { GraphOptions, JsonLdGraph } from "../ai-seo/structured-data.ts";

// The JSON-LD of a Guide: its Article, written by the app's maker and about the app, beside the nodes
// it points to, so every `@id` resolves in the page's own graph.

/** What the Article of one Guide states. */
export type ArticleOptions = GraphOptions & {
  /** The Guide's absolute URL. */
  url: string;
  title: string;
  /** The Guide's own description. `description` is the app's, as on every graph. */
  summary: string;
  /** The absolute URL of the Locale's Open Graph image. */
  image: string;
  /** `2026-12-02`. */
  datePublished: string;
  /** `2026-12-03`. */
  dateModified: string;
};

/** The graph of a Guide: its Article, whose `@id` is the Guide's URL plus `#article`, the app and its maker. */
export const guideGraph = (options: ArticleOptions): JsonLdGraph => {
  const ids = graphIds(options.config.url, options.locale);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${options.url}#article`,
        headline: options.title,
        description: options.summary,
        image: options.image,
        datePublished: options.datePublished,
        dateModified: options.dateModified,
        inLanguage: options.locale,
        url: options.url,
        mainEntityOfPage: options.url,
        author: { "@id": ids.author },
        publisher: { "@id": ids.publisher },
        about: { "@id": ids.app },
      },
      ...appAndMaker(options),
    ],
  };
};
