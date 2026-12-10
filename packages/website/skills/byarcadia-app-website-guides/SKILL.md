---
name: byarcadia-app-website-guides
description: "@byarcadia-app/website Guides: plan the next Guides from search evidence, write one from primary sources, have it fact-checked, edited and natively reviewed, and publish it on its date. Use when choosing or scheduling Guide topics, writing or editing a Guide, running a Guide's review, merging or deploying a Guide, or reading Search Console for Guides."
---

# Guides: plan, write, review, publish

A **Guide** answers one search question the app helps with, cites its primary sources and ends in
the App Store CTA. This skill carries one Guide from evidence to its publication day. It ships in
the `@byarcadia-app/website` tarball and comes from the Guides of the Source Site
(`byarcadia-app/daylight-arc-website`).

The developer decides four things: the plan, the Guide after reading it, the merge and what
Search Console says. The skill stops at each and goes on only on the developer's word.

## Before any step

Read, and name in one line each:

- the site's Locales (the Site config) and the slugs of its Guides (`src/content/guides/<locale>/<slug>.md`;
  [how a site adds a Guide](references/writing.md#how-a-site-adds-a-guide));
- the site's `## Guides` section in `AGENTS.md`: its rules win over this skill;
- the app's repository, a Reference of the site (`references/<app>/`): its `GLOSSARY.md`, its
  screens and widgets, its keyword research, its dictionary per Locale.

A Reference that is not cloned is a stop: ask the developer to sync it. A claim about the app is
checked against it, never against memory.

## Steps

1. **Plan.** Follow [`references/planning.md`](references/planning.md). Done when the plan is one
   spec issue holding a dated schedule, every topic carries its evidence and its app part, and the
   developer has approved it. **Stop** for the approval; then file one ticket per Guide and one review
   ticket.
2. **Write one Guide on its own branch.** Follow [`references/writing.md`](references/writing.md).
   Done when every fact is linked where the text states it and listed under Sources, every claim
   about the app has a file in the app's repository that backs it, `related` is set both ways, and
   `pnpm check` is green.
3. **Review it.** Follow [`references/review.md`](references/review.md): fact check and text edit,
   corrections, a second pass over every changed line, native review per Locale, corrections, a
   second pass. Done when every reviewer's last report says `OPEN: 0` and `pnpm check` is green again.
4. **Hand it to the developer.** Open the pull request with the repository's pull request skill.
   The body says `Merge on <date>`, lists each review and what it corrected, and names the app file
   behind each app claim. **Stop**: the developer reads the Guide. Park the pull request as ready for
   that read, whatever the repository's merge setting says. A correction from the read goes through
   step 3's second pass before the developer merges.
5. **Publish.** Follow [`references/publishing.md`](references/publishing.md). The developer merges
   on the publication date. Done when the live page, the deploy's IndexNow step and the feed show the
   Guide, and the developer has been asked to inspect the URL in Search Console.
6. **Review in Search Console** on the date the plan sets. The developer pastes the data; the skill
   turns it into the next tickets. See [planning](references/planning.md#the-review-ticket).

## Rules that hold in every step

- One Guide answers one question. A second Guide for the same question is a link.
- The skill never runs `gh pr merge` on a Guide, never turns on auto-merge for one and never
  moves a Guide's dates to a day the developer has not named.
- A subagent runs each review with the prompt file alone: a fresh agent, read-only, given no draft
  reasoning, no earlier report and no opinion of yours. The prompts are in
  [`references/prompts/`](references/prompts/).
- A number, a date or a claim that changes after a review is a changed line, and a changed line gets
  the second pass.
- A rule a session learns for this site goes to the site's `## Guides` section. A rule that holds
  for every site goes to this skill, by a pull request to `byarcadia-app/foundation-website`.
