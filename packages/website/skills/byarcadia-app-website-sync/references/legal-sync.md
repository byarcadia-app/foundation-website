# The Legal sync

App Review checks the Privacy Policy under guideline 5.1.1, so it must say what the app does and no
more. The Source Site's policy and terms went out with a claims table: every claim and the app file
that backs it (`byarcadia-app/daylight-arc-website#11`). A Legal sync rebuilds that table against the
app as it is, and edits the pages until each row holds.

The English version is binding. Every non-English page opens with an italic notice that says so,
and the Terms and Privacy Policy exist in every Locale of the site.

## When to run it

Run it when a change touches one of:

- data the app collects, sends or keeps, and the services that receive it (analytics, crash
  reports, any SDK in `package.json`);
- a permission (`app.config.ts`, `infoPlist`) and how the app asks for it;
- a setting that turns data on or off;
- a privacy promise, on the site or in the app's own words;
- the purchase model, a subscription, an in-app purchase or an ad;
- the contact address, the maker or the app's name.

A change in one of those is a Legal change, whatever the change's size. When none applies, write
"no Legal change" and the search that showed it into the pull request.

## Steps

1. **Read the policy and the terms in English.** Split each into statements of what the app does
   or does not do: one row per statement. A sentence with two statements is two rows.
2. **Back each row with the app.** For each statement, find the file of the app's repository, at the sha
   the pull request names, that makes it true: a spec file
   (`docs/product/spec/`), a docs file (`docs/agents/`), the config (`app.config.ts`), the code
   (`src/modules/…`) or the Locale's copy (`translation.json`). Name the section or the line, not
   only the file. A row on what leaves the phone is backed only by the code that sends it, the SDK's
   included ([privacy claims](privacy-claims.md#check-it-in-the-code-that-sends)). Done when every
   row names its file.
3. **Mark each row.** `holds`, `changed` (the app now does otherwise), `unbacked` (no file shows
   it), `false` ([nobody can hold it](privacy-claims.md#say-what-the-app-itself-does)) or `new` (the
   app does something the page does not say yet).
4. **Write the changes in English,** each privacy claim by [`privacy-claims.md`](privacy-claims.md).
   A `changed`, `unbacked` or `false` row is edited or removed. A `new` row is added where the page
   groups such things. Never write a claim from the app's issue tracker or from memory. A statement
   that is still true of the released version stays, given by version
   ([what waits](../SKILL.md#what-waits-for-release-day)), and so does a privacy exception
   [while phones run its version](privacy-claims.md#name-the-version). Done when each row is `holds`
   again.
5. **Write the other Locales natively,** with the binding notice kept, and the same rows and
   numbers as English.
6. **Set the date.** The `updated` front matter is the day the developer merges, the same in every
   Locale. When the merge day is known, one last commit sets it in every Locale's pages, as a
   Guide's dates are set on its publication day; the site's tests hold the dates equal. The page shows it as "Last updated" in each Locale's format.
7. **Stop** for the developer. The developer reads the Legal change before it merges, and reads the
   claims table. Some statements rest on what only a console shows, such as how long an analytics
   or crash-report service keeps data (read from its dashboard, #12), the answers in App Store
   Connect's App Privacy section, and any legal advice. The skill asks for each by name and writes
   "not read" into the table until the developer pastes it.
8. **Read the served pages** once the pull request is merged and deployed: each Legal page it changed,
   in every Locale, with `curl -s`. Done when each shows the merged text and, as its date, the day it
   went live. A wrong date is corrected in every Locale.

## The claims table

The table goes into the pull request body:

```markdown
App at <sha>

| Claim in the policy                          | Backed by                                                | Locales  | State |
| -------------------------------------------- | -------------------------------------------------------- | -------- | ----- |
| Usage counts go to PostHog, hosted in the EU | `src/modules/analytics/analytics.ts` (`POSTHOG_EU_HOST`) | en de pl | holds |
```

Paths are under `references/<app>/`; an SDK's file is named with its package and version. A claim
whose file does not show it stays out of the table and out of the page. The Source Site's rule: if the pinned files do not show a detail ("one
opt-out event"), the policy does not say it.

## What the pages carry

- The Privacy Policy: what the app stores and where, each permission and how the app asks, what leaves
  the phone and to which service, what the app does not do, third-party services with their
  policies, the person's questions, changes to the policy. The Source Site added the GDPR Art. 13
  items (controller, legal basis, retention, rights, supervisory authority) in its #12.
- The Terms: the purchase through Apple and Apple's standard EULA, the app's main output as estimates where it is one (the Source Site's sun times), licence, privacy, termination, liability, disclaimer, governing law, changes and the contact.
- Both: the maker's name as the App Store sells the app, the one contact address that the app's
  settings also give (in the Source Site's app, `SUPPORT_EMAIL`), and the footer links on every page.

## Done

Every row `holds` or is waiting on a developer read marked "not read", both pages exist in every
Locale, the date is the same in each, `pnpm check` is green, and the claims table is in the pull
request. After the deploy, step 8 holds.
