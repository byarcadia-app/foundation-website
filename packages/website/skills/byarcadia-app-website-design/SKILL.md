---
name: byarcadia-app-website-design
description: "The look of a byArcadia Consumer Site: its PRODUCT.md and DESIGN.md from its app, the Taste baseline every site keeps, and the critique loop whose score must rise. Use when a site writes or changes PRODUCT.md or DESIGN.md; takes its palette, type or motion from its app's tokens and design boards; critiques or re-critiques a page; checks a page against the Taste baseline; or turns a session's design corrections into rules."
---

# byarcadia-app-website-design

This skill ships inside `@byarcadia-app/website`, so it describes the version installed in
`node_modules/@byarcadia-app/website`. It carries the order and the rules the Source Site, the Daylight
Arc website, learned: there, the first Landing was thrown away within twelve hours because no
`PRODUCT.md` or `DESIGN.md` stood before it, and four critique rounds followed.

It builds on three skills the site pins and never restates them: `impeccable` (`init`, `document`,
`critique`, `detect`), `apple-design` (press, drag, motion) and `learn-taste` (corrections into rules).
Read each one where a step names it. `impeccable` comes from `pbakaus/impeccable`, the other two from
`emilkowalski/skills`, each pinned in the site's `skills-lock.json`. When one is missing, stop before
the step that names it and ask the developer to add it through the skills CLI.

A `#n` in this skill and its references is an issue or pull request of the Source Site:
`gh pr view <n> -R byarcadia-app/daylight-arc-website` (or `gh issue view`) reads it.

## Where it stands in a new site

The order is the one `byarcadia-app-website-new` runs: brief → Scaffold → first deploy →
**`PRODUCT.md` → `DESIGN.md`** → copy grill → Landing → **critique** → Legal → About → first Guides. This skill
owns the steps in bold. A page is built only once both files stand.

## Steps

1. **Read the app.** The site's References hold its app (`references/<app>/`, routed by
   `references/AGENTS.md`). Read its glossary, its App Store listing and translations, its design rules
   (in a byArcadia app, `docs/design/rules.md`), its design boards (`docs/design/boards/`, the identity
   and styleguide boards first) and its tokens (`src/global.css`, both theme variants). Done when you can
   name the file that holds each of them, or the developer has said one does not exist.
2. **Write `PRODUCT.md`** with `$impeccable init`, from a grill with the developer. On top of
   impeccable's schema, a byArcadia site's `PRODUCT.md` carries:
   - **Platform:** `web`. **Purpose:** the site sends people from search to the App Store and hosts the
     Legal pages the listing links to.
   - **Users** in order: who comes first and who second, each with the moment they arrive for.
   - **Capabilities and Constraints:** the app's facts are binding, with the Reference path that holds
     them; the site writes its own copy, never the listing word for word; the site asks the visitor for
     nothing the app does not; each fact still undecided (the price, often) is named as undecided.
   - **Brand Commitments:** the maker by name, byArcadia second, the site's one contact address.
   - **Evidence on Hand:** what proof exists (screenshots, and whether they are the official ones) and
     that ratings, testimonials, press and a price are shown only once real, never invented.

   Done when the developer has answered every open line; an answer you guessed stays a question.

3. **Take the tokens.** Follow [`references/tokens.md`](references/tokens.md): from the app's tokens to
   the site's palette, type and motion, with every difference named. Done when its check passes.
4. **Write `DESIGN.md`** with `$impeccable document`. It describes the site as built, says it follows the
   app's design rules, keeps every rule of the
   [Taste baseline](references/taste-baseline.md) with the site's own value for it (its token, its
   numbers face, its press), and holds a "Where the site differs from the app" section under each part
   that differs. A rule the site keeps from the app instead of the baseline is a difference too, with
   its reason. An interactive piece of the site's own (the Source Site's Live Arc) takes its press, drag
   and motion from `apple-design`, within the app's motion rules. Done when every baseline rule has its
   value or its named exception, and the site's `AGENTS.md` routes design and copy work to both files.
5. **Critique** each page the site builds with the [critique loop](references/critique-loop.md), until
   its score rises. Done when the loop's gate passes or the developer accepts the score in writing.
6. **Keep the taste.** When the developer corrected the look in a session, offer them `/learn-taste` (it
   is user-invoked). Split its rules as
   [the Taste baseline says](references/taste-baseline.md#where-a-learn-taste-rule-goes): a rule for
   every site goes to the Taste baseline, a rule for this site to its `DESIGN.md`.

## References

- [`references/tokens.md`](references/tokens.md): open it when the site takes or changes its palette,
  type or motion from the app, or when a token of the app or the site changes.
- [`references/taste-baseline.md`](references/taste-baseline.md): open it when you write `DESIGN.md`,
  build or review any page, or place a rule `learn-taste` found.
- [`references/critique-loop.md`](references/critique-loop.md): open it when a page is built or changed
  and needs its critique, or a critique ticket's score must be beaten.
