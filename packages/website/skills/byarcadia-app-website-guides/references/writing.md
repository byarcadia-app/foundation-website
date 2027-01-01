# Writing a Guide

One Guide is one Markdown file per Locale at `src/content/guides/<locale>/<slug>.md`, on its own
branch, in its own pull request. Pages, the feed, Article JSON-LD, the sitemap `lastmod`,
`llms.txt` and the Markdown twin follow from the file. The site's `## Guides` section says
where the site differs.

## How a site adds a Guide

`@byarcadia-app/website` builds everything from the file; the site writes no page code for it.

- Once per site, `src/content.config.ts` holds
  `guides: defineCollection({ loader: guidesLoader(), schema: guideSchema })`, the loader and schema
  imported from `@byarcadia-app/website` (the `byarcadia-app-website` skill has the setup).
- `<locale>` is a Locale of the Site config. `<slug>` is lowercase words joined by hyphens, and a
  Twin uses the same slug in its own Locale's folder: the same slug is what pairs Twins.
- The Package injects the page at `/guides/<slug>/` (`/<locale>/guides/<slug>/` outside `en`), lists
  it on the Locale's index `/guides/` and in its feed `/guides/rss.xml`, and gives it its hreflang,
  its language switcher links and its sitemap `lastmod`.
- A byline, figure or typesetting the site's Guides share lives in the site's own components, passed
  as `website({ guidePage: "./src/components/guide-page.astro", guidesIndex:
  "./src/components/guides-index.astro" })`. `guidePage` renders the article: it gets `guide`,
  `related` and `locale` (`GuidePageProps`) and the text in its default slot. `guidesIndex` renders
  the index from its heading to its list, such as a thumbnail per Guide: it gets `guides`, `locale` and
  `feedUrl` (`GuidesIndexProps`). The article keeps the Guide's title as its `<h1>` and closes with
  the App Store CTA at `placement="close"`, and the index links every Guide: the site's tests check
  both.
- The build fails on a missing, empty or unknown front matter field, a title past 60 characters, a
  description past 160, a `dateModified` before `datePublished`, an unknown or self `related` slug,
  and an in-text link to a Guide that does not exist.

## The order of work

1. Read the ticket. Name the question, its variants and the date.
2. Gather the primary sources first, then write. A fact with no source is not written.
3. Draft the English or the primary Locale. Write each Twin natively afterwards, from the
   question people ask in that Locale.
4. Verify the app's part against the app's repository.
5. Set `related` both ways, run `pnpm check`, build and read the page.

## Front matter

```yaml
---
title: "When do the days get longer? Dates by latitude"
description: "The days grow longer after 21 December and the evenings come back first. Dates and minutes gained a day at 40°, 52° and 60° N."
datePublished: 2026-12-10
dateModified: 2026-12-10
related: [why-winter-days-are-short, golden-hour-through-the-year]
---
```

- `title`: at most 60 characters, no site name after it. It leads with the question as people
  type it. A longer title is cut in a result.
- `description`: at most 160 characters. It holds the answer, or the date the answer turns on.
- `datePublished`: the publication day, which is the day of the merge. A future date does not hold
  a Guide back; the deploy publishes it.
- `dateModified`: the day of the last change to a fact or a sentence. It equals `datePublished` on
  a new Guide. A change to `related` alone leaves it as it is.
- `related`: slugs of Guides in the same Locale, two or more. An unknown slug, or the Guide's own,
  fails the build.
- No other field: the build fails on one, a misspelt `dateModified` included.
- The slug never changes after publication. A new title keeps the URL and its Twins.

## The text

- **Answer first.** The title, the description and the first lines hold the answer to the
  planned question: the date, the number, the yes or the no. The reason follows. A Guide whose
  title asks another question than its text answers is rewritten (`daylight-arc-website#74`).
- **One question.** The headings are the questions or the plain labels of its parts. A part that
  answers another Guide's question becomes a link to it.
- **Plain words.** Short sentences, one idea each. A term is explained where it first appears.
- **A table when rows compare.** Keep a table to four columns so it fits a 375 px screen. A figure
  is optional and is the site's own piece.
- **Examples of a place are latitudes.** A city stands for its latitude, with its local clock
  time, and the text says so. No page is about a city.
- **A safety step first.** A warning (never look straight at the sun) comes before the step it
  guards.
- **No health claims, no politics.** No claim that holds only with a study the Guide does not cite.
- **Estimates are named estimates.** A computed time says it is an estimate and where a reader
  can check it.

## Sources

Every fact has a primary source: the party that measures, makes or publishes the thing, or a
datum a reader can reproduce. Apple's own pages, the U.S. Naval Observatory, NASA, an
EU directive and a competitor's own page are primary. A blog, an encyclopedia, a forum or an
aggregator is a pointer to a primary source: follow it and cite what it cites.

- **Link where the text states the fact**, and list the source under `## Sources` with what it
  backs: `- U.S. Naval Observatory, [<page>](<url>): <the facts it backs>.`
- **Link the datum, not the documentation.** A day length links the table or the query that gives it
  (`daylight-arc-website#37` replaced a link to API docs with the query for each day).
- **A computed number says how it was computed** and links a tool that lets the reader check a row.
  Where the source and the computation differ by a few minutes, round and write "about".
- **The last line of Sources** reads `All pages read on <date>.` The date is the day the pages were
  read, and a check date the text names is the same day.
  [The merge day](publishing.md#the-merge-day) reads them again and moves it.
- **A quote** is in quotation marks and comes with its link.
- **An aside with no source is cut.** A city fact, a rule of thumb or a "usually" that no page backs
  goes (`daylight-arc-website#36`).

## Claims about the app

The app's part is one section: what the app shows for this question, in the app's own words.

- Every sentence about the app names a file of the app's repository in the pull request body:
  its glossary term, its screen or widget code, its dictionary, its store listing.
- The app's definitions are the Guide's definitions. A band, a range or a term uses the app's number
  and the app's name for it.
- A sentence on privacy or on what leaves the phone follows the sync skill's
  [privacy claims](../../byarcadia-app-website-sync/references/privacy-claims.md).
- Say what the app does not show when a reader would expect it. The Guide is an answer, and the
  app is part of the answer.
- An app that is not on the App Store yet has no App Store page to cite: its row comes from the
  maker's listing, and the Guide says so. No price appears where the site's `PRODUCT.md` rules it out.
- A sentence about the app is written in the present tense and holds as long as the app's code does.
  The sync skill (`byarcadia-app-website-sync`) finds the sentences an app change makes untrue.

## Comparison Guides

A Guide that compares apps follows three more rules (`daylight-arc-website#34`):

- Every fact about another app comes from that app's own page, read on the check date. The Guide
  names the date, and on the publication day every check date equals `dateModified`.
- A field the page leaves out reads "The page does not say". Nothing is guessed.
- The Guide says where another app is stronger, and claims for the app only what the app has alone.
  A feature every app in the table shares, such as StandBy showing any small widget, is no
  strength.

## Twins

A Twin keeps the facts and the numbers of the Guide it pairs with, and nothing else of its
sentences.

- Write it from the question people ask in its Locale. The order of parts may differ.
- Use the Locale's clock, units, date format and number format, and its own primary sources
  where they exist (a national time authority, a directive in the Locale's language).
- Use the app's words from the app's dictionary of that Locale.
- A Guide exists only in its Locales. Only real Twins carry hreflang.
- `related` lists slugs of the Guide's own Locale. Twins reach each other through hreflang.

## Related both ways

- The new Guide lists two or more related Guides.
- Each of those Guides gains the new slug in its `related`, and an in-text link
  `[title](/guides/<slug>/)` where the text mentions it (`/<locale>/guides/<slug>/` outside `en`).
  `related` is any YAML list: on one line, across lines, or one `- slug` per line.
- Edit an older Guide's `related` and links only; its facts and `dateModified` stay.

## Before the review

- `pnpm check` and `pnpm build` are green.
- Read the built page at 375 px and at a desktop width. No sideways scroll, tables included.
