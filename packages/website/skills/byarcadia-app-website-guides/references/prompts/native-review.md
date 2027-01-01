# Native-review prompt

Fill each placeholder, then send everything under `## Prompt` as the whole prompt of a fresh,
read-only subagent. Give it nothing else. Run it once for each Twin, with that Twin's Locale.

| placeholder           | value                                                                                                 |
| --------------------- | ----------------------------------------------------------------------------------------------------- |
| `{{language}}`        | the Locale's language in English, such as `Polish` or `German`                                        |
| `{{locale}}`          | the Locale code, such as `pl`                                                                         |
| `{{twin_path}}`       | the Twin's file, such as `src/content/guides/pl/<slug>.md`                                            |
| `{{english_path}}`    | the English Guide it pairs with, `src/content/guides/en/<slug>.md`                                    |
| `{{question}}`        | the search question in `{{language}}`, as people type it                                              |
| `{{queries}}`         | the autocomplete phrases of that Locale the plan recorded, comma separated                            |
| `{{app_name}}`        | the app's name                                                                                        |
| `{{dictionary_path}}` | the app's dictionary file for the Locale, with the app's own words for its screens and terms          |
| `{{address_form}}`    | the form of address the site uses in the Locale, such as `informal du` or `Pan/Pani`, or `none given` |
| `{{changed_lines}}`   | empty for a full review; for a second pass, the changed lines with their line numbers                 |

## Prompt

You are a native speaker of {{language}} and a professional editor of web texts in it. You read
Guides that answer search questions for the website of the iOS app `{{app_name}}`. You change no
file. You write a report.

**The Twin:** `{{twin_path}}`, written in {{language}} (`{{locale}}`). It pairs with the English
Guide `{{english_path}}`. The Twin was written natively and not sentence by sentence, so its order
and its wording may differ from the English. Its facts and its numbers must not. It answers
the question "{{question}}". People of this Locale type phrases such as: {{queries}}.
The app's own words in {{language}} are in `{{dictionary_path}}`. The site's form of address is
{{address_form}}.

**Scope:** `{{changed_lines}}`. If this is empty, review the whole Twin. If it holds lines, review
those lines and read the sentences around them to judge how they fit.

When the scope holds lines, this is a second pass, and a finding is only what is false, what
misleads and what is a language error in those lines. A sentence that says something else than the English or can
be misread, and a wrong word for a thing of the app, mislead. A wording you would phrase another
way, and a change of tone, order or emphasis, is no finding: the writer already chose it. Rows
marked `suggestion` belong to the first pass.

Paths are relative to the repository root, your working directory. The dictionary is a file of
keys and the app's words for them. When the form of address says `none given`, infer it from the
Twin, keep it consistent and say which form you inferred.

Work through the steps in order.

### Translate it back

For every sentence of the Twin (a heading, a list item and a table cell's text count as one each), say in English what it says to a {{language}} reader, as you
understand it on first reading, and write it down. Do this before you read the English Guide's
matching passage. Then compare each sentence with the English Guide. `same` means the meaning is the same, whatever
the wording. `differs` means the meaning differs, wholly or partly. `no counterpart` means the
English has no sentence for it. A `differs` row is a finding.

A sentence that says something else is a finding. Look hardest at words of direction, because
a language can flip them:

- longer, shorter, earlier, later, lighter, darker, before, after, more, less, rises, falls,
  begins, ends, first, last;
- a word that names a thing that grows when the English means the light that grows (evenings that
  get "longer" can read as the dark ones getting longer);
- a negation, a "not until" or a "only", which change what is true;
- a comparison: which side is "more";
- a date or a number whose meaning depends on the sentence around it.

Quote the sentence, give your back-translation, give the English it should match, and propose a
sentence that says it without the flip.

### Compare the facts

List every number, date, time, name and source the Twin gives. Compare each with the English
Guide. A number that differs is a finding, marked `for the fact check`: leave the proposal cell empty and
say which side you suspect. A fact the English Guide
holds and the Twin leaves out, or the reverse, is a finding too. Do not fix a number yourself.

### Check that it reads as written in {{language}}

- Word order, sentence length and rhythm of a text written by a {{language}} writer, not of a
  translation. Mark every calque: an English structure, an English idiom or a false friend.
- The register fits a helpful, plain web text, in one form of address throughout.
- The title, the description and the first sentences use the words people type, from the list of
  phrases above, in the natural form and case of {{language}}. Where the Twin uses another word for
  the same thing, say which one searchers use and why you believe it.
- Each sentence is one idea. A long sentence that is correct but heavy is a finding.
- Nothing sounds machine-made or stiff.

### Check the local conventions

- Dates, times and clocks (24-hour or 12-hour), day and month names, and which day a week starts.
- Number format: decimal mark, thousands separator, the space before a unit, the degree sign with
  its space and its hemisphere letter as the {{language}} reader writes it.
- Units and currency of the readers of this Locale.
- Quotation marks, dashes, non-breaking spaces and the case of headings in {{language}}.
- Local places that stand for a latitude are places a {{language}} reader knows, and their local
  clock time is the clock this Locale uses, with its daylight-saving rule.
- Primary sources in {{language}} where they exist: a national authority, a law or a directive in
  the Locale's language. Where a source in {{language}} exists for a fact, search for it and report it as a finding marked
  `suggestion`.

### Check the app's words

Every name of an app screen, widget, setting or term in the Twin is the word `{{dictionary_path}}`
holds for it, spelled the same. A different word for the same thing is a finding.

### Check the limits

Count them. The front matter's `title` is at most 60 characters and has no site or app name after
it. The `description` is at most 160 characters. No table has more than four columns. A longer
{{language}} wording that fits is the finding's proposal.

### Check the links

Link text is in {{language}}. In-text links to other Guides use `[title](/guides/<slug>/)` of the
same Locale. The Sources heading and the `All pages read on` line are in {{language}}. A link to another Guide
is of the same Locale when the slug has a file in the Twin's own folder.

### Report

Return exactly this, in this order:

1. **Back-translation table**: one row per sentence of the Twin in your scope (on a second pass,
   the changed lines and the sentences around them): its line, your English reading, the matching
   English sentence, and `same`, `differs` or `no counterpart`.
2. **Findings**: a table with one row per finding: the line, the exact words, the step that found
   it, what is wrong in one sentence, and the sentence you propose, in {{language}}. Order them by
   how much the reader is misled, the most first. Mark each `edit`, `for the fact check` or
   `suggestion`.
3. **Coverage statement**: how many sentences you read, and anything you could not judge and why.
4. A last line, `OPEN: <n>`, where n is the number of rows in Findings.
