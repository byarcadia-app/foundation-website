# Fixture Consumer Site

A **Consumer Site** that lives in this repository, never published. The Packages build and test
against it, so a change to a Package is judged on the output a visitor, a search engine and an agent
would see.

It builds with Astro and Tailwind 4. A Package under test is a workspace dependency of this site,
which sets only its Site config: `src/site.config.ts`, for a made-up app in `en`, `de` and `pl`.
`astro.config.ts` passes it to `@byarcadia-app/website` with `src/layouts/layout.astro`, its
`guidePage`, `guidesIndex`, `legalPage` and `aboutPage` (each the file of that name in
`src/components/`), and never sets `site` or `i18n`. The site's own part is its Landing per Locale with its FAQ and the Package's
`landing-structured-data.astro` in the head, its layout, its dictionaries in `src/i18n.ts`, the icons
and Open Graph images in `public/`, the Markdown of its Legal pages (`src/legal/<locale>/`) and About
page (`src/about/`), from which the integration builds their pages, and `functions/_middleware.ts`,
which re-exports the Package's Pages Function.

`pnpm --filter @byarcadia-app/fixture-consumer-site build`, then
`pnpm dlx wrangler pages dev dist` from this folder, serves the build with the Pages Function, so
`curl -H "Accept: text/markdown" http://localhost:8788/de/` answers with the German Landing's
Markdown twin.

Its Guides are Markdown files in `src/content/guides/`, declared in `src/content.config.ts`: two in
`en`, two in `de` (one the Twin of an English Guide, one with no Twin) and none in `pl`, so the suite
sees a Twin, a Guide without one and a Locale with an empty Guides index. One English title holds an
apostrophe and an ampersand, for the feed.

## The suite

`pnpm test` runs the suite from the root, or `pnpm --filter @byarcadia-app/fixture-consumer-site test`
from anywhere.

- `tests/global-setup.ts` builds the site twice per run, each to a temporary directory, before any
  test file starts: as it is, and with `FIXTURE_COMPONENTS=package`, which leaves out `guidePage`,
  `guidesIndex`, `legalPage` and `aboutPage` so the Package's own components render the Guide pages,
  the indexes, the Legal pages and the About page. No suite builds
  again and none touches `dist/`.
- `tests/site.test.ts` registers the Package's built-site suite, `registerSiteTests`, against each
  build and the Site config, with an exception for the sentence of an English Guide that quotes another
  app's privacy promise.
- `tests/built-site.test.ts` holds the checks of the fixture's own: `tests/site.ts` reads the output
  with `exists(path)` and `read(path)`, and the second build with `readPackageComponents(path)`.
- A test asserts what the build wrote, never how a page is made.

The site's build reads the Package's `dist/`, which `pnpm install` builds and `pnpm build` rebuilds.
After a change to a Package, `pnpm --filter @byarcadia-app/website build` before a test run here.

`pnpm build` writes the site to `dist/`, and `pnpm --filter @byarcadia-app/fixture-consumer-site dev`
serves it.
