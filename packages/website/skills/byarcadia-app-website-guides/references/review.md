# Reviewing a Guide

Three independent reviews read every Guide before the developer does. Each review is a fresh
subagent that runs one prompt file and nothing else. Their corrections land before the developer's
read, so the developer reads a Guide that has already lost its errors.

| review        | prompt                                         | reads                          | catches                                                                    |
| ------------- | ---------------------------------------------- | ------------------------------ | -------------------------------------------------------------------------- |
| fact check    | [`fact-check.md`](prompts/fact-check.md)       | each Locale's file, the app    | numbers, sources, dates, claims                                            |
| text edit     | [`text-edit.md`](prompts/text-edit.md)         | the primary Locale's file      | answer, overclaim, gaps, limits, plain words                               |
| native review | [`native-review.md`](prompts/native-review.md) | one Twin and its English Guide | meaning, wording, local conventions, a Twin's title and description limits |

## The order

1. **Run the fact check and the text edit together,** each on the primary Locale's file. They are
   independent, so they run in parallel.
2. **Apply the corrections.** Take each finding to the file, or answer it in writing with the
   evidence that the text is right. A finding no one answers stays open.
3. **Second pass.** Run the same prompt again with `{{changed_lines}}` filled. A fix can bring a
   new error, as a corrected number brings a new neighbour, and a second pass is how it is found
   (`daylight-arc-website#75`, `#76`, `#77`: corrections had no second review). It reports only what
   is false, what misleads and what is a language error on the changed lines, never a preference.
   With no changed line there is no second pass: an empty `{{changed_lines}}` reads the whole file.
4. **Run the fact check and the native review for each Twin,** together, after the English facts are
   settled.
5. **Apply, then the second pass of both** as in steps 2 and 3, since a Twin's fix can move a number.
6. **Run `pnpm check`.** Fix what fails.

A row, a sentence or a number added at any point is a changed line. The London and Edinburgh rows
of `daylight-arc-website#71` came after the review that would have checked them.

## The end of the review

Each reviewer reads a Guide at most twice: the text edit the primary Locale's file, the fact check
each Locale's file, the native review each Twin. The first pass reads the whole file, the second the
changed lines. There is no third pass. The writer settles what the second pass leaves open:

| point left                            | what happens to it                                                                                                                                         |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| false, misleading or a language error | the writer corrects it and checks the correction against its source, or with a script when it is a number                                                  |
| style                                 | it is dropped                                                                                                                                              |
| one the writer disputes, of any kind  | it goes on a short list in the pull request body: the line, what the reviewer says, what the writer says. The developer decides it while reading the Guide |

A point marked for the fact check is the writer's to check against its source. The review ends when
every point is settled and `pnpm check` is green.

A change the developer asks for later gets one pass of the reviewers it concerns, on the changed
lines, under the second pass's rule. Every other line that changes after its reviewer's second pass
is checked by the writer: against its source, or with a script.

## How to run a prompt

1. Open the prompt file and copy the text under `## Prompt`.
2. Fill each `{{placeholder}}` with its value. For a correction to a live Guide, the fact check's
   `{{date_published}}` is the live `datePublished` and `{{publication_date}}` the merge day. A placeholder that holds a file path is read from
   disk by the reviewer, so give the path and the Guide's full text is never pasted twice.
3. Start a fresh subagent with that text as its whole prompt. Give it no draft reasoning, no earlier
   report, no opinion of the Guide and no hint of what you expect to find.
4. The reviewer changes no file. It returns the report the prompt asks for.
5. Keep each report. The pull request body names the review, the number of findings and what changed.

A reviewer that returns without `OPEN: n`, with a ledger row that has no verdict, or without its
coverage statement is run again, and its report counts as no pass.

## The failures each review catches

Each failure below was seen in a Guide pull request of the Source Site or of a Consumer Site. Each
maps to the step that catches it.

| failure seen                                                                                                                                                                                                                      | seen in                                        | caught by                                                                                       |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| **A wrong number.** A twilight length that did not hold on the dates beside it. A polar example that kept the refracted decimals of a table the app does not use. A blue hour called longer than golden hour where it is shorter. | `daylight-arc-website#70`, `#36`               | fact check, steps "Recompute every number" and "Check the app's definitions"                    |
| **An overclaim.** A feature every app has, listed as the app's strength. "Paid once" for the app when four of five are. A comparison with no check date.                                                                          | `daylight-arc-website#34`                      | text edit, step "Hunt overclaims", and fact check, step "Check claims about other products"     |
| **An inverted meaning in Polish.** Evenings that "get longer" read as the dark ones getting longer.                                                                                                                               | `daylight-arc-website#70`                      | native review, step "Translate it back"                                                         |
| **An unverifiable source.** A link to API documentation instead of the data. A city aside no page backs. A source listed under Sources and never linked in the text.                                                              | `daylight-arc-website#37`, `#36`               | fact check, step "Check every source"                                                           |
| **A date unequal to the publication.** A `datePublished` that is not the merge day. A published check date not `dateModified`. A Guide merged on another day than its pull request names.                                         | `daylight-arc-website#70`, `#34`, `#71`        | fact check, step "Check the dates", and [publishing](publishing.md#the-merge-day)               |
| **A claim about the app that the app does not make.** A medium widget said to spell out a change that every widget writes in its short form.                                                                                      | `daylight-arc-website#70`                      | fact check, step "Check claims about the app"                                                   |
| **A gap.** A Guide on the evenings that leaves out the clock change, the largest jump in evening light.                                                                                                                           | `daylight-arc-website#70`                      | text edit, step "Find what the reader needs and does not get"                                   |
| **A title that asks another question than the text answers.**                                                                                                                                                                     | `daylight-arc-website#74`                      | text edit, step "Check the answer comes first"                                                  |
| **A title or description cut in a result.**                                                                                                                                                                                       | `daylight-arc-website#57`                      | text edit, step "Check the limits"                                                              |
| **Two Guides on one question.**                                                                                                                                                                                                   | `daylight-arc-website#66`, `#74`               | text edit, step "Check the Guide against its neighbours"                                        |
| **A correction told to change its `datePublished`.** A fact check given one date asked a correction to a live Guide to move `datePublished` to the merge day, on every pass.                                                      | `cardpost-website#35`                          | fact check, step "Check the dates", with `{{date_published}}`                                   |
| **A text edit that never ends.** Nineteen second passes on one Guide, each raising style points on the lines the pass before had reworded, some undoing earlier ones.                                                             | `cardpost-website#33`                          | text edit, the second-pass scope                                                                |
| **A correction no one reviewed.** A fix, a new row or a changed number after the review.                                                                                                                                          | `daylight-arc-website#71`, `#75`, `#76`, `#77` | the second pass, steps 3 and 5 above, and [the writer's check](#the-end-of-the-review) after it |
| **A read date reported on every pass.** A Guide written before its publication date got the same finding on "All pages read on" from each fact check.                                                                             | `loudscale-website#19`, `#21`, `#22`           | fact check, step "Check the dates", and [publishing](publishing.md#the-merge-day)               |
| **A native review that never ends.** One German review returned 54, 37, 10, 8 and 7 findings, new wording points on lines an earlier pass had reworded.                                                                           | `loudscale-website#21`                         | native review, the second-pass scope, and [the end of the review](#the-end-of-the-review)       |

A failure that no row names is a new failure. Add its row and the prompt step that catches it
to this table in the same pull request that fixes it.
