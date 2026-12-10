# The search review

A review turns the data Search Console and Bing report into tickets. It is one ticket of its own
on a date, in the shape of the Source Site's #69, and it ends in a comment that holds the state of
every page and a ticket for each piece of work. A review that ends in a table and no ticket is not
finished.

## 1. Ask for the data

**Stop** here. Ask the developer for the data of [What only the developer
reads](../SKILL.md#what-only-the-developer-reads), as one list, with the date range. Ask for:

- per page: indexed or not with Google's reason, impressions, clicks, average position;
- per page: the main queries with their impressions and clicks;
- per Locale: impressions and clicks of all its pages;
- per page, from Bing: discovered, crawled, indexed, and the Copilot citations;
- the date of each read and its range.

A page the developer does not paste is "unknown", and the review lists it under "No data".
The skill goes on only with what is pasted, and says so in the ticket.

## 2. Read the site side

Before any verdict, read each page from the live site, as a crawler does: `curl -s <url>` for the
`<title>`, the description, the canonical, `noindex` and the hreflang links; the sitemap for the
page's URL and `lastmod`; the pages that link to it. Done when each page in the data has these
facts beside its numbers.

## 3. Give each Locale a verdict, then each page

**A Locale** whose pages show no impressions at all has the verdict **no demand shown**: write no
more pages in that Locale until a later review shows impressions, and say so in the comment (the
Source Site's Polish rule, #69). The verdict gates new pages only. Each page of the Locale still gets
its page verdict below, since a page unknown to Google needs repair, not a verdict on demand.

**A page** takes the first branch that matches in Google's data. Read Bing's data for the page the
same way and write its verdict beside Google's: a page Bing has discovered and not crawled is
"unknown to Bing" and waits for the next review once the IndexNow step ran.

| the data says                                | verdict               | the work                                                                                                                                                                                                     |
| -------------------------------------------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Google does not know the URL                 | **unknown to Google** | Check the sitemap entry and a link in from a page Google knows. Ask the developer to run URL Inspection and, once the page is live and linked, to request indexing. Report the date of the request.          |
| Discovered or crawled and not indexed        | **not indexed**       | Find the reason before any new page: the developer pastes the URL Inspection result, then check the page's canonical, `noindex`, sitemap entry, links in and whether another page answers the same question. |
| Indexed, no impressions                      | **indexed, unseen**   | Read the page's queries in the console and its title and text against them; add links in from pages that rank.                                                                                               |
| Indexed, impressions, no clicks              | **shown, not chosen** | Fit the title and description to the query ([titles and descriptions](titles-and-descriptions.md)), or write a Guide for the query (`byarcadia-app-website-guides`).                                         |
| Indexed, clicks, position falling or past 10 | **weak**              | Compare the page with the query's intent; improve the text, the title and the internal links to it.                                                                                                          |
| Indexed, clicks, position steady             | **holds**             | No work. Write the numbers into the comment so the next review can compare.                                                                                                                                  |

Impressions without a query the page answers mean the page ranks for the wrong question. Treat the
queries as the page's real title: the verdict follows the queries, never the page's intent.

## 4. Check the comparison with the last review

Read the last review's comment. For each page, name the change since: indexed since, impressions
up or down, a title changed on which day. A change in a title or description made since the last
review is the first suspect for a change in clicks. A review with no earlier comment says "first
review".

## 5. End in tickets

Write the comment on the review ticket:

```markdown
## Review of <date>, data from <range>

| page | Locale | indexed | impressions | clicks | main queries | verdict |

### No data

<pages the developer did not paste>

### Work

- #<n> <ticket for each verdict that asks for work>
- <or: no ticket, because …>
```

Then file one ticket per piece of work, each with its page, its numbers and its acceptance
criteria, using the site's issue skill. Name the next review's date in the last line and file its
ticket. Done when every page has a verdict, every verdict that asks for work has a ticket, and
the next review has a date.

## The Guides' review

`byarcadia-app-website-guides` plans Guides on a schedule and sets a review ticket for its
topics. That ticket reads its data with this procedure: the same data request, the same verdicts.
Its extra step is the choice of next Guide topics, which follows the plan's rules in
`byarcadia-app-website-guides`.
