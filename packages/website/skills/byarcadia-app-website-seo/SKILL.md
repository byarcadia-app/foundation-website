---
name: byarcadia-app-website-seo
description: "@byarcadia-app/website search presence: write titles and descriptions to length, set up and verify Search Console and Bing Webmaster Tools, and review what they report until the review ends in tickets. Use when writing or cutting a page's title or description, a result shows a title cut off, a site needs its Search Console or Bing property, a page is not indexed, or the developer pastes Search Console or Bing data."
---

# SEO: lengths, search consoles, review

A **Consumer Site** earns its visitors from search, so each page must fit in a result, and the site
must know what Google and Bing report about it. This skill ships in the `@byarcadia-app/website`
tarball and comes from the Source Site's SEO work (`byarcadia-app/daylight-arc-website`: #53, #55,
#57, #59 and #69). A `#n` is an issue or pull request there: `gh issue view <n> -R
byarcadia-app/daylight-arc-website` reads it.

Only the developer can sign in to Search Console and Bing Webmaster Tools. The skill reads the live
site and the built output itself, and stops for every datum in [What only the developer
reads](#what-only-the-developer-reads).

## Before any step

Read, and name in one line each:

- the site's `locales` and `url` and its `searchConsoleVerification` (the Site config), and its
  IndexNow key;
- the site's `AGENTS.md`: its rules win over this skill;
- whether the site is deployed, and the date of its first deploy. A review of a site that is
  not live reads nothing.

## Steps

1. **Fit every title and description.** Follow
   [`references/titles-and-descriptions.md`](references/titles-and-descriptions.md). Done when every
   page of every Locale in the built sitemap has a title of at most 60 characters and a description
   of at most 160, each written for its Locale, and the site's tests hold both limits.
2. **Set up the search engines** (the property before the first Landing merges, the verification
   straight after the first deploy), with
   [`references/search-engines.md`](references/search-engines.md): Search Console, Bing, IndexNow and
   the contact address. **Stop** at each developer step. Done when the live Landing carries the
   verification tag, the developer confirms the property is verified and the sitemap is read, and
   Bing lists the site.
3. **Review** with [`references/review.md`](references/review.md) on the date the site's plan sets,
   and whenever a result looks wrong. **Stop** until the developer has pasted the data the review
   asks for. Done when every page has a verdict and every verdict ends in a ticket or in the reason
   there is none.

## What only the developer reads

Ask for exactly these, by name, and nothing else. A number the developer has not pasted is
unknown: the skill writes "unknown", never an estimate.

| datum                                                             | where the developer reads it                                     | needed by |
| ----------------------------------------------------------------- | ---------------------------------------------------------------- | --------- |
| the HTML tag's `content` value                                    | Search Console, Add property, URL prefix, HTML tag               | setup     |
| "Verify" clicked, the property verified                           | Search Console                                                   | setup     |
| the sitemap submitted, its status                                 | Search Console, Sitemaps                                         | setup     |
| the site imported, its sitemap status                             | Bing Webmaster Tools, Import from Search Console                 | setup     |
| per page: indexed or not, and the reason Google gives             | Search Console, URL Inspection                                   | review    |
| per page: impressions, clicks, average position                   | Search Console, Performance, page filter, last 28 days or longer | review    |
| per page: the main queries with their impressions and clicks      | Search Console, Performance, queries for that page               | review    |
| per Locale: impressions and clicks of all its pages               | Search Console, Performance, a page filter on the Locale's path  | review    |
| per page: discovered, crawled, indexed, and the Copilot citations | Bing Webmaster Tools                                             | review    |
| the date of each read, and the date range                         | the developer                                                    | review    |

The skill never opens either console and never asks for a login.

## Rules that hold in every step

- Read the live site with `curl` and the built output, never from memory: a page's `<title>`,
  `<meta name="description">`, canonical, `noindex`, hreflang and sitemap entry are facts to read.
- A change to a title or description is one change per ticket or pull request, so the next review
  can tell which change moved a result.
- Write down the date of every read and the range it covers. A review that cannot name its range
  is a guess.
- The tag, the keys and the Site config entries are the site's. A rule a session learns for this
  site goes to the site's `AGENTS.md`. A rule that holds for every site goes to this skill, by a
  pull request to `byarcadia-app/foundation-website`.
