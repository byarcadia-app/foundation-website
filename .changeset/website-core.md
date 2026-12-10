---
"@byarcadia-app/website": minor
---

The first slice of the integration. A Consumer Site adds `website({ config, layout })` to
`astro.config.ts` with its Site config, which the integration parses with zod and refuses with the
path of each missing or malformed field. The integration owns `i18n`, `site` and `trailingSlash` and
refuses a site that sets them. It writes the sitemap with hreflang and `x-default`, injects
`robots.txt` with content signals and the 404 of every Locale in the site's layout, and writes
`_headers`, `_redirects` with the `/get` Campaign link, and `_routes.json`. The components
`layout.astro`, `metadata.astro` and `language-switcher.astro` give every page its head: title
template, canonical, hreflang, Open Graph per Locale, the Twitter card, theme colours, the Smart App
Banner and the Search Console tag. `registerSiteTests` in the `testing` entry checks all of it against
a site's build, titles at most 60 characters and descriptions at most 160. The Package skill
`byarcadia-app-website` describes the Site config, the areas and the quality bar.
