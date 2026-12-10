# The critique loop

Design work on a page ends on evidence: an `impeccable` critique whose score rises over the last one.
The Source Site critiqued its first Landing, then re-ran the critique four times, and each ticket's gate
was the score to beat:

| run                       | score                                | against the run before                 |
| ------------------------- | ------------------------------------ | -------------------------------------- |
| the first Landing, in #18 | 22/32                                | the score to beat                      |
| #32                       | 23/32                                | rose                                   |
| #41                       | 27/36; 24/32 on the eight #32 scored | rose                                   |
| #44                       | 26/36                                | fell by one; the developer accepted it |
| #45                       | 30/40; 27/36 on the nine #44 scored  | rose, and no heuristic fell            |

`impeccable`'s `critique` owns how a run works: the two assessments, the heuristics, the P0 to P3
severities, the report. This file holds what a byArcadia site adds: the target, the matrix, the gate and
where each finding goes.

## One run

1. **Build the site and serve its output** (`pnpm build`, then the site's preview command), never the dev
   server: the critique judges what a visitor gets.
2. **Run `$impeccable critique` on the page's source file.** Assessment A (the design review) and
   Assessment B (the detector) run as two isolated subagents, as `impeccable` requires. A run with the
   `DEGRADED` banner does not count for the gate: run it again with subagents.
3. **Give Assessment A** the site's `PRODUCT.md` and `DESIGN.md`, the path of
   [`taste-baseline.md`](taste-baseline.md), the served URL of the page in each Locale, and the matrix
   below. Its personas include the site's own from `PRODUCT.md` › Users.
4. **Judge each detector finding against `DESIGN.md`.** A finding the file documents is a false
   positive, and the report says which line documents it (the Source Site's paper `#f5f3ee` flagged as
   `cream-palette`; a type step `DESIGN.md`'s prose names but its front matter lacks, flagged as
   `design-system-font-size`). A step missing from the front matter is a fix to `DESIGN.md` itself.

## The matrix

| axis      | values                                                                                                                                         |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| width     | 390 (phone), 1024 (tablet), 1440 (desktop); 320 for overflow and long Locales                                                                  |
| theme     | light and dark                                                                                                                                 |
| Locale    | every Locale of the site                                                                                                                       |
| input     | pointer, touch and keyboard; the page with JavaScript off, for its first paint                                                                 |
| own state | each interactive piece in each state it has (the Source Site's Live Arc: seven timezones, the fallback city, by drag, tap, keyboard and "Now") |

Assessment A covers every cell. Assessment B scans the sources, then each Locale's URL at 390 and 1440,
and injects its overlay in both themes. The report's Method line names the matrix it ran, so the next
run can be held to the same one.

## The score gate

- **Compare on the heuristics both runs scored.** A heuristic `n/a` in either run drops out of both
  totals ("24/32 on the eight #32 scored, up from 23/32").
- **The gate passes when that total rises.** The first run on a page sets the score to beat; its
  findings are fixed and the page is critiqued again.
- **A heuristic that fell is named,** even when the total rose.
- **When the total does not rise,** run a second, independent Assessment A before you report: on #44 two
  reviewers gave the same 26/36, so the drop was the page's, not one reviewer's. Then stop for the
  developer. They accept the score in writing, and the pull request body says so ("The developer approved
  shipping at 26/36"), or they name what to fix before the next run.

## Where each finding goes

| finding                               | goes                                                                                                                                          |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| any P0                                | fixed in this pull request                                                                                                                    |
| P1 to P3 inside this ticket's scope   | fixed in this pull request                                                                                                                    |
| P1 and P2 outside this ticket's scope | one child ticket of the same parent: each finding by its ID, the report's link, and "the re-run scores above <this score>" among its criteria |
| P3 outside this ticket's scope        | stays in the report; the developer may pull one into the child ticket                                                                         |
| a fix that changes copy               | the English goes to the developer first; the other Locales are written natively after it, never translated sentence by sentence               |

The child ticket may wait on purpose, as #46 waited for the official screenshots, the deploy and the
first Search Console data. The developer decides that.

## The report

Post `impeccable`'s report whole as a comment on the pull request, titled `Impeccable critique: <page>,
after #<ticket>`. The pull request body carries the score, the comparison on the shared heuristics and
the comment's link.

`impeccable` writes its snapshot to `.impeccable/critique/`, which the site never commits, so another
machine or worktree has none. The pull request comment is the record: when no local snapshot holds the
run before, write the report's "Since Last Run" from the previous comment's All Findings table, checking
each ID where it points in the current code.
