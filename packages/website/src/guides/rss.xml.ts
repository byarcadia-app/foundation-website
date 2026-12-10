import type { APIRoute } from "astro";
import { config } from "virtual:@byarcadia-app/website/config";

import { localeUrl, toLocale } from "../locales.ts";
import { getGuides } from "./collection.ts";
import { guidesFeed } from "./feed.ts";
import { feedUrl, guidesPath } from "./paths.ts";

// The route the integration injects at `/guides/rss.xml` and `/<locale>/guides/rss.xml`: the feed of the
// Guides written in the URL's Locale.

const absolute = (path: string): string => new URL(path, config.url).href;

export const GET: APIRoute = async ({ currentLocale }) => {
  const locale = toLocale(currentLocale, Object.keys(config.locales));
  const dictionary = config.locales[locale]?.dictionary;
  if (dictionary === undefined) {
    throw new Error(`The Site config has no Locale ${locale}`);
  }
  const body = guidesFeed({
    title: `${config.appName}: ${dictionary.guides.title}`,
    description: dictionary.guides.lead,
    url: absolute(localeUrl(locale, guidesPath)),
    self: absolute(feedUrl(locale)),
    language: locale,
    items: (await getGuides(locale)).map((guide) => ({
      title: guide.title,
      description: guide.description,
      url: absolute(guide.url),
      published: guide.datePublished,
    })),
  });
  return new Response(body, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
};
