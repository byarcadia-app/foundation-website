---
name: byarcadia-app-website-copy
description: "Review the words of a byArcadia Consumer Site for the visitor who is still deciding: its Landing, About page, FAQ, search titles and descriptions, by the app's message and voice. Use before a Landing or an About page is built, or when the developer asks whether a site's words sell its app, are true or sound like it. Not for a Guide: that is byarcadia-app-website-guides."
---

# The words of a site

A visitor decides in seconds, from a search result and one screen, whether the app is for them. This
review reads the words as that visitor does, as one piece, and ends in one table the developer decides
on. It ships in the `@byarcadia-app/website` tarball.

The English comes first, before the page is built or on a finished site. The other Locales follow once
the English is settled. Until the developer agrees to a row, every file of the site stays as it is.

## Before any step

- Read the site's `AGENTS.md`: its rules win over this skill.
- Find the app, a Reference of the site (`references/<app>/`, routed by `references/AGENTS.md`). One
  that is not cloned is a **stop**: ask the developer to sync it. Name the sha it is at.
- **Fetch the copy skill.** What holds for any text of an app is in the released `byarcadia-app-copy`,
  and this skill adds only what a site needs. Unpack it into a new temporary folder, `$COPY`:

  ```sh
  COPY=$(mktemp -d) && curl -fsSL https://registry.npmjs.org/@byarcadia-app/agent-skills/-/agent-skills-0.8.0.tgz |
    tar -xz -C "$COPY" --strip-components 3 package/skills/byarcadia-app-copy && ls -d "$COPY"/references/*
  ```

  Keep the path it prints: `$COPY` below stands for it, and a later shell does not know the variable.
  With no network, **stop** and say so.

## Steps

1. **Collect the page as one piece.** Write one file in a temporary folder, the one that holds the
   files of the next steps too, with every English text a visitor meets, in the order they meet it,
   each with its place (the file and the key):
   - the Landing: its search title and description, then the page from the headline to the closing
     line, with the FAQ, the line under the App Store badge and the words an image shows;
   - the About page: its search title and description, then its text.

   Before the page is built the source is the draft; on a finished site, the dictionary and the page's
   Markdown, in the order of the page's components. Interface labels that make no claim, such as a
   language switcher's, stay out; a part a script draws or the build fills gets a line that says what
   it shows. Done when the file holds every other text of both pages, or names the page that does not
   exist yet.

2. **Find the message.** Read `docs/product/message.md` of the app, or where the app's `AGENTS.md`
   routes to. The site keeps no copy of it.
   - A field with an answer is used as it stands, and the file's approval is named.
   - With no such file, or for each open field, answer the fields of step 1 of
     `$COPY/references/message.md` from the app's brief, spec, prices and listing, each with its file
     and line. The voice is one field more: who speaks, and how the app's texts sound now.
   - A field the sources do not answer, or answer in two ways, stays `_Open_` with its question. So does
     one you concluded rather than read, such as which objection comes first: put your reading in the
     question.

   Write the result beside the page file. Done when each field has an answer with a source, or is open
   with a question. The review goes on with fields open.

3. **Check the claims** by step 2 of `$COPY/references/review.md`, over the page file. The app's code,
   its config, its decision records and its prices file are the proof. The listing and the site are
   claims themselves, so they prove nothing. A fact about the maker is the developer's word, in the
   site's `PRODUCT.md`. A sentence on privacy, error reports or what leaves the phone is checked, and
   its replacement written, only by the sync skill's
   [privacy claims](../byarcadia-app-website-sync/references/privacy-claims.md). An image of a screen
   the app no longer has is a false claim, and all such images are one. For a false claim, find every other place that makes it, with [the places of the
   sync skill](../byarcadia-app-website-sync/references/places.md): the Legal pages and the other
   Locales are among them; with no build at hand, search the source and say so. Done when each claim
   reads true, false or not provable, with the `file:line` that shows it, and each false one has its
   places and a true replacement: a text, or for an image what the new one shows.

4. **Have it read by a fresh agent.** Fill [`references/reviewer.md`](references/reviewer.md) and send
   everything under its `## Prompt` as the whole prompt. Where you cannot start an agent, follow the
   prompt yourself, and say so in the answer. Done when the answer has a verdict on each point of the
   prompt's "Look for".

5. **Check the rows.** A row is a claim until you check it: the text stands in the page file word for
   word, the proposal would pass step 3 and keeps the site's own rules and tests, and the loss is one
   a visitor would really have. Mend a row that fails. Drop one that fails the test at the end of the
   prompt. Then add each false claim these pages make as one row. Where it stands in different words,
   the row holds each text and its proposal, (a), (b); its other places are named beside them. A
   reviewer's row on the same text joins it. Done when every row is kept, mended or dropped, and every
   false claim of these pages has its row.

6. **Answer** in the developer's language, with the texts themselves in English:
   - the message: approved, or each field with its source, and the open ones as questions;
   - one table of at most fifteen rows, false claims included, numbered, the most costly first. Over the
     limit the cheapest go, and a false claim last of all:

     | #   | place | text | proposal | what the visitor loses |
     | --- | ----- | ---- | -------- | ---------------------- |

   - each claim that is not provable, with what you looked for;
   - one line for each false claim you met elsewhere, on another page, in another Locale or in another
     file, that the English of these pages does not make.

   With no row, say so in place of the table: a good page has few or none. **Stop**: the developer
   picks the rows. Called by another skill, return the answer to it instead.

7. **Apply what the developer agreed to**, in every place the row names and nowhere else. A false
   claim that reaches a Legal page or a Guide is corrected by `byarcadia-app-website-sync`. An answer
   to an open field belongs in the app's `docs/product/message.md`: say so, since the site does not
   write there. Done when a search finds the old text of each agreed row nowhere in the English.

8. **Then the other Locales.** Write each text the English changed natively, unless the calling skill
   has written them. Start one fresh agent per Locale, each with `$COPY/references/reviewer.md` to
   read first, and give it the paths of its Locale's texts with their count, of the English ones, of
   the message, and of the app's `GLOSSARY.md` and its `translation.json` for that Locale, the claims
   with their verdicts, and the limits of [titles and
   descriptions](../byarcadia-app-website-seo/references/titles-and-descriptions.md). Answer with one
   table per Locale and **stop** for the developer again. Done when every Locale has its table, or the
   line that it has no defect, and `pnpm check` is green after the agreed rows.

A rule a session learns for this site goes to the site's `AGENTS.md`. A rule about a site's words goes
to this skill, by a pull request to `byarcadia-app/foundation-website`; one that holds for any text of
an app goes to `byarcadia-app-copy` in `byarcadia-app/foundation`.
