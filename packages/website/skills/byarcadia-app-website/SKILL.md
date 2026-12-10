---
name: byarcadia-app-website
description: "The @byarcadia-app/website Package in a byArcadia Consumer Site: its Site config, what the Astro integration owns and writes (Locales, the head, the sitemap, robots.txt, the 404s, the Cloudflare Pages files), the components a site imports, and the quality bar registerSiteTests holds. Use when a site sets up or changes site.config.ts or astro.config.ts, adds a Locale, changes a title, description, theme colour or the head, adds a page or a layout, reads a build or registerSiteTests failure, or upgrades the Package."
---

# byarcadia-app-website

This skill ships inside `@byarcadia-app/website`, so it describes the version installed in
`node_modules/@byarcadia-app/website`; its `README.md` there has the full tables and examples. The
process skills beside it (`byarcadia-app-website-*`) say when a site does what; this one says what
the Package is and where each thing lives.

## The rule

Every app fact lives in the Site config, `src/site.config.ts`, and nowhere else. A site never sets
Astro's `site`, `base`, `i18n` or `trailingSlash`, never writes its own `<head>` tags, `robots.txt`,
sitemap, 404 page or Cloudflare Pages file: the integration owns them and derives each from the Site
config. What is the site's own is its look, its Landing, its copy and its layout.

## Setup

1. `src/site.config.ts` exports `defineSiteConfig({ … })` (fields below).
2. `astro.config.ts` adds `website({ config: siteConfig, layout: "./src/layouts/layout.astro" })` to
   `integrations`, and sets no `site`, `base`, `i18n` or `trailingSlash`. `layout` is required.
3. `src/layouts/layout.astro` wraps `@byarcadia-app/website/components/layout.astro`, takes its
   `Props`, and puts the header, the footer with the contact address, and `<slot />` inside it. The
   integration renders the 404s in it.
4. The Tailwind entry imports `@byarcadia-app/website/styles.css` after `tailwindcss`.
5. `public/` holds `favicon.svg`, a 180 × 180 `apple-touch-icon.png`, and a 1200 × 630
   `og/<locale>.png` per Locale.
6. `tests/site.test.ts` calls `registerSiteTests({ config: siteConfig, siteDir: () => inject("siteDir") })`,
   with a global setup that builds the site once and provides `siteDir`.

## The Site config

| field                       | what it holds                                                                               |
| --------------------------- | ------------------------------------------------------------------------------------------- |
| `appName`                   | the app's name                                                                              |
| `url`                       | the site's https origin, no path                                                            |
| `appStoreId`                | the digits of the App Store URL                                                             |
| `providerToken`             | the App Analytics provider token; confirm it in App Store Connect, never copy another app's |
| `contact`                   | the one address the site gives                                                              |
| `themeColors`               | `{ light, dark }` as `#rrggbb`, from the site's palette                                     |
| `searchConsoleVerification` | optional: Search Console's HTML tag content; leave it out until the developer gives it      |
| `locales`                   | `{ [code]: { name, openGraphLocale, dictionary } }`, `en` among them                        |

A Locale's `name` is the language in itself (`Deutsch`), `openGraphLocale` its `language_TERRITORY`
form (`de_DE`). The site's Locales are its app's Locales: read them from the app, never invent one.

`dictionary` holds the strings the Package shows: `site.title.default` (the Landing's title, at most
60 characters), `site.title.template` (with `%s` for a page's title), `site.description` (at most 160),
`site.imageAlt`, `languageSwitcher.label`, and `notFound.title`, `notFound.text`, `notFound.back`. The
site's own dictionary per Locale is typed `Dictionary & { … }` and passed whole: the Package reads its
part and ignores the rest.

## Where each thing lives

| area               | the Package                                                          | the site                                                            |
| ------------------ | -------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Locales and routes | `i18n` from `locales`; `en` at the root, others under `/<locale>/`   | one page file per Locale under `src/pages/`                         |
| head               | `metadata.astro`, through `layout.astro`                             | a page's `title`, `description`, `noindex`                          |
| language switcher  | `language-switcher.astro`: the Twin, or that Locale's Landing        | where it sits, and its classes                                      |
| layout             | `layout.astro`: `<html lang>`, the head, `email_off` around the body | `src/layouts/layout.astro` around it                                |
| sitemap            | `sitemap-index.xml`, hreflang between Twins, `x-default`             | nothing                                                             |
| `robots.txt`       | injected, with content signals and the sitemap line                  | its own `src/pages/robots.txt.ts` wins                              |
| 404                | injected per Locale, in the site's layout, `noindex`                 | the `notFound` strings                                              |
| `_headers`         | `/_astro/*` cached for a year                                        | `public/_headers`, appended; never a `Cache-Control` on `/_astro/*` |
| `_redirects`       | `/get` → the App Store as Campaign link `site-get`, 302              | `public/_redirects`, placed first                                   |
| `_routes.json`     | written from the build: every static file excluded                   | `public/_routes.json` replaces it                                   |

A page gives the head only what is its own: `<Layout title="About" description="…">`. The title goes
into the template; a Guide passes `article={{ publishedTime, modifiedTime }}` and its title stands
alone. A page that is no search result passes `noindex`.

## The quality bar

`registerSiteTests` reads the build, never the source, and fails on:

- a Landing missing in a Locale, or a page outside its Locale's prefix;
- a title over 60 characters or a description over 160, on any page of the sitemap or any 404;
- a canonical that is not the page's own URL, or hreflang that differs from the sitemap's Twins;
- an Open Graph locale, image or Twitter card that is not the page's Locale's, or an image that is
  not 1200 × 630;
- a page without the Site config's theme colours, the Smart App Banner, or the Search Console tag the
  config holds;
- a missing favicon or touch icon;
- a page whose contact address is missing from inside `email_off`, or shows outside it;
- a language switcher that misses a Locale;
- a 404 out of place, indexable, or without the link back to its Landing;
- a sitemap, `robots.txt`, `_headers`, `_redirects` or `_routes.json` that breaks the rules above.

A failure names the file and the value. Fix the page, the dictionary or the Site config; never loosen
the suite. A check a site needs beyond it goes in the site's own test file, with the readers the
`testing` entry exports (`builtSite`, `meta`, `links`, `sitemapUrls`, `sitemapAlternates`).

## Errors

- `The Site config is invalid:` then `→ at <field>` for each problem: fix those fields.
- `Remove <setting> from astro.config`, for `i18n`, `site`, `base`, `trailingSlash` or `build.format`:
  delete the setting.
- `the layout <path> does not exist`: point `layout` at the file.
- `_routes.json would hold <n> rules`: move the static files that sit beside pages into one folder.

## Upgrading

Read `node_modules/@byarcadia-app/website/CHANGELOG.md` from the installed version up. A release `0.x`
marks a breaking change with a bold **Breaking:** paragraph that says what to change; do each before
the next build.
