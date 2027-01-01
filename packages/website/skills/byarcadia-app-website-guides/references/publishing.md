# Publishing a Guide

A Guide is published when its pull request is merged and the site deploys. The developer merges.
The skill prepares the pull request, checks the day, and verifies the result.

## The pull request

Open it with the repository's pull request skill. The body fills the repository's template and
adds four things:

- **`Merge on <date>`**, the Guide's `datePublished`, and the sentence "A merge on another day
  needs both dates changed." (`daylight-arc-website#71`).
- **The reviews**: the three of them, how many findings each returned and what changed. A reviewer
  that found nothing says so.
- **The app's part**: each claim about the app next to the file of the app's repository that backs it.
- **The open points**: the short list of [the end of the review](review.md#the-end-of-the-review),
  or the sentence that nothing is open.

A Guide that builds on another names it: `Builds on #<n>; merge after it on <date>`. After a review
or a developer's correction, rewrite the body so it describes the pull request as it stands.

Then stop. The developer reads the Guide in the pull request and in the built page. The
pull request waits as ready for that read. The repository's merge setting, auto-merge included,
does not apply to a Guide. If the developer asks for a change, make it and run one pass of the
reviewers it concerns on the changed lines, under the
[second pass's rule](review.md#the-end-of-the-review), before the developer reads again.

## The merge day

The merge day is the publication day: `datePublished` equals the day of the merge, since a future
date does not hold a Guide back.

While the Guide waits, a read date ("read on", "checked on", "as of", the Sources line) is the day
the sources were read. On the day the developer names for the merge, before they merge, take each
Locale's file of the Guide being published or corrected. An older Guide edited only for `related`
keeps its dates.

1. Open every source again. Correct what has changed, and check each correction against its source,
   or with a script when it is a number.
2. Move every read date to that day.
3. Set `dateModified`, and a new Guide's `datePublished`, to that day. A correction keeps its
   `datePublished`. A statement that depends on the date ("next Monday", "this week") is a changed
   line: check it against that day.
4. Commit with the subject `chore(guides): date <slug> to its publication`, run `pnpm check`,
   rewrite the body and tell the developer the pull request is ready.

Only the developer merges.

## A run of Guides: stacked pull requests

Guides in a run edit each other's `related` lists, so a later Guide builds on an earlier one.
Stack them: each pull request's base is the previous Guide's branch, so each diff shows its own
Guide. Use the `gh-stack` skill when the session has it.

- Merge bottom-up, each on its own date. A pull request names the one it builds on.
- After a merge, retarget the next pull request to `main` and rebase it on the new `main` before
  its date: `gh pr edit <n> --base main`, then `git fetch origin` and
  `git rebase --onto origin/main <merged branch> <branch>`. Squash merging writes new commits, and
  this form drops the old ones.
- When a Guide's date moves, the Guides stacked above it move after it, each on a day the developer names.
- At most two finished pull requests wait at a time, except in a short season.

## After the merge

The deploy publishes the Guide. Check, in this order, and report each result:

1. **The deploy run is green.** `gh run list` and `gh run view`.
2. **The page is live:** `curl -sI https://<domain>/guides/<slug>/` answers `200`; the body holds
   the title, the canonical URL and an Article JSON-LD whose `datePublished` equals the merge day.
   A Twin answers at its Locale's path with its hreflang links.
3. **The feed and the sitemap list it:** `/guides/rss.xml` of the Locale holds the item, and the
   sitemap holds its URL with a `lastmod` equal to `dateModified`.
4. **IndexNow ran:** the deploy log's IndexNow step shows `IndexNow 200` or `IndexNow 202`. A
   refusal prints a warning and leaves the deploy green, so read the log, not the colour. A refusal
   goes to the developer, with the response text. A site whose deploy has no IndexNow step has a
   gap in its infrastructure playbook (`byarcadia-app-website-new`): report the gap to the
   developer and go on.
5. **Search Console is the developer's.** Ask the developer to run URL Inspection on the new URL
   and, when it is not indexed, to request indexing, and to paste the result into the plan's
   review ticket. The skill reads what the developer pastes and never opens Search Console.

## Corrections after publication

A fact that turns out wrong goes through the same steps: a branch, the fact check on the changed
lines, the developer's read, and a merge by the developer. It sets `dateModified` to the merge day
and leaves `datePublished`.
