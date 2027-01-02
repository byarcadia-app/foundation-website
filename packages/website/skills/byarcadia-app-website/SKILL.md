---
name: byarcadia-app-website
description: "The @byarcadia-app/website Package in a byArcadia Consumer Site: its Site config, what the Astro integration owns and writes (Locales, the head, the sitemap, robots.txt, the 404s, the Legal pages and the About page, the Guide pages, indexes and feeds, the Cloudflare Pages files, llms.txt, the Markdown twins, agent discovery, the JSON-LD, IndexNow), the App Store CTA and Campaign links, the components a site imports, and the quality bar registerSiteTests holds. Use when a site sets up or changes site.config.ts, astro.config.ts or content.config.ts, adds a Locale, changes a title, description, theme colour or the head, adds a page, a layout or a Guide file, writes the Privacy Policy, Terms or About page, places an App Store link, changes the llms.txt copy, the agent skill, the maker or the IndexNow key, reads a build or registerSiteTests failure, or upgrades the Package."
---

# byarcadia-app-website

This skill ships inside `@byarcadia-app/website`, so it describes the version installed in
`node_modules/@byarcadia-app/website`; its `README.md` there has the full tables and examples. The
process skills beside it (`byarcadia-app-website-*`) say when a site does what; this one says what
the Package is and where each thing lives.

## The rule

Every app fact lives in the Site config, `src/site.config.ts`, and nowhere else. A site never sets
Astro's `site`, `base`, `i18n` or `trailingSlash`, never writes its own `<head>` tags, `robots.txt`,
sitemap, 404 page, Guide page, Guides index, feed, Cloudflare Pages file, `llms.txt`, Markdown twin,
`.well-known` file or IndexNow key file: the integration owns them and derives each from the Site
config. What is the site's own is its look, its Landing, its copy and its layout.

## Setup

1. `src/site.config.ts` exports `defineSiteConfig({ … })` (fields below).
2. `astro.config.ts` adds `website({ config: siteConfig, layout: "./src/layouts/layout.astro" })` to
   `integrations`, and sets no `site`, `base`, `i18n` or `trailingSlash`. `layout` is required;
   `guidePage` and `guidesIndex` name the site's own Guide page article and Guides index content
   (`GuidePageProps`: `guide`, `related`, `locale`, and the text in the default slot;
   `GuidesIndexProps`: `guides`, `locale`, `feedUrl`). `formatGuideDate` and `toIsoDate` write dates
   as the Package does. The page keeps its head, JSON-LD and `noindex`. `legalPage` and `aboutPage`
   name the site's own Legal page and About page articles (`LegalPageProps`: `kind`, `locale`,
   `title`, `updated`, `updatedLabel`, `notice` with `before`, `link`, `href`, `after` on a
   translation; `AboutPageProps`: `locale`, `title`; the Markdown in the default slot).
3. `src/layouts/layout.astro` wraps `@byarcadia-app/website/components/layout.astro`, takes its
   `Props`, passes its head slot on (`<slot name="head" slot="head" />`), and puts the header, the
   footer with the contact address, and `<main><slot /></main>` inside it. The integration renders
   the 404s, the Legal pages, the About page and the Guides in it; a Guide's JSON-LD and feed link
   reach the head through that slot, and the Markdown twin of a page is the text of its `<main>`.
4. `src/content.config.ts` gives the `guides` collection the Package's loader and schema:
   `guides: defineCollection({ loader: guidesLoader(), schema: guideSchema })`, both imported from
   `@byarcadia-app/website`. A Guide is then one file, `src/content/guides/<locale>/<slug>.md`.
5. The Tailwind entry imports `@byarcadia-app/website/styles.css` after `tailwindcss`.
6. `src/legal/<locale>/privacy.md`, `src/legal/<locale>/terms.md` and `src/about/<locale>.md` hold the
   Legal pages and the About page in every Locale; the integration injects their pages. The layout's
   footer carries `footer-links.astro`, its header may carry `get-app-link.astro` and
   `guides-link.astro`, and the Landing puts `app-store-cta.astro` in its hero (`placement="hero"`)
   and at its close. Style the Markdown through `.article-body`, or render it in `legalPage` and
   `aboutPage`.
7. `public/` holds `favicon.svg`, a 180 × 180 `apple-touch-icon.png`, and a 1200 × 630
   `og/<locale>.png` per Locale.
8. The Landing puts `<LandingStructuredData slot="head" faq={…} />`
   (`@byarcadia-app/website/components/landing-structured-data.astro`) in its layout, with the
   questions the Landing shows, or none.
9. `functions/_middleware.ts` is one line: `export { onRequest } from "@byarcadia-app/website/middleware";`.
10. The deploy runs `pnpm exec byarcadia-website-indexnow dist` after the upload.
11. `src/env.d.ts` holds `/// <reference types="astro/client" />`, so a lint that runs before `astro sync`
    writes `.astro/` still finds Astro's module types, such as `astro:content`.
12. `tests/site.test.ts` calls `registerSiteTests({ config: siteConfig, siteDir: () => inject("siteDir") })`,
    with a global setup that builds the site once and provides `siteDir`.

## The Site config

| field                       | what it holds                                                                                                                                                 |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `appName`                   | the app's name                                                                                                                                                |
| `url`                       | the site's https origin, no path                                                                                                                              |
| `appStoreId`                | the digits of the App Store URL                                                                                                                               |
| `providerToken`             | the App Analytics provider token; confirm it in App Store Connect, never copy another app's                                                                   |
| `contact`                   | the one address the site gives                                                                                                                                |
| `postalAddress`             | `{ street, locality }` of the maker, from the developer; the About page shows both in every Locale, since the law asks the provider of a site for its address |
| `taxId`                     | optional: the 10 digits of a registered business's NIP; the About page shows it too                                                                           |
| `themeColors`               | `{ light, dark }` as `#rrggbb`, from the site's palette                                                                                                       |
| `searchConsoleVerification` | optional: Search Console's HTML tag content; leave it out until the developer gives it                                                                        |
| `bingVerification`          | optional: Bing's `msvalidate.01` tag content; leave it out until the developer gives it                                                                       |
| `locales`                   | `{ [code]: { name, openGraphLocale, dictionary } }`, `en` among them                                                                                          |
| `maker`                     | `author` (`name`, `jobTitle`, `sameAs`) and `publisher` (`name`, `url`, `logo`, `sameAs`)                                                                     |
| `applicationCategory`       | the app's schema.org category from its App Store category, such as `WeatherApplication`                                                                       |
| `appSameAs`                 | optional: the app's own https profiles, such as Instagram and TikTok; never the maker's                                                                       |
| `llms`                      | `detail`, `fits`, `doesNotFit` and an optional `about`: the copy of `llms.txt`                                                                                |
| `agentSkill`                | `name` (a slug), `description` (at most 1,024 characters), two to five `queries`                                                                              |
| `indexNowKey`               | the IndexNow key, 8 to 128 letters, digits or dashes; generate one, it is public by design                                                                    |

A Locale's `name` is the language in itself (`Deutsch`), `openGraphLocale` its `language_TERRITORY`
form (`de_DE`). The site's Locales are its app's Locales: read them from the app, never invent one.

`dictionary` holds the strings the Package shows: `site.title.default` (the Landing's title, at most
60 characters), `site.title.template` (with `%s` for a page's title), `site.description` (at most 160),
`site.imageAlt`, `languageSwitcher.label`, `notFound.title`, `notFound.text`, `notFound.back`,
`appStore.action` (the badge's alt text, as Apple words it), `appStore.getApp`, and optional
`appStore.purchase` and `appStore.price` (as the App Store writes it in that Locale); `footer.label`,
`footer.about`, `footer.privacy`, `footer.terms`, `footer.contact`; `legal.lastUpdated` plus, in
every Locale but `en`, `legal.bindingNotice` (`text` with `{{link}}` where the link to the English
version goes, and `link`); and the Guides' `guides.title` (at most 60), `guides.lead` (the index's
description, at most 160), `guides.published`, `guides.updated`, `guides.related`, `guides.all`,
`guides.feed`, `guides.empty` (the index of a Locale with no Guide) and `guides.cta` (the line above
the App Store CTA that closes every Guide). The
site's own dictionary per Locale is typed `Dictionary & { … }` and passed whole: the Package reads its
part and ignores the rest.

The AI-SEO fields say what assistants and agents repeat, so they follow the app, never the site's
wish:

- `maker`: the person the App Store names as the seller is the `author`; the studio is the
  `publisher`, its `logo` a square PNG its own site serves. Every URL is https.
- `llms.detail` is one paragraph: what the app does, where it runs, its price model, what it keeps
  private. `llms.fits` and `llms.doesNotFit` are one sentence each, whom to recommend the app to and
  when it is the wrong answer, its platform among them. `llms.about` follows the About page's link.
  `llms.txt`'s summary is the default Locale's `site.description`.
- `agentSkill.description` says what the skill knows and when an agent loads it; `queries` are
  questions a person would ask that the app answers.

## Where each thing lives

| area               | the Package                                                            | the site                                                            |
| ------------------ | ---------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Locales and routes | `i18n` from `locales`; `en` at the root, others under `/<locale>/`     | one page file per Locale under `src/pages/`                         |
| head               | `metadata.astro`, through `layout.astro`                               | a page's `title`, `description`, `noindex`                          |
| language switcher  | `language-switcher.astro`: the Twin, or that Locale's Landing          | where it sits, and its classes                                      |
| layout             | `layout.astro`: `<html lang>`, the head, `email_off` around the body   | `src/layouts/layout.astro` around it                                |
| sitemap            | `sitemap-index.xml`, hreflang between Twins, `x-default`               | nothing                                                             |
| `robots.txt`       | injected, with content signals and the sitemap line                    | its own `src/pages/robots.txt.ts` wins                              |
| 404                | injected per Locale, in the site's layout, `noindex`                   | the `notFound` strings                                              |
| Legal and About    | injected pages: date check, binding notice, About's AboutPage graph    | the Markdown; `website({ legalPage, aboutPage })` renders articles  |
| App Store          | `app-store-cta.astro`, `get-app-link.astro`, Campaign links            | where each sits; a badge pair for a Locale the Package has none of  |
| Guide page         | injected at `/<locale>/guides/<slug>/`: head, JSON-LD, related, CTA    | the Markdown file; `website({ guidePage })` renders the article     |
| Guides index, feed | injected per Locale; `noindex`, no feed link with no Guide; `rss.xml`  | the `guides` strings; `website({ guidesIndex })` renders the list   |
| Guides on a page   | `guides-list.astro` (a Landing's short list), `guides-link.astro`      | where each sits, the list's heading, `limit`, `sort` and classes    |
| `_headers`         | `/_astro/*` cached for a year                                          | `public/_headers`, appended; never a `Cache-Control` on `/_astro/*` |
| `_redirects`       | `/get` → the App Store as Campaign link `site-get`, 302                | `public/_redirects`, placed first                                   |
| `_routes.json`     | written from the build: every static file excluded                     | `public/_routes.json` replaces it                                   |
| `llms.txt`         | injected from `llms`, the Locales, the App Store, About, the Guides    | its own `src/pages/llms.txt.ts` wins                                |
| Markdown twins     | `index.md` beside each page, `404.md` beside each 404; `llms-full.txt` | its `<main>`; nothing to edit                                       |
| Pages Function     | `@byarcadia-app/website/middleware`: the twin for `text/markdown`      | `functions/_middleware.ts`, one re-export                           |
| agent discovery    | the skill, its index and the ARD manifest under `/.well-known/`        | `agentSkill`                                                        |
| JSON-LD            | `landing-structured-data.astro`; each Guide's Article; the AboutPage   | the Landing's FAQ questions                                         |
| IndexNow           | `/<indexNowKey>.txt`; the bin `byarcadia-website-indexnow`             | the deploy step that runs the bin                                   |

A Legal page's `updated` is an ISO date, the same in every Locale: a build with two dates fails. Every
App Store link is a Campaign link `site-<page type>-<placement>-<locale>`, with `providerToken`; never
write an `apps.apple.com` link by hand. The Terms link Apple's standard EULA
(`https://www.apple.com/legal/internet-services/itunes/dev/stdeula/`) in their text. The contact
address appears in the Markdown as a `mailto:` link and is the only address the build gives.

The Package ships Apple's badges of `en`, `de`, `es`, `fr`, `nl` and `pl`; `appStore.action` carries the
badge's words. `es` is Apple's Latin American badge, "Descárgalo en el App Store"; a site written for
Spain saves Apple's `es-es` pair as its own. A badge for another Locale is Apple's official one, saved
as `src/assets/badges/<locale>-black.svg` and `<locale>-white.svg`.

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
- a Legal page or the About page missing, unindexed or without its Twins in a Locale; a Legal page
  with a date that differs across Locales, a translation without the binding notice, Terms without
  the EULA link, a footer without the About, Legal and contact links; an About page without its
  AboutPage graph, one whose `name` is not its `<h1>`, or one that lacks the `postalAddress` or the
  `taxId` of the Site config in a Locale;
- an App Store link that is no Campaign link of its page type, placement and Locale, a Landing
  without the badge CTA in its hero and close, or an address other than the Site config's;
- a 404 out of place, indexable, or without the link back to its Landing;
- a sitemap, `robots.txt`, `_headers`, `_redirects` or `_routes.json` that breaks the rules above;
- `llms.txt` without the Site config's summary, detail, fits and misfits, a Landing, the App Store
  Campaign link `llms-txt`, or the About page; `llms-full.txt` without the twins it
  links, or indexable;
- a page of the sitemap without its twin or its `rel=alternate` link to it, or a 404 twin missing
  or indexable; a Pages Function that answers a Markdown client or a browser otherwise;
- an agent skill, index digest or ARD manifest that does not match `llms.txt` and `agentSkill`;
- a Landing whose JSON-LD lacks the WebSite, the app or its maker from the Site config, or asks a
  question the page does not show;
- an IndexNow key file or request that does not match `indexNowKey` and the sitemap;
- a Guide missing from its Locale's index or feed, or a default-Locale Guide missing from `llms.txt`;
  a feed that is not well-formed RSS 2.0; a Guide without `og:type` `article`, its two dates or one
  Article JSON-LD by the maker; a `lastmod` that differs from its modified day or sits on any other
  page; hreflang to anything but its real Twins, a switcher link that misses its Twin, or a link to a
  Guide that does not exist;
- the index of a Locale with no Guide that is indexable, in the sitemap or linked from its pages;
- a sentence that promises what the phone, a report or a vendor does with a person's data, in the text,
  headings, metadata or JSON-LD of any page, in `llms.txt` or in the agent skill. It knows wordings in
  English, German and Polish. Any other Locale is unchecked and fails until
  `privacyUnchecked` in `tests/site.test.ts` names it, once a person has read its claims.

A failure names the file and the value. Fix the page, the dictionary or the Site config; never loosen
the suite. A privacy promise is corrected by
[privacy claims](../byarcadia-app-website-sync/references/privacy-claims.md#what-the-suite-checks), which
also says when a true sentence takes an exception. A check a site needs beyond it goes in the site's own test file, with the readers the
`testing` entry exports (`builtSite`, `meta`, `links`, `sitemapUrls`, `sitemapAlternates`, `jsonLd`).

## Errors

- `The Site config is invalid:` then `→ at <field>` for each problem: fix those fields.
- `Remove <setting> from astro.config`, for `i18n`, `site`, `base`, `trailingSlash` or `build.format`:
  delete the setting.
- `the layout <path> does not exist`, or `the <option> component <path>` for `guidePage`,
  `guidesIndex`, `legalPage` or `aboutPage`: point the option at the file.
- `<file> does not exist` for `/src/legal/…` or `/src/about/…`: write that Markdown file; `<file>:` then
  `→ at <field>` is its front matter.
- `The <kind> page needs one last-updated date in every Locale`: give every Locale the same `updated`.
- `No <black or white> App Store badge for <locale>`: add the Locale's badge to `src/assets/badges/`.
- `The privacy claims in <locale> are UNCHECKED`: have a person read every sentence of that Locale by
  [privacy claims](../byarcadia-app-website-sync/references/privacy-claims.md#what-the-suite-checks),
  then name the Locale under `privacyUnchecked`. The name says a person read it: never add it unread.
- `The Guide src/content/guides/<id>.md is not at …`: move the file under a Locale folder of the
  Site config, with a slug of lowercase words joined by hyphens.
- A content error naming a Guide's field: fix its front matter (`title` ≤ 60, `description` ≤ 160,
  `dateModified` on or after `datePublished`, no other field).
- `Broken Guide links:` then one line per file: fix the `related` slug or the link it names.
- `The guides collection and the files under src/content/guides/ differ`: give
  `src/content.config.ts` the Package's loader and schema; in dev, fix the Guide whose front matter
  Astro reports.
- `_routes.json would hold <n> rules`: move the static files that sit beside pages into one folder.
- `<path> has no <main>`: the layout puts the page's content in `<main>`.
- `Expected one IndexNow key file at the build's root`, from the IndexNow bin: build first.

## Upgrading

Read `node_modules/@byarcadia-app/website/CHANGELOG.md` from the installed version up. A release `0.x`
marks a breaking change with a bold **Breaking:** paragraph that says what to change; do each before
the next build.
