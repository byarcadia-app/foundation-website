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
   independent, so they run in parallel. Run a fact check on each Twin's file too, once its
   facts are settled.
2. **Apply the corrections.** Take each finding to the file, or answer it in writing with the
   evidence that the text is right. A finding no one answers stays open.
3. **Second pass.** Run the same prompt again on the changed lines only: pass the changed lines with
   `{{changed_lines}}` filled. A fix can bring a new error, as a corrected number brings a new
   neighbour, and a second pass is how it is found (`daylight-arc-website#75`, `#76`, `#77`: corrections
   had no second review). Repeat until the report says `OPEN: 0`. A second pass of the text edit
   raises only what hurts the reader, so it ends: a style point on a line the last pass reworded
   would reopen it on every pass.
4. **Run the native review for each Twin,** after the English facts are settled.
5. **Apply, then a second pass** as in steps 2 and 3, native reviewer and fact check together,
   since a Twin's fix can move a number.
6. **Run `pnpm check`.** Fix what fails and go back to step 3 for each changed line.

A row, a sentence or a number added at any point is a changed line. The London and Edinburgh rows
of `daylight-arc-website#71` came after the review that would have checked them.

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
coverage statement is run again.

## The failures each review catches

Each failure below was seen in a Guide pull request of the Source Site. Each maps to the step that
catches it.

| failure seen                                                                                                                                                                                                                      | seen in                                        | caught by                                                                                   |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------- |
| **A wrong number.** A twilight length that did not hold on the dates beside it. A polar example that kept the refracted decimals of a table the app does not use. A blue hour called longer than golden hour where it is shorter. | `daylight-arc-website#70`, `#36`               | fact check, steps "Recompute every number" and "Check the app's definitions"                |
| **An overclaim.** A feature every app has, listed as the app's strength. "Paid once" for the app when four of five are. A comparison with no check date.                                                                          | `daylight-arc-website#34`                      | text edit, step "Hunt overclaims", and fact check, step "Check claims about other products" |
| **An inverted meaning in Polish.** Evenings that "get longer" read as the dark ones getting longer.                                                                                                                               | `daylight-arc-website#70`                      | native review, step "Translate it back"                                                     |
| **An unverifiable source.** A link to API documentation instead of the data. A city aside no page backs. A source listed under Sources and never linked in the text.                                                              | `daylight-arc-website#37`, `#36`               | fact check, step "Check every source"                                                       |
| **A date unequal to the publication.** A `datePublished` that is not the merge day. A check date that is not `dateModified`. A Guide merged on another day than its pull request names.                                           | `daylight-arc-website#70`, `#34`, `#71`        | fact check, step "Check the dates", and [publishing](publishing.md#the-merge-day)           |
| **A claim about the app that the app does not make.** A medium widget said to spell out a change that every widget writes in its short form.                                                                                      | `daylight-arc-website#70`                      | fact check, step "Check claims about the app"                                               |
| **A gap.** A Guide on the evenings that leaves out the clock change, the largest jump in evening light.                                                                                                                           | `daylight-arc-website#70`                      | text edit, step "Find what the reader needs and does not get"                               |
| **A title that asks another question than the text answers.**                                                                                                                                                                     | `daylight-arc-website#74`                      | text edit, step "Check the answer comes first"                                              |
| **A title or description cut in a result.**                                                                                                                                                                                       | `daylight-arc-website#57`                      | text edit, step "Check the limits"                                                          |
| **Two Guides on one question.**                                                                                                                                                                                                   | `daylight-arc-website#66`, `#74`               | text edit, step "Check the Guide against its neighbours"                                    |
| **A correction told to change its `datePublished`.** A fact check given one date asked a correction to a live Guide to move `datePublished` to the merge day, on every pass.                                                      | `cardpost-website#35`                          | fact check, step "Check the dates", with `{{date_published}}`                               |
| **A text edit that never ends.** Nineteen second passes on one Guide, each raising style points on the lines the pass before had reworded, some undoing earlier ones.                                                             | `cardpost-website#33`                          | text edit, the second-pass scope                                                            |
| **A correction no one reviewed.** A fix, a new row or a changed number after the review.                                                                                                                                          | `daylight-arc-website#71`, `#75`, `#76`, `#77` | the second pass, steps 3 and 5 above                                                        |

A failure that no row names is a new failure. Add its row and the prompt step that catches it
to this table in the same pull request that fixes it.
