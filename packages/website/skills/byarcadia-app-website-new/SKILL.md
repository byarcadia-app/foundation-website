---
name: byarcadia-app-website-new
description: "A new byArcadia Consumer Site from its brief to its first Guides, phase by phase: brief, Scaffold, the infrastructure playbook and first deploy, PRODUCT.md, DESIGN.md, copy grill, Landing, critique, Legal, About, first Guides; each phase handed to the skill that owns it. Use when an app needs its website, a site is fresh from the Scaffold, a site has no Guides yet and the next phase is unclear, or a site needs its Cloudflare Pages project, GitHub secrets, DNS record in byarcadia-infra, email obfuscation setting or first deploy."
---

# byarcadia-app-website-new

This skill ships inside `@byarcadia-app/website`. It carries a **Consumer Site** from nothing to its
first Guides in the order the Source Site, the Daylight Arc website, learned by paying for each step
it took late. A `#n` is an issue or pull request of the Source Site: `gh issue view <n> -R
byarcadia-app/daylight-arc-website` reads it.

The skill is the conductor. Each phase belongs to a skill, and this one only hands over, checks the
phase's completion criterion and moves on. It stops only at a decision that is the developer's; each
phase names its stops.

## Before any step

1. Read the site's `AGENTS.md` if the site exists: its rules win over this skill.
2. **Find the current phase.** Open the tracking issue `New site: <app>` in the site's repository and
   walk the phases below in order; no repository yet means phase 1 or 2. The current phase is the
   first whose completion criterion fails on the evidence: the repository, the live site, a pull
   request, or the developer's word in the tracking issue. Never start a phase while an earlier one
   fails.
3. Name the current phase and its owner in one line, then run it.

## The phases

| #   | phase                           | owner                                                                           |
| --- | ------------------------------- | ------------------------------------------------------------------------------- |
| 1   | Brief                           | this skill                                                                      |
| 2   | Scaffold                        | `@byarcadia-app/create-website`, then `byarcadia-app-website`                   |
| 3   | Infrastructure and first deploy | this skill, [`references/playbook.md`](references/playbook.md)                  |
| 4   | `PRODUCT.md`                    | `byarcadia-app-website-design`, steps 1 and 2                                   |
| 5   | `DESIGN.md`                     | `byarcadia-app-website-design`, steps 3 and 4                                   |
| 6   | Copy grill                      | `grilling`, with `byarcadia-app-website-seo`, then `byarcadia-app-website-copy` |
| 7   | Landing                         | `byarcadia-app-website`, `impeccable`                                           |
| 8   | Critique                        | `byarcadia-app-website-design`, step 5                                          |
| 9   | Legal                           | `byarcadia-app-website-sync`, the Legal sync                                    |
| 10  | About                           | `byarcadia-app-website`, `byarcadia-app-website-copy`                           |
| 11  | First Guides                    | `byarcadia-app-website-guides`                                                  |

A phase is one pull request or more in the site's repository, opened with its pull request skill and
ticked in the tracking issue with its evidence. [`references/day-one.md`](references/day-one.md) runs
across phases 1 to 10: each of its items names the phase that settles it.

### 1. Brief

Collect the facts every later phase reads, each with its source: an app file in its repository, or
the developer's word.

| fact                                  | Site config                            | source                                                                                                   |
| ------------------------------------- | -------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| the app's name                        | `appName`                              | the app's glossary or listing (`store/listing/`)                                                         |
| the app's repository                  | none: the site's References            | the developer                                                                                            |
| the domain                            | `url`                                  | the developer: `https://<name>.byarcadia.app`                                                            |
| the App Store ID                      | `appStoreId`                           | the developer, from App Store Connect                                                                    |
| the provider token                    | `providerToken`                        | the developer, from App Store Connect for this app ([day one](references/day-one.md#the-provider-token)) |
| the Locales                           | `locales`                              | the app's Locales (`src/localization/<locale>/`), never invented                                         |
| the contact address                   | `contact`                              | the developer; the address the app's settings give                                                       |
| the maker                             | none: the About and Legal pages        | the developer: the name the App Store sells the app under                                                |
| the postal address                    | `postalAddress`                        | the developer; the address of the maker's business, as its public register and the App Store show it     |
| the tax number                        | `taxId`                                | the developer: the NIP of a registered business, or none                                                 |
| the price                             | `dictionary.appStore.price` per Locale | the developer, or "undecided" ([day one](references/day-one.md#the-price))                               |
| the repository and Pages project name | none: the playbook                     | the developer, such as `<app>-website`                                                                   |

**Stop** for the facts only the developer holds. The brief becomes the tracking issue `New site: <app>`
once the repository exists (the playbook's step 1): the brief as its table, one checkbox per phase and
one per item of the [day-one checklist](references/day-one.md). Until then it lives in the session and
in `src/site.config.ts`.

**Done when** every row has a value and its source, or reads "undecided" with the developer's word.

### 2. Scaffold

`pnpm --config.minimumReleaseAgeExclude='@byarcadia-app/*' create @byarcadia-app/website` writes the
site; answer its questions from the brief. The flag exempts the first-party scope from a global
`minimumReleaseAge`, which rejects a release of the Scaffold for its first week; the site it writes
carries the exclusion itself. Then, with `byarcadia-app-website`:

- Check `src/site.config.ts` against the brief, row by row.
- Point the site's References at the app's repository and sync them: `references/<app>/` holds the
  app's glossary, tokens, Locales and listing.
- Link the skills: `pnpm dlx skills@1.11.0 sync -a claude-code -y` links the Package skills; the
  site's `skills-lock.json` pins `impeccable`, `apple-design`, `learn-taste` and the `mattpocock/skills`
  set with `grilling`. A missing one is a **stop**: ask the developer to add it.
- Keep every shared module the Package's. A piece the site needs and the Package lacks is an issue in
  `byarcadia-app/foundation-website`, never a module copied from another site: the Source Site's
  modules ported by hand from GratefulMe drifted from their origin.

`pnpm check` fails as `UNCHECKED` on a Locale the
[privacy check](../byarcadia-app-website-sync/references/privacy-claims.md#what-the-suite-checks) has no
phrases for. **Stop**: the developer has a person who reads that language read its pages, which hold the
Scaffold's English text, and only then `tests/site.test.ts` names the Locale under `privacyUnchecked`.

Commit on a branch; the first push to `main` waits for phase 3.

**Done when** `pnpm check` and `pnpm build` are green locally, the build has a Landing per Locale of
the brief, and `references/<app>/` is cloned.

### 3. Infrastructure and first deploy

Run [`references/playbook.md`](references/playbook.md) top to bottom. It holds each step, who does it
and how the agent checks it. The Cloudflare Pages project and both GitHub secrets come before the
first push to `main`: the Source Site's deploys failed 21 times in a row without them. Search Console
and Bing come the day the domain answers, not days after.

**Stop** at each developer row of the playbook.

**Done when** every row of the playbook is ticked with its check's output.

### 4. `PRODUCT.md`

Hand to `byarcadia-app-website-design`, steps 1 and 2. The brief's facts go in; the price stays
"undecided" until the developer names it. **Stop** for the developer's answers in the grill.

**Done when** that skill's step 2 criterion holds: every open line answered by the developer.

### 5. `DESIGN.md`

Hand to `byarcadia-app-website-design`, steps 3 and 4. Set `themeColors` in the Site config from the
palette it writes.

**Done when** that skill's step 3 check passes and its step 4 criterion holds: every Taste baseline
rule has the site's value or a named exception.

### 6. Copy grill

Grill the developer with `grilling` on the Landing's copy, with `PRODUCT.md`, `DESIGN.md`, the app's
message (`docs/product/message.md`, where the app has one) and its listing open. The Source Site's
first Landing was the App Store listing word for word and was thrown away within twelve hours (#18).
The grill settles, in English:

- the hero: what the app is, in words a stranger understands, who it is for and the moment it serves;
- the first objection: what makes most people hesitate before they buy, and the true answer;
- each section: the moment it opens with, the app fact under it, and the app file behind the fact;
- the FAQ's questions and answers, the first objection among them;
- every line on privacy, by the sync skill's
  [privacy claims](../byarcadia-app-website-sync/references/privacy-claims.md);
- the closing line that names the maker, in the words the About page will use;
- the Landing's `site.title.default` and `site.description`, to length with
  `byarcadia-app-website-seo`'s
  [titles and descriptions](../byarcadia-app-website-seo/references/titles-and-descriptions.md);
- `appStore.purchase`, the line under the badge, true of the app's pricing.

Hand the English draft to `byarcadia-app-website-copy`, which reviews it as one piece before the page
is built. **Stop**: the developer decides on its rows and approves the English copy in writing. Then
write every other Locale natively from its meaning, with the app's own words for its screens from its
`translation.json`, and have that skill review each.

**Done when** the developer has approved the English, every row of the review is answered, each Locale
has the same claims and numbers, and each claim names its app file.

### 7. Landing

Build the sections from the approved copy and `DESIGN.md`, with `impeccable` for the craft and
`byarcadia-app-website` for the shared parts: `app-store-cta.astro` in the hero and the close,
`get-app-link.astro` in the header. A page is built only once phases 4 to 6 are done.

**Done when** `pnpm check` is green and every Locale's Landing shows the approved copy.

### 8. Critique

Hand to `byarcadia-app-website-design`, step 5, with its critique loop on the Landing.

**Done when** that loop's gate passes, or the developer accepts the score in writing.

### 9. Legal

Write the Privacy Policy and the Terms in every Locale with the Legal sync of
`byarcadia-app-website-sync` ([`legal-sync.md`](../byarcadia-app-website-sync/references/legal-sync.md)),
from the app at the sha the pull request names. **Stop**: the developer reads the Legal pages and
their claims table before the merge. After the deploy, the developer gives
`https://<domain>/privacy/` as the Privacy Policy URL in App Store Connect: App Review needs it live.
A site whose `DESIGN.md` sets the Legal page apart renders its article with `website({ legalPage })`.

**Done when** the Legal sync's own Done holds, its read of the served pages included (the Scaffold's
placeholder answers `200` from phase 3, so a status proves nothing), and the developer confirms the URL in App
Store Connect.

### 10. About

Write the About page in every Locale with `byarcadia-app-website`: who makes the app, by the brief's
maker; what byArcadia is; where the app's facts come from; how Guides are written; the contact,
with the maker's name, `postalAddress`, the country in the Locale's language, and `taxId` if any. No
photo and no story the developer has not given. The Source Site added it only once its Landing
contradicted its structured data (#54). The Package writes the page's AboutPage graph; a site whose
`DESIGN.md` sets the page apart renders its article with `website({ aboutPage })`. The page goes
through `byarcadia-app-website-copy`: the English before the other Locales are written, then each of
them. **Stop**: the developer decides on its rows and approves the maker line.

**Done when** every row of the review is answered, and the About page is live in every Locale and
names the maker exactly as the Legal pages and the Landing's closing line do.

### 11. First Guides

Hand to `byarcadia-app-website-guides`: its plan, then each Guide through its writing, review and
publishing. Every Guide pull request of the Source Site carried a correction of a fact; that skill's
fact check, text edit and native review catch them before the developer reads. Its stops are its own:
the plan, the developer's read of each Guide, the merge on the publication date.

**Done when** the developer has approved the plan, the first Guide is live on its date, the plan's
review date has a ticket, and every item of the day-one checklist is ticked. Then close the tracking
issue: the site leaves this skill. From here,
`byarcadia-app-website-seo` reviews on its dates, and `byarcadia-app-website-sync` follows each app
change and carries the release day.

## Rules that hold in every phase

- Every app fact lives in the Site config or in the app's repository; the site states it, never
  invents it. A fact with no source is a question for the developer.
- English is written first and approved by the developer; every other Locale is written natively.
- A phase that changes the words of a Locale under `privacyUnchecked` is done only once a person has
  read them by the privacy claims rule: the suite judges none of them.
- A phase's evidence is something to read: a `curl` line, a check's output, a pull request, the
  developer's words. A developer's step is ticked on the agent's check, or on the developer's word
  where nothing can be read from outside.
- A rule a session learns for this site goes to the site's `AGENTS.md`. A rule that holds for every new
  site goes to this skill, by a pull request to `byarcadia-app/foundation-website`.
