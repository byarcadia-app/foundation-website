# @byarcadia-app/website

The Astro integration behind the websites of byArcadia's iOS apps. A **Consumer Site** adds it, gives
it a **Site config**, and gets its Locales, the head of every page, `robots.txt`, the sitemap, the 404
of every Locale, its **Guides** from one Markdown file per Locale, the Cloudflare Pages files, and what
assistants and agents read: `llms.txt`, a **Markdown twin** of every page, agent discovery, the JSON-LD
and IndexNow. Its test suite checks all of it with one call to `registerSiteTests`. Its tarball
carries the **Package skills** that take a site from its brief to its
Guides.

Each area is extracted from the
[Daylight Arc website](https://github.com/byarcadia-app/daylight-arc-website), in the order of
[the spec](https://github.com/byarcadia-app/foundation-website/issues/2).

## Install

```sh
pnpm add @byarcadia-app/website
```

## Peers

| peer     | range    | needed by                     |
| -------- | -------- | ----------------------------- |
| `astro`  | `^7.4.0` | everything                    |
| `vitest` | `^5.0.0` | the `testing` entry, optional |

## Setup

The Site config lives in one file, and `astro.config.ts` passes it to the integration with the layout
the injected pages render in:

```ts
// astro.config.ts
import { website } from "@byarcadia-app/website";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

import { siteConfig } from "./src/site.config.ts";

export default defineConfig({
  output: "static",
  integrations: [website({ config: siteConfig, layout: "./src/layouts/layout.astro" })],
  vite: { plugins: [tailwindcss()] },
});
```

The site never sets `site`, `base`, `i18n` or `trailingSlash`: the integration derives them from the
Site config. `layout` is required: the injected pages render in it. `guidePage` and `guidesIndex` are optional ([a site's own Guide page and Guides index](#a-sites-own-guide-page-and-guides-index)), and so are `legalPage` and `aboutPage` ([a site's own Legal page and About page](#a-sites-own-legal-page-and-about-page)). `public/` holds `favicon.svg`, a 180 × 180 `apple-touch-icon.png` and a 1200 × 630
`og/<locale>.png` for every Locale. `functions/_middleware.ts` re-exports the Pages Function
([AI-SEO](#ai-seo)). `src/env.d.ts` holds `/// <reference types="astro/client" />`, so a lint that runs
before `astro sync` writes `.astro/` still finds Astro's module types, such as `astro:content`. The Tailwind entry imports the Package's stylesheet, so Tailwind
sees the classes of its components:

```css
/* src/styles/global.css */
@import "tailwindcss";
@import "@byarcadia-app/website/styles.css";
```

The Guides are a content collection the site declares, with the Package's loader and schema (Astro
lets no integration add a collection):

```ts
// src/content.config.ts
import { guideSchema, guidesLoader } from "@byarcadia-app/website";
import { defineCollection } from "astro:content";

export const collections = {
  guides: defineCollection({ loader: guidesLoader(), schema: guideSchema }),
};
```

## The Site config

`defineSiteConfig` types it; the integration parses it with zod when `astro.config.ts` loads.

| field                       | what it holds                                                                   |
| --------------------------- | ------------------------------------------------------------------------------- |
| `appName`                   | the app's name, in one place                                                    |
| `url`                       | the site's https origin, such as `https://example.byarcadia.app`                |
| `appStoreId`                | the digits of the app's App Store URL                                           |
| `providerToken`             | the App Analytics provider token every Campaign link carries                    |
| `contact`                   | the one address the site gives for questions                                    |
| `postalAddress`             | `{ street, locality }`: where the maker is established, shown on the About page |
| `taxId`                     | optional: the 10 digits of a registered business's NIP, shown there too         |
| `themeColors`               | `{ light, dark }`: the browser's `theme-color` per colour scheme, as `#rrggbb`  |
| `searchConsoleVerification` | optional: the content of Google Search Console's HTML tag                       |
| `bingVerification`          | optional: the content of Bing Webmaster Tools' `msvalidate.01` tag              |
| `locales`                   | each Locale by its code, `en` among them, in the language switcher's order      |
| `maker`                     | the author and the publisher the JSON-LD names: see [AI-SEO](#ai-seo)           |
| `applicationCategory`       | the app's schema.org category, such as `WeatherApplication`                     |
| `appSameAs`                 | optional: the app's own profiles, such as Instagram, in the app's `sameAs`      |
| `llms`                      | the copy of `llms.txt`: what the app is, when it fits, when it does not         |
| `agentSkill`                | the site as one agent skill: its name, description and example queries          |
| `indexNowKey`               | the IndexNow key, 8 to 128 letters, digits or dashes                            |

Each Locale holds its own `name` (`Deutsch`), its `openGraphLocale` (`de_DE`) and its `dictionary`:
the strings the Package shows. A site's own dictionary carries them beside its own keys, typed as
`Dictionary & { … }`:

| key                   | what it is                                                        |
| --------------------- | ----------------------------------------------------------------- |
| `site.title.default`  | the Landing's title, at most 60 characters                        |
| `site.title.template` | every other page's title, with `%s` where the page's title goes   |
| `site.description`    | the description of a page that gives none, at most 160            |
| `site.imageAlt`       | the alt text of the Locale's Open Graph image                     |
| `languageSwitcher`    | `label`: the switcher's name for a screen reader                  |
| `notFound`            | `title`, `text` and `back`: the 404 page                          |
| `appStore`            | `action`, `getApp`, and optional `purchase` and `price`           |
| `footer`              | `label`, `about`, `privacy`, `terms`, `contact`: the footer links |
| `legal`               | `lastUpdated`, and `bindingNotice` in every Locale but `en`       |
| `guides`              | the Guides' strings, below                                        |

| `guides.` key | what it is                                                                   |
| ------------- | ---------------------------------------------------------------------------- |
| `title`       | the index's title, the navigation link, and the feed's title after `appName` |
| `lead`        | the index's description and the feed's, at most 160 characters               |
| `published`   | before a Guide's publication day                                             |
| `updated`     | before its last modified day                                                 |
| `related`     | the heading of a Guide's related Guides                                      |
| `all`         | the link back to the index                                                   |
| `feed`        | the index's link to its feed                                                 |
| `empty`       | the index of a Locale with no Guide yet                                      |
| `cta`         | the line above the App Store CTA that closes every Guide page                |

## What the integration does

- **Locales.** `en` at the root, every other Locale under `/<locale>/`. It sets Astro's `i18n` from
  `locales`, `site` from `url` and `trailingSlash` to `always`.
- **Sitemap.** `sitemap-index.xml` through `@astrojs/sitemap`, with hreflang between Twins and
  `x-default` on the default Locale's version.
- **`robots.txt`**, injected: the content signals `search=yes, ai-input=yes, ai-train=yes` and the
  sitemap line.
- **The 404 of every Locale**, injected and written to `404.html` and `<locale>/404.html`, where
  Cloudflare Pages serves a missing URL's nearest one.
- **The Cloudflare Pages files**, written at the end of the build: `_headers` caches `/_astro/*` for a
  year, `_redirects` sends `/get` to the App Store as the Campaign link `site-get`, and `_routes.json`
  keeps every static file and every redirect source out of the Pages Function. A site's own
  `public/_headers` and `public/_redirects` are kept: its headers after the Package's, its redirects
  before. A site's header rule never sets `Cache-Control` on `/_astro/*`, such as through `/*`:
  Cloudflare would join both values into one contradictory header. A redirect source with a
  `:placeholder` or a `*` is excluded by its fixed part, `/blog/:slug` as `/blog/*`. A site's own
  `public/_routes.json` wins.
- **The AI-SEO files**: `llms.txt` and the IndexNow key, injected; the Markdown twins,
  `llms-full.txt` and agent discovery, written at the end of the build. [AI-SEO](#ai-seo) says what
  each holds.

- **Legal pages and About page**, injected at `/privacy`, `/terms` and `/about` of every Locale, from
  the site's Markdown. See [Legal pages and About page](#legal-pages-and-about-page).
- **Guides**, injected at `/guides/`, `/guides/<slug>/` and `/guides/rss.xml` of every Locale, from
  the site's Markdown. See [Guides](#guides).

A site's own page at a path the integration injects, such as `src/pages/robots.txt.ts`, wins.

## Guides

A **Guide** is one Markdown file per Locale, `src/content/guides/<locale>/<slug>.md`. A Twin has the
same slug in another Locale's folder. The site writes no page code for it:

```yaml
---
title: "When do the days get longer?"
description: "The days grow longer after 21 December. Dates by latitude."
datePublished: 2026-12-10
dateModified: 2026-12-10
related: [why-winter-days-are-short]
---
```

| field           | rule                                                       |
| --------------- | ---------------------------------------------------------- |
| `title`         | at most 60 characters; the page's title, with no site name |
| `description`   | at most 160 characters                                     |
| `datePublished` | the publication day                                        |
| `dateModified`  | the last change, on or after `datePublished`               |
| `related`       | optional: slugs of other Guides of the same Locale         |

No other field is accepted. From the files the integration injects, in every Locale:

- **the Guide page** at `/guides/<slug>/` (`/<locale>/guides/<slug>/` elsewhere): its title alone,
  `og:type` `article` with both dates, an Article JSON-LD, the dates in the Locale's own format, its
  related Guides, a link to its index, and the App Store CTA at its close as the Campaign
  `site-guides-close-<locale>`. Its hreflang pairs only the Locales that have its slug,
  and the language switcher leads to that Twin or to the Locale's Landing;
- **the Guides index** at `/guides/`, newest first, with a link to the feed. A Locale with no Guide
  gets an index that says so, with `noindex`, outside the sitemap, and no link points at it;
- **the feed** at `/guides/rss.xml`: RSS 2.0, every text escaped as XML, a valid empty feed in a
  Locale with no Guide;
- **the sitemap `lastmod`** of each Guide: its `dateModified`, read from the built page.

A link in a Guide's text to `/guides/<slug>/` or `/<locale>/guides/<slug>/`, and each `related` slug,
must name a Guide that exists; the build fails on one that does not.

### A site's own Guide page and Guides index

A site with its own Guide look renders the visible part of both pages with its own components. The
Package keeps the routes, the layout, the head (the Article JSON-LD, the feed link, `noindex` for a
Locale with no Guide), the Markdown twins, the feeds and the built-site checks.

```ts
website({
  config: siteConfig,
  layout: "./src/layouts/layout.astro",
  guidePage: "./src/components/guide-page.astro",
  guidesIndex: "./src/components/guides-index.astro",
});
```

| option        | the component renders                                          | its props, exported as                                              |
| ------------- | -------------------------------------------------------------- | ------------------------------------------------------------------- |
| `guidePage`   | the Guide page's article; the Guide's text in its default slot | `GuidePageProps`: `guide`, `related` (in the same Locale), `locale` |
| `guidesIndex` | the Guides index's content, from its `<h1>` to its list        | `GuidesIndexProps`: `guides` (newest first), `locale`, `feedUrl`    |

A component declares `export type Props = GuidePageProps`, so `astro check` holds it to them. It
formats a date as the Package does with `formatGuideDate(date, locale)` and writes `datetime` with
`toIsoDate(date)`, both from `@byarcadia-app/website`. The checks still read its output: the Guide
page's `<h1>` is the Guide's title, it closes with `app-store-cta.astro` at `placement="close"`, and
the index links every Guide of its Locale. Without either option the page renders the Package's own
`guide-page.astro` or `guides-index.astro`.

## Components

Each ships as `.astro` source under `@byarcadia-app/website/components/`.

| component                       | what it renders                                                                                                                     |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `layout.astro`                  | `<html lang>`, the head through `metadata.astro`, a `head` slot, and the body inside `email_off`                                    |
| `metadata.astro`                | the head: title, description, canonical, hreflang, Open Graph, Twitter card, theme colours, icons, Smart App Banner, Search Console |
| `language-switcher.astro`       | each Locale by its own name, linking the page's Twin or that Locale's Landing                                                       |
| `footer-links.astro`            | About, the Privacy Policy, the Terms and the contact address, in the Locale's words                                                 |
| `app-store-cta.astro`           | Apple's badge in the page's Locale as a Campaign link, then the price and purchase line; `placement` is `hero` or `close`           |
| `get-app-link.astro`            | the text link to the App Store, such as "Get the app", as a Campaign link with the placement `header`                               |
| `landing-structured-data.astro` | the Landing's JSON-LD: the WebSite, the app, its maker and, from its `faq` prop, the FAQPage                                        |
| `json-ld.astro`                 | one JSON-LD script from its `data` prop, escaped so no value ends the script early                                                  |
| `guides-list.astro`             | a Landing's short list of its Locale's Guides: its default slot (a heading), `limit` of them (5), `sort`, and the link to the index |
| `guides-link.astro`             | the navigation link to the Locale's Guides index, only in a Locale that has a Guide                                                 |

`layout.astro` and `metadata.astro` take a page's `title`, `description`, `noindex` and, for a Guide,
`article` with its two ISO dates. A site's layout wraps `layout.astro` with its own header and footer,
takes the same props and passes its `head` slot on, so the injected pages render in it and a page's
JSON-LD, and a Guide's feed link, reach the head. Its `<main>` holds the page's own content: the
Markdown twin is its text.

```astro
---
// src/layouts/layout.astro

import LanguageSwitcher from "@byarcadia-app/website/components/language-switcher.astro";
import type { Props as BaseProps } from "@byarcadia-app/website/components/layout.astro";
import BaseLayout from "@byarcadia-app/website/components/layout.astro";

export type Props = BaseProps;
---

<BaseLayout {...Astro.props}>
  <slot name="head" slot="head" />
  <header>
    <LanguageSwitcher class="flex gap-2" linkClass="underline" currentClass="font-semibold" />
  </header>
  <main>
    <slot />
  </main>
  <footer>
    <a href="mailto:hello@example.app">Contact</a>
  </footer>
</BaseLayout>
```

The contact address goes inside the layout's body, which `<!--email_off-->` wraps: Cloudflare's email
obfuscation would otherwise hide it from a reader without JavaScript.

## Legal pages and About page

The site writes Markdown and the integration injects the pages, in the site's layout:

| file                            | page                              |
| ------------------------------- | --------------------------------- |
| `src/legal/<locale>/privacy.md` | `/privacy/`, `/<locale>/privacy/` |
| `src/legal/<locale>/terms.md`   | `/terms/`, `/<locale>/terms/`     |
| `src/about/<locale>.md`         | `/about/`, `/<locale>/about/`     |

A Legal page's front matter holds `title`, `description` and `updated`, an ISO date such as
`2026-12-02`. The page shows it as "Last updated" in the Locale's long date form. Every Locale of one
Legal page carries the same `updated`: a build with two dates fails. A translation opens with the
notice that the English version is binding, from `legal.bindingNotice` in the Locale's dictionary:
`This is a translation. The {{link}} is binding.` with `link` as the words of the link. The About page's
front matter holds `title` and `description`, and its head carries an AboutPage graph: about the app,
its main entity the author. Without `legalPage` or `aboutPage` the Markdown renders inside
`<div class="article-body">`, which the site styles.

The Terms link Apple's standard
[Licensed Application End User License Agreement](https://www.apple.com/legal/internet-services/itunes/dev/stdeula/)
in their own text, and every page gives the contact address of the Site config once, inside
`email_off`: write it as a `mailto:` link in the Markdown.

### The provider's details

The About page shows the maker's name, postal address and country in every Locale, beside the contact
address, and the tax number when the Site config holds one. The law asks for them: the Polish
[act on services by electronic means](https://api.sejm.gov.pl/eli/acts/DU/2002/1204/text/U/D20021204Lj.pdf),
art. 5(2), wants the provider's name and address and not an email address alone, and a site that
leads to its maker's own app is read as such a service though it sells nothing itself. Write
`postalAddress` and `taxId` in the Markdown as the Site config holds them, and the country in the
Locale's language. `registerSiteTests` fails on a Locale whose About page lacks one of the values.

### A site's own Legal page and About page

A site with its own look renders the article of both pages with its own components. The Package keeps
the routes, the layout, the head (the About page's AboutPage graph among it), the one-date check of a
Legal page and the binding notice's text.

```ts
website({
  config: siteConfig,
  layout: "./src/layouts/layout.astro",
  legalPage: "./src/components/legal-page.astro",
  aboutPage: "./src/components/about-page.astro",
});
```

| option      | the component renders                                      | its props, exported as                                                                          |
| ----------- | ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `legalPage` | a Legal page's article; the Markdown in its default slot   | `LegalPageProps`: `kind`, `locale`, `title`, `updated`, `updatedLabel`, `notice` (translations) |
| `aboutPage` | the About page's article; the Markdown in its default slot | `AboutPageProps`: `locale`, `title`                                                             |

A component declares `export type Props = LegalPageProps`, so `astro check` holds it to it. `updated`
is the ISO date and `updatedLabel` the same date as the Locale writes it; the words before it are the
dictionary's `legal.lastUpdated`. `notice`, a `BindingNotice`, is the binding notice split around its
link: `before`, then `link` as the words of a link to `href`, the English page, then `after`. The
checks still read the output: the `<h1>` is the title, the date reads
`<lastUpdated>: <time datetime="<updated>"><updatedLabel></time>`, and a translation gives the
notice's words with its link. Without either option the page renders the Package's own
`legal-page.astro` or `about-page.astro`.

## App Store

`app-store-cta.astro` and `get-app-link.astro` give every link to the App Store the Campaign
`site-<page type>-<placement>-<locale>`, with the `pt` provider token of the Site config. The page
type is `landing`, `guides`, `about`, `legal` or `other`; the placement is `header`, `hero` or `close`.
`/get` redirects to the App Store as the Campaign `site-get`.

The Package ships the badges of these Locales, black and white. Each file is Apple's own, unchanged,
as its marketing tools serve it at
`https://toolbox.marketingtools.apple.com/api/v2/badges/download-on-the-app-store/<black|white>/<code>`.
`appStore.action`, the badge's alt text, carries the badge's words:

| Locale | Apple's code | the words on the badge       |
| ------ | ------------ | ---------------------------- |
| `en`   | `en-us`      | Download on the App Store    |
| `de`   | `de-de`      | Laden im App Store           |
| `es`   | `es-mx`      | Descárgalo en el App Store   |
| `fr`   | `fr-fr`      | Télécharger dans l’App Store |
| `nl`   | `nl-nl`      | Download in de App Store     |
| `pl`   | `pl-pl`      | Pobierz w App Store          |

Apple draws two Spanish badges: `es-es`, "Consíguelo en el App Store", for Spain, and `es-mx`, its
Latin American one. A site has one neutral Spanish, `es`, and gets `es-mx`: it says "download", as the
English badge does, with the verb every Spanish speaker uses. A site written for Spain saves the
`es-es` pair as its own.

For any other Locale, a site adds the pair as `src/assets/badges/<locale>-black.svg` and
`<locale>-white.svg`, taken from Apple's marketing tools. A site's own file wins over the Package's.

## AI-SEO

What an assistant, an agent and a search engine read beyond the pages, all from the Site config.

- **`llms.txt`** follows [llmstxt.org](https://llmstxt.org): the app's name, the default Locale's
  `site.description` as the summary, `llms.detail`, then `When to use <app>` from `llms.fits`,
  `When <app> does not fit` from `llms.doesNotFit`, and the links: the Landing of every Locale, the
  App Store as the Campaign link `llms-txt`, and the About page at `/about/`, followed by
  `llms.about`.
- **Markdown twins.** The build writes `index.md` beside every `index.html`, and `404.md` beside every
  404, from the page's `<main>`, its title, description and canonical. Every indexable page links its
  twin as `<link rel="alternate" type="text/markdown">`. `llms-full.txt` holds the twin of each
  default-Locale page `llms.txt` links. `noindex-paths.json` lists the URL path of every `noindex`
  page. `_headers` keeps `llms-full.txt`, that list and the 404 twins out of the index with
  `X-Robots-Tag: noindex`.
- **The Pages Function** answers a request that prefers `text/markdown` with the page's twin, and a
  missing page with its Locale's Markdown 404; a browser gets the HTML page with `Link` headers to its
  twin, `llms.txt` and the ARD manifest; a page on `noindex-paths.json` gets no twin header. It reads only the request and the build output, so the site
  re-exports it in one line, and `_routes.json` keeps every static file out of it:

  ```ts
  // functions/_middleware.ts
  export { onRequest } from "@byarcadia-app/website/middleware";
  ```

- **Agent discovery.** `/.well-known/agent-skills/<agentSkill.name>/SKILL.md` is `llms.txt` under
  front matter with the skill's name and description; `/.well-known/agent-skills/index.json` lists it
  with its SHA-256 digest; `/.well-known/ard.json` and `/.well-known/ai-catalog.json` hold the ARD
  manifest with `agentSkill.queries`.
- **JSON-LD.** The Landing puts `landing-structured-data.astro` in its layout's head slot:
  `<LandingStructuredData slot="head" faq={faq} />`. Its graph holds the WebSite, the
  MobileApplication with `applicationCategory`, the App Store page as `installUrl` and as the first
  `sameAs` (then `appSameAs`), the author as
  a Person (pointing at the About page), the publisher as an Organization with its
  logo and `sameAs`, and the FAQPage from the questions the Landing shows. `@id`s are stable, so
  another page's graph points at the same nodes: each Guide's Article, and the About page's
  AboutPage, which the integration writes itself.
- **IndexNow.** The build serves the key at `/<indexNowKey>.txt`. The deploy runs the Package's bin
  after the upload, which sends every URL of the built sitemap with that key; `--dry-run` prints the
  request and sends nothing:

  ```sh
  pnpm exec byarcadia-website-indexnow dist
  ```

`maker` holds `author` (`name`, `jobTitle`, `sameAs`) and `publisher` (`name`, `url`, `logo`,
`sameAs`), every URL https; `logo` is a square PNG the studio's site serves. `llms` holds `detail`,
`fits` and `doesNotFit` (one sentence each, at least one) and an optional `about`. `agentSkill`
holds `name` (a lowercase slug), `description` (at most 1,024 characters) and two to five `queries`.

## Errors

Each one fails the build with its message; the site fixes its own config.

| message                                                                                           | the fix                                                |
| ------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| `The Site config is invalid:` and `→ at <field>` per problem                                      | fix each field it names                                |
| `Remove <setting> from astro.config`, for `i18n`, `site`, `base`, `trailingSlash`, `build.format` | delete the setting: the integration owns it            |
| `the layout <path> does not exist`, or the `<option> component`, such as `legalPage component`    | point the option at the site's file                    |
| `<file> does not exist`, for `/src/legal/…` or `/src/about/…`                                     | write that Markdown file                               |
| `<file>:` and `→ at <field>`, for a Markdown file's front matter                                  | fix each field it names                                |
| `The <kind> page needs one last-updated date in every Locale`                                     | give every Locale the same `updated`                   |
| `No <black or white> App Store badge for <locale>`                                                | add the Locale's badge to `src/assets/badges/`         |
| `_routes.json would hold <n> rules`                                                               | move the static files beside the pages into a folder   |
| `<path> has no <main>`                                                                            | wrap the page's content in the layout's `<main>`       |
| `the build wrote no llms.txt to read`                                                             | let the injected `llms.txt` build, or write one        |
| `Expected one IndexNow key file at the build's root`, from the IndexNow bin                       | build first, and serve one `/<key>.txt`                |
| `The Guide src/content/guides/<id>.md is not at …`                                                | move it under a Locale folder, with a hyphenated slug  |
| a content error that names a Guide's field                                                        | fix the front matter by the rules of [Guides](#guides) |
| `Broken Guide links:` and one line per file                                                       | fix the `related` slug or the link it names            |
| `The guides collection and the files under src/content/guides/ differ`                            | add the `guides` collection to `src/content.config.ts` |

## Testing

The `testing` entry runs the built-site suite against a site's own build. The site builds once in a
global setup, as the fixture's `tests/global-setup.ts` does, and one test file registers the suite:

```ts
// tests/site.test.ts
import { registerSiteTests } from "@byarcadia-app/website/testing";
import { inject } from "vitest";

import { siteConfig } from "../src/site.config.ts";

registerSiteTests({ config: siteConfig, siteDir: () => inject("siteDir") });
```

It asserts what a visitor, a search engine and a crawler see: the Landing of every Locale, titles of
at most 60 characters and descriptions of at most 160, canonical, hreflang against the sitemap, Open
Graph and its 1200 × 630 images, the theme colours, the Smart App Banner, the Search Console tag, the
icons, the contact address inside `email_off`, the language switcher, the 404s, the sitemap,
`robots.txt` and the Cloudflare Pages files; the Legal pages and the About page in every Locale with
their dates, the binding notice, the EULA link, the footer links, and the About page's AboutPage graph and provider's details; the App Store badge and every
Campaign link, the App Store link with `ct`, as the app's own store URL with the right `pt` and `mt`
and a `ct` named by its page, once per page (an App Store link without `ct` is a citation, of the app
or of another app, and the check leaves it alone); and the one contact address. For AI-SEO it asserts the sections and
links of `llms.txt`, `llms-full.txt`, a twin for every page of the sitemap with its `rel=alternate`
link, the 404 twins and their `X-Robots-Tag: noindex`, what the Pages Function answers a Markdown
client and a browser from the build, the agent skill, its index and digest and the ARD manifest, the
Landing's JSON-LD graph, and the IndexNow key file and request. For every Guide the build wrote it
asserts its place on its index and in its feed, each feed well-formed RSS 2.0, its article head and
Article JSON-LD by the maker, its `lastmod`, hreflang to its real Twins only, its switcher links,
links to Guides that exist, its CTA, its entry in `llms.txt` and its Markdown twin, and the empty
Locale's index kept out of search and navigation. And it asserts that no text makes a
[privacy promise](#privacy-claims). The entry also exports the readers it uses
(`builtSite`, `meta`, `links`, `sitemapUrls`, `jsonLd` and the rest) for a site's own tests.

### Privacy claims

The app decides only what its own code sends, so "your notes never leave your phone" promises more
than it can hold, and "the app sends your notes nowhere" does not. The suite fails on the known
wordings of the first kind, in English, German and Polish: those
[`@byarcadia-app/scripts`](https://github.com/byarcadia-app/foundation/tree/main/tools/scripts#bascripts-privacy-promises)
holds an app's own texts to. It reads every page of the build, the 404s included: its title and
description, its text and headings, the names of its images and controls, and its JSON-LD. It also
reads `llms.txt` and the agent skill.

```text
/privacy/
  says: Your notes never leave your phone.
  holds: The app sends your notes nowhere.
  rule: node_modules/@byarcadia-app/website/skills/byarcadia-app-website-sync/references/privacy-claims.md
```

The wording after `holds` is an example: say it of the app's own data. Correct the sentence by the rule the failure names. A true sentence can read like a promise, such as
one that quotes another app. It gets an exception with its reason, in `tests/site.test.ts`:

```ts
registerSiteTests({
  config: siteConfig,
  siteDir: () => inject("siteDir"),
  privacyExceptions: [
    {
      sentence: "Sample Notes says that your notes never leave your phone.",
      reason: "quotes another app's own claim and names that app",
    },
  ],
});
```

Copy the `sentence` from the failure: it is the whole sentence, with straight apostrophes. It is excused
on every page that holds it. The suite fails on an exception without a reason, and on one that covers
nothing, so a sentence that changes is read again.

A Locale in any other language, `es`, `fr` and `nl` among them, is unchecked, and the suite fails on it
with `UNCHECKED` in the test's name. A person reads every sentence of that Locale by the rule, and then
the suite names it; its test shows as skipped:

```ts
registerSiteTests({
  config: siteConfig,
  siteDir: () => inject("siteDir"),
  privacyUnchecked: ["es", "fr", "nl"],
});
```

The suite also fails on a Locale under `privacyUnchecked` that the site lacks or that it does check, so
a Package that learns a language asks for its Locale to leave the list.

The check finds known wordings, not every false promise: a reader holds the rest to the rule.

## Agent skill

The Package ships its Package skills for the Consumer Site's coding agent under `skills/`, for the
version installed:

| skill                          | what it carries                                                                  |
| ------------------------------ | -------------------------------------------------------------------------------- |
| `byarcadia-app-website`        | the Site config, where each thing lives, the quality bar, the errors, upgrading  |
| `byarcadia-app-website-new`    | a new site from its brief to its first Guides, phase by phase                    |
| `byarcadia-app-website-design` | `PRODUCT.md`, `DESIGN.md`, the Taste baseline and the critique loop              |
| `byarcadia-app-website-copy`   | the review of the words of the Landing, the About page and the FAQ               |
| `byarcadia-app-website-guides` | planning, writing, reviewing and publishing Guides                               |
| `byarcadia-app-website-seo`    | titles and descriptions, Search Console and Bing, the review of what they report |
| `byarcadia-app-website-sync`   | the claims a site makes about its app, privacy included, kept true as it changes |

Link them into the site's `.agents/skills/` and `.claude/skills/` once:

```bash
pnpm dlx skills@1.11.0 sync -a claude-code -y
```

The link points into `node_modules`, so each later install of the Package brings its own skills.

## Source

Read from the Daylight Arc website at
[`fb14d74`](https://github.com/byarcadia-app/daylight-arc-website/tree/fb14d74): `src/i18n/locales.ts`,
`src/i18n/routes.ts`, `src/i18n/pages.ts`, `src/components/metadata.astro`,
`src/components/language-switcher.astro`, `src/layouts/layout.astro`,
`src/components/pages/not-found.astro`, `src/pages/robots.txt.ts`,
`src/integrations/locale-not-found-pages.ts`, `src/integrations/redirects.ts`, `src/utils/redirects.ts`,
`src/utils/campaigns.ts`, `src/utils/legal.ts`, `src/utils/about.ts`, `src/components/app-store-cta.astro`,
`src/components/pages/legal-page.astro`, `src/components/pages/about.astro`, `src/assets/badges/`,
`public/_headers`, `public/_routes.json`, `astro.config.ts`, `src/utils/structured-data.ts`,
`src/components/structured-data.astro`, `src/pages/llms.txt.ts`, `src/utils/llms.ts`,
`src/utils/markdown-twin.ts`, `src/integrations/markdown-twins.ts`, `src/utils/markdown-negotiation.ts`,
`functions/_middleware.ts`, `src/utils/agent-discovery.ts`, `src/integrations/agent-discovery.ts`,
`src/utils/indexnow.ts`, `scripts/indexnow.ts`, `src/pages/[key].txt.ts`, their tests,
`tests/site.test.ts`, and for the Guides `src/content.config.ts`, `src/utils/guide-schema.ts`,
`src/utils/guide-paths.ts`, `src/utils/guide-dates.ts`, `src/utils/guide-files.ts`,
`src/utils/guides.ts`, `src/utils/guides-feed.ts`, `src/components/pages/guide.astro`,
`src/components/pages/guides-index.astro` and `src/components/landing/guides-section.astro`.

## Release

Merging the version pull request publishes the Package through npm trusted publishing, and
[the first publish](../../.changeset/README.md#the-first-publish) of a new Package needs the developer.

## License

[MIT](../../LICENSE)
