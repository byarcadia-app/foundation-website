# @byarcadia-app/website

The Astro integration behind the websites of byArcadia's iOS apps. A **Consumer Site** adds it, gives
it a **Site config**, and gets its Locales, the head of every page, `robots.txt`, the sitemap, the 404
of every Locale and the Cloudflare Pages files; its test suite checks all of it with one call to
`registerSiteTests`. Its tarball carries the **Package skills** that take a site from its brief to its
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
Site config. `layout` is required: the injected pages render in it. `public/` holds `favicon.svg`, a 180 × 180 `apple-touch-icon.png` and a 1200 × 630
`og/<locale>.png` for every Locale. The Tailwind entry imports the Package's stylesheet, so Tailwind
sees the classes of its components:

```css
/* src/styles/global.css */
@import "tailwindcss";
@import "@byarcadia-app/website/styles.css";
```

## The Site config

`defineSiteConfig` types it; the integration parses it with zod when `astro.config.ts` loads.

| field                       | what it holds                                                                  |
| --------------------------- | ------------------------------------------------------------------------------ |
| `appName`                   | the app's name, in one place                                                   |
| `url`                       | the site's https origin, such as `https://example.byarcadia.app`               |
| `appStoreId`                | the digits of the app's App Store URL                                          |
| `providerToken`             | the App Analytics provider token every Campaign link carries                   |
| `contact`                   | the one address the site gives for questions                                   |
| `themeColors`               | `{ light, dark }`: the browser's `theme-color` per colour scheme, as `#rrggbb` |
| `searchConsoleVerification` | optional: the content of Google Search Console's HTML tag                      |
| `locales`                   | each Locale by its code, `en` among them, in the language switcher's order     |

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

- **Legal pages and About page**, injected at `/privacy`, `/terms` and `/about` of every Locale, from
  the site's Markdown. See [Legal pages and About page](#legal-pages-and-about-page).

A site's own page at a path the integration injects, such as `src/pages/robots.txt.ts`, wins.

## Components

Each ships as `.astro` source under `@byarcadia-app/website/components/`.

| component                 | what it renders                                                                                                                     |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `layout.astro`            | `<html lang>`, the head through `metadata.astro`, a `head` slot, and the body inside `email_off`                                    |
| `metadata.astro`          | the head: title, description, canonical, hreflang, Open Graph, Twitter card, theme colours, icons, Smart App Banner, Search Console |
| `language-switcher.astro` | each Locale by its own name, linking the page's Twin or that Locale's Landing                                                       |
| `footer-links.astro`      | About, the Privacy Policy, the Terms and the contact address, in the Locale's words                                                 |
| `app-store-cta.astro`     | Apple's badge in the page's Locale as a Campaign link, then the price and purchase line; `placement` is `hero` or `close`           |
| `get-app-link.astro`      | the text link to the App Store, such as "Get the app", as a Campaign link with the placement `header`                               |

`layout.astro` and `metadata.astro` take a page's `title`, `description`, `noindex` and, for a Guide,
`article` with its two ISO dates. A site's layout wraps `layout.astro` with its own header and footer
and takes the same props, so the injected pages render in it:

```astro
---
// src/layouts/layout.astro
import type { Props as BaseProps } from "@byarcadia-app/website/components/layout.astro";
import BaseLayout from "@byarcadia-app/website/components/layout.astro";
import LanguageSwitcher from "@byarcadia-app/website/components/language-switcher.astro";

export type Props = BaseProps;
---

<BaseLayout {...Astro.props}>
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
front matter holds `title` and `description`. The Markdown renders inside `<div class="article-body">`,
which the site styles.

The Terms link Apple's standard
[Licensed Application End User License Agreement](https://www.apple.com/legal/internet-services/itunes/dev/stdeula/)
in their own text, and every page gives the contact address of the Site config once, inside
`email_off`: write it as a `mailto:` link in the Markdown.

## App Store

`app-store-cta.astro` and `get-app-link.astro` give every link to the App Store the Campaign
`site-<page type>-<placement>-<locale>`, with the `pt` provider token of the Site config. The page
type is `landing`, `guides`, `about`, `legal` or `other`; the placement is `header`, `hero` or `close`.
`/get` redirects to the App Store as the Campaign `site-get`. The badges of `en`, `de` and `pl` ship
with the Package; a site adds a Locale's pair as `src/assets/badges/<locale>-black.svg` and
`<locale>-white.svg`, taken from Apple's marketing tools, and its own file wins.

## Errors

Each one fails the build with its message; the site fixes its own config.

| message                                                                                           | the fix                                              |
| ------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| `The Site config is invalid:` and `→ at <field>` per problem                                      | fix each field it names                              |
| `Remove <setting> from astro.config`, for `i18n`, `site`, `base`, `trailingSlash`, `build.format` | delete the setting: the integration owns it          |
| `the layout <path> does not exist`                                                                | point `layout` at the site's layout file             |
| `<file> does not exist`, for `/src/legal/…` or `/src/about/…`                                     | write that Markdown file                             |
| `<file>:` and `→ at <field>`, for a Markdown file's front matter                                  | fix each field it names                              |
| `The <kind> page needs one last-updated date in every Locale`                                     | give every Locale the same `updated`                 |
| `No <black or white> App Store badge for <locale>`                                                | add the Locale's badge to `src/assets/badges/`       |
| `_routes.json would hold <n> rules`                                                               | move the static files beside the pages into a folder |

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
their dates, the binding notice, the EULA link and the footer links; the App Store badge and every
App Store link as a Campaign link; and the one contact address. The entry also exports the readers it uses (`builtSite`,
`meta`, `links`, `sitemapUrls` and the rest) for a site's own tests.

## Agent skill

The tarball ships `skills/byarcadia-app-website`, which describes the Site config, the areas and the
quality bar, beside the process skills `byarcadia-app-website-*`. A site links them with
`pnpm dlx skills@1.10.0 sync -a claude-code -y`.

## Source

Read from the Daylight Arc website at
[`fb14d74`](https://github.com/byarcadia-app/daylight-arc-website/tree/fb14d74): `src/i18n/locales.ts`,
`src/i18n/routes.ts`, `src/i18n/pages.ts`, `src/components/metadata.astro`,
`src/components/language-switcher.astro`, `src/layouts/layout.astro`,
`src/components/pages/not-found.astro`, `src/pages/robots.txt.ts`,
`src/integrations/locale-not-found-pages.ts`, `src/integrations/redirects.ts`, `src/utils/redirects.ts`,
`src/utils/campaigns.ts`, `src/utils/legal.ts`, `src/utils/about.ts`, `src/components/app-store-cta.astro`,
`src/components/pages/legal-page.astro`, `src/components/pages/about.astro`, `src/assets/badges/`, `public/_headers`, `public/_routes.json`, `astro.config.ts` and
`tests/site.test.ts`.

## Release

Merging the version pull request publishes the Package once `NPM_TOKEN` is set. The first publish needs
the developer: see [the first publish](../../.changeset/README.md#the-first-publish).

## License

[MIT](../../LICENSE)
