# Planning Guides

A plan turns evidence into a dated schedule. It is one spec issue in the site's tracker, in the
shape of the Source Site's Guide plan (`byarcadia-app/daylight-arc-website#60`). The developer
approves it before any ticket exists.

## The evidence

Read three sources for every candidate question. Write the date of each read into the plan.

| source                     | what it gives                                      | how to read it                                                                                                                                                                             |
| -------------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| search suggestions         | the questions people type, per Locale              | Type the seed into Google and read the autocomplete in each Locale's country. Use a browser tool, or ask the developer to paste the list. Keep the exact wording, as people type it.       |
| Google Trends              | the order of the questions and their season        | Compare the candidate questions in one chart, five years, one country per Locale. Trends shows proportions, not volumes: the plan says so. Note each question's yearly peak and its month. |
| the app's keyword research | what the app's own audience searches in the stores | Read the app's keyword research (Daylight Arc keeps it in `store/research/` and `store/listing/tracked-keywords.json`). A phrase at the floor of its scale has no measurable search.       |

A source that cannot be read in this session is a question for the developer. The plan never
holds a number the session did not read or receive.

## What qualifies

A candidate becomes a Guide when it passes all four tests.

1. **The app helps with the question.** Name the app's part in one sentence and the file in the
   app's repository that backs it: a screen, a widget, a glossary term. A popular question the
   app does not help with gets no Guide (Dark Mode at sunset is the Source Site's example).
2. **No other Guide answers it.** List the site's existing Guides next to the candidate. When one
   already holds the answer, the candidate becomes a change to that Guide's title and opening, or
   a link (`daylight-arc-website#74`, `daylight-arc-website#66`).
3. **A primary source exists** for every fact the answer needs. Name it in the plan.
4. **The question is out of the excluded list:** health claims, politics, a page per city, a
   place the app does not model. A city serves as an example of a latitude and never as a page.

## Which Locales

A Guide exists in a Locale where the question is asked. Check that Locale's autocomplete and its
country's Trends line. A question near zero in a Locale waits for the Search Console review; the
plan says so, as the Source Site's German golden hour Twin does (`daylight-arc-website#65`).

- A phrase at the floor of the app's keyword research in a Locale is a reason to write English
  only. It is a reason, not a rule: the Locale's web search decides.
- A Twin is written natively, never sentence by sentence from English. Its facts and numbers
  match the English Guide.
- A Locale with no proof of demand can get one Guide as a test, which Search Console judges
  (the Source Site's Polish decision). The plan names the test and the data that ends it.

## The schedule

Every row carries a publication date. The dates follow the developer's reading time:

- A season sets the latest date: publish before the question's peak, because a new page needs
  time to be indexed. Publication does not wait for the App Store release.
- The default pace is two Guides a week on fixed weekdays while a season lasts, with breaks the
  developer names (Source Site: Monday and Thursday, a break over the holidays). Google treats
  [publishing frequency alone as no spam signal](https://www.seroundtable.com/google-publishing-frequency-spam-34744.html)
  and acts on [many pages without value](https://developers.google.com/search/docs/essentials/spam-policies),
  so the pace follows the review, not a fear of a penalty. When review time runs short, the date moves.
- At most two finished pull requests wait at a time, except in a short season. A new Guide edits
  the `related` lists of older ones, so a long queue means conflicts.
- A comparison Guide goes after every other Guide it links, so its links resolve.

## The spec issue

Title `Spec: Guide topics, <month year> to <month year>`. Body, in this order:

1. **Problem Statement**: the Guides the site has, and what no plan said yet.
2. **Solution**: the pace and the break, then the table
   `Publish | Topic | Locale | Issue` with a row for each Guide and a last row, `After the review`,
   for the Guides that wait.
3. **Decisions**: each rule that shaped the table, one line each.
4. **Evidence**: the questions with the date and the country of each read, and what Trends showed
   in plain sentences (which question stands above which, where it peaks).
5. **Out of Scope** and **Later candidates**.

When a decision holds for the whole site, the same pull request that writes the first Guide adds
it to the site's `## Guides` section.

## The tickets

One ticket per Guide, in this shape:

```markdown
## What to build

**Publish: <date>.** <Locale> Guide on "<the question as people type it>", with the variants
"<variant>" and "<variant>". <What it explains and the table it holds.> <The app's part.>
<Related Guides it links.>

## Rules

The `## Guides` section of `AGENTS.md` and the decisions of the parent spec.

## Acceptance criteria

- [ ] Every fact cites a primary source, linked in the text and listed under Sources.
- [ ] Every claim about the app matches `references/<app>/`.
- [ ] `related` is set, and older Guides link to this one.
- [ ] `pnpm check` and `pnpm build` green.
- [ ] The three reviews ran and their corrections landed before the developer's read.
- [ ] The developer has read the Guide before the merge.
```

A Guide on hold names what it waits for, such as the review ticket.

## The review ticket

One ticket on the review date. It reads Search Console for every Guide and picks the next topics.
No topic outside the plan starts earlier.

The developer pastes the data: only the developer reads Search Console. The skill asks for, per
Guide: indexed or not, impressions, clicks and the main queries. Then it works down three branches:

- **A Guide is not indexed:** find the reason before writing more. Ask the developer for the URL
  Inspection result, then check the page's canonical, `noindex`, sitemap entry and links in.
- **A query has impressions and no clicks:** improve the title and the text, or write a Guide for
  that query.
- **A Locale has no impressions:** write no more Guides in it.

The ticket ends with a comment holding the state of each Guide and, for the next topics, tickets
or the reason there are none. Titles and descriptions in results belong to
`byarcadia-app-website-seo`.
