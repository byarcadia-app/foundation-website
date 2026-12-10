---
"@byarcadia-app/website": minor
---

**Breaking:** every Locale's `dictionary` in the Site config needs the `guides` strings (`title`, `lead`, `published`, `updated`, `related`, `all`, `feed`, `empty`, `cta`), and `src/content.config.ts` declares `guides: defineCollection({ loader: guidesLoader(), schema: guideSchema })`.

Add Guides: a site adds one Markdown file per Locale at `src/content/guides/<locale>/<slug>.md` and gets the Guide page with `og:type` `article`, an Article JSON-LD by the app's maker and the App Store CTA at its close, the Guides index and the RSS feed of every Locale, related Guides, hreflang between real Twins only, the sitemap `lastmod`, and the default Locale's Guides in `llms.txt`. A Locale with no Guide gets a `noindex` index outside the sitemap. A missing or unknown front matter field, an unknown or self `related` slug, or a link to a Guide that does not exist fails the build. `website({ guide })` takes the site's component around a Guide's text; `guides-list.astro` and `guides-link.astro` give a Landing its list and a header its link. `registerSiteTests` checks every Guide the build wrote.
