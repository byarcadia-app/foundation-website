---
name: byarcadia-app-website-sync
description: "@byarcadia-app/website app-to-site claims: when the app changes, find every claim on the site it makes untrue and correct each in English first, then natively in every Locale; run the Legal sync with its claims table; carry the App Store release day as a list. Use when the developer says a new version of the app is about to go to App Review, the app's References moved, an app change touches a feature, setting, permission, price or screen, Privacy Policy or Terms need to match the app, or the app goes live on the App Store."
---

# Sync: from an app change to site claims

A **Consumer Site** describes an app that keeps changing. The Source Site's Landing and FAQ said one
reminder a day while the app had shipped a morning and an evening switch
(`byarcadia-app/daylight-arc-website#78`, from `byarcadia-app/daylight-arc-app#330`). This skill
finds each such claim before a visitor or App Review does. It ships in the `@byarcadia-app/website`
tarball. A `#n` is an issue or pull request of the Source Site: `gh issue view <n> -R
byarcadia-app/daylight-arc-website` reads it.

Run it before every new version of the app goes to App Review, whatever else has called for it since.
Nothing starts it by itself: the developer says when. App Review reads the site's Legal pages, so they
match the new version by then. Any other claim that only the new version makes true merges on the day
that version goes live.

The developer decides four things: the English wording, the Legal text, the price and anything
only App Store Connect shows. The skill stops at each and goes on only on the developer's word.

## Before any step

Read, and name in one line each:

- the site's Locales (`locales` in the Site config) and its app, a Reference of the site
  (`references/<app>/`, routed by `references/AGENTS.md`);
- the site's `AGENTS.md`: its rules win over this skill;
- the **sync base**: the app commit the site last matched, found in this order: the app commit named
  in the latest merged sync or Legal pull request body (a line `App at <sha>`, the sha bare), then the app commit at the
  date of the site's last change to a claim (`git -C references/<app> log --before=<date> -1`), then
  the commit the developer names. Name the sha, and the sha the Reference is at now.

A Reference that is not cloned is a stop: ask the developer to sync it. A claim is checked against
the app's files, never against memory.

## Steps

1. **List what changed in the app.** Run `git -C references/<app> log --stat <base>..HEAD` and read
   what a user, a store page or a privacy policy can see: the Surface specs
   (`docs/product/spec/`), the Locales' copy (`src/localization/<locale>/translation.json`), the
   permissions and SDKs (`app.config.ts`, `package.json`), the glossary, the store listing
   (`store/listing/`) and the price (`store/pricing/`). Done when each change is one line in a
   table: the app fact before, the app fact now, the file that holds it.
2. **Find every claim it touches.** Go through every place in
   [`references/places.md`](references/places.md), for each changed fact and for each Locale. Done
   when each place has a verdict: touched with the line it holds, or not touched with the search
   that showed it.
3. **Write English first.** Correct each touched claim in English. Done when the English text
   states only what the app does at its current commit. **Stop**: the developer approves the English
   wording before any other Locale is written.
4. **Write the other Locales natively.** Take each Locale's wording for the app's own screens and
   settings from the app's `translation.json` for that Locale, and write the claim from its
   meaning, never sentence by sentence from English. A Guide's Twin goes through the native review
   of `byarcadia-app-website-guides`. Done when each Locale's claim says what the English one says,
   with the same numbers.
5. **Sync the Legal pages** with [`references/legal-sync.md`](references/legal-sync.md) whenever a
   change touches data, a permission, a service or the purchase. **Stop**: the developer reads the
   Legal change before it merges.
6. **Prove it.** Build the site and search its output for the old wording in every Locale: no match
   remains. Run `pnpm check`. Open the pull request with the repository's pull request skill. The
   body lists each changed app fact with the app file behind it, and ends with the line
   `App at <sha>`, the new sync base.

On the day the app goes live on the App Store, run [`references/release-day.md`](references/release-day.md)
as well.

## Rules that hold in every step

- A claim is true of the app at the sha the pull request names. A claim with no file that backs it
  is removed or turned into a question for the developer.
- A search for the old wording covers every Locale and every derived file: a Locale's dictionary
  can say the same thing in other words (#78).
- A number, a date or a name that changes is a changed line in each place that holds it.
- The site never says more than the app does. A feature the app has not shipped stays out of the
  site, even when the app's issue tracker lists it.
- A rule a session learns for this site goes to the site's `AGENTS.md`. A rule that holds for every
  site goes to this skill, by a pull request to `byarcadia-app/foundation-website`.
