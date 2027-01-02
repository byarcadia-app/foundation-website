# @byarcadia-app/create-website

## 0.8.0

### Minor Changes

- cdeceba: **Breaking:** `registerSiteTests` fails on a Locale whose privacy claims it cannot check, which is any
  language other than English, German and Polish. Have a person read every sentence of that Locale, then
  name it: `privacyUnchecked: ["fr"]` in the call in `tests/site.test.ts`.

  The App Store CTA ships Apple's badges in French, Spanish and Dutch, black and white. Spanish, `es`, is
  Apple's Latin American badge, "Descárgalo en el App Store". Each badge takes the width of its own
  artwork, so the French one, which is wider, is not squeezed.

## 0.7.2

No changes in this release.

## 0.7.1

No changes in this release.

## 0.7.0

### Minor Changes

- 4cab5c8: **Breaking:** the Site config needs `postalAddress`, and `registerSiteTests` fails when the About page of a Locale does not show it. A build without the field stops with its name.

  The law asks the provider of a site for a name and an address, also when the site sells nothing itself and only leads to its maker's app. The README's "The provider's details" names the rule.

  - **A site that already runs** adds `postalAddress: { street, locality }` to its Site config and writes the maker's name, both values and the country into the Contact section of `src/about/<locale>.md`, in every Locale.
  - **A registered business** sets the optional `taxId`, the 10 digits of its NIP, and shows it in the same place.
  - **The Scaffold** asks for the address with `--street` and `--locality`. Neither has a default, so a run with no terminal fails without them.

## 0.6.0

No changes in this release.

## 0.5.3

No changes in this release.

## 0.5.2

### Patch Changes

- 4787b6a: The Package skills hold every sentence on privacy to what the app itself does.

  - **`byarcadia-app-website-sync` has `references/privacy-claims.md`**: the app is the subject of the claim, the code that sends is its proof, a claim true only from a version on names that version, and a change to one promise is a search through the site, the app and App Store Connect. The copy, new-site and Guides skills follow it too.
  - **The Legal sync** ends on the served pages: each Locale shows the merged text and the day it went live.
  - **A new site's Task Router** sends a sentence on privacy to that file. An existing site adds the row to its `AGENTS.md` itself.

## 0.5.1

### Patch Changes

- debb58d: The deploy workflow of a new site runs Node 24.24.0, a security release. Its `pnpm-workspace.yaml`
  overrides `domutils` to 4.1.2 and `css-what` to 8.1.0, so `pnpm audit` passes: Astro's `svgo` asks for
  releases with advisories. An existing site takes both lines of `overrides` into its own file.
- 530bb04: Updates the dependencies. `@byarcadia-app/website` installs `@astrojs/sitemap` 3.7.8. A new site pins
  Astro 7.5.2 with `@astrojs/compiler-rs` 0.6.0, `@types/node` 24.19.5, `dw-sdlc` 0.36.1, oxlint 1.98.0
  with `oxlint-tsgolint` 7.1.2000, `@byarcadia-app/oxlint-config` 0.9.0 and `@byarcadia-app/anti-slop`
  0.10.0, oxfmt 0.83.0, wrangler 4.176.0 and `skills` 1.11.0. `skills` 1.11.0 takes no `-y` on
  `skills install`, so `skills:sync` passes none there. The deploy workflow runs `actions/setup-node`
  7.2.0.

## 0.5.0

### Patch Changes

- 315fa8e: `byarcadia-app-website-sync` says which corrections go live now and which wait for release day.

  - **One question sorts each correction:** is it true of the version people have today? What is true today goes live at once. What is true only of the new version waits in a pull request of its own, and the first item of the release day list merges it. A Legal page that has to cover both versions during App Review says both, by version.
  - **A new site routes words to `byarcadia-app-website-copy`** and the look to `byarcadia-app-website-design`, in the Task Router of its `AGENTS.md`. An existing site adds the copy row itself and takes copy work out of its design row.

## 0.4.1

No changes in this release.

## 0.4.0

### Minor Changes

- 886a01c: The Site config takes `bingVerification`, the content of Bing Webmaster Tools' `msvalidate.01` tag, which the head then writes on every page as it writes the Search Console tag. It also takes `appSameAs`, the app's own profiles such as its Instagram and TikTok accounts. The MobileApplication of the JSON-LD now lists its App Store page as its first `sameAs`, then those profiles: a site that writes neither field still gets the App Store page there.

## 0.3.3

### Patch Changes

- 5f60054: `pnpm create @byarcadia-app/website --help` gives the start command with `--config.minimumReleaseAgeExclude='@byarcadia-app/*'`, as the Scaffold's README does, and says what the flag is for. Both Packages publish through npm trusted publishing, with no npm token, so each version carries provenance.

## 0.3.2

### Patch Changes

- 7f8a41f: A site fresh from the Scaffold starts cleanly in a release week. The start command in the Scaffold's README and the `byarcadia-app-website-new` skill carries `--config.minimumReleaseAgeExclude='@byarcadia-app/*'`, so a global `minimumReleaseAge` no longer rejects a new release of the Scaffold. And the first build of a site with no Guide no longer warns that the `guides` collection is missing or empty: `guidesLoader` loads nothing from a missing or empty `src/content/guides/` outside the dev server, and the Guide pages skip the empty collection.

## 0.3.1

### Patch Changes

- e5acbe4: The Scaffold is published to npm, so `pnpm create @byarcadia-app/website` fetches it. Its template pins
  `@byarcadia-app/website` to the version it is released with.

## 0.3.0

### Patch Changes

- 3442021: A new site's `astro.config.ts` and `AGENTS.md` name `website({ legalPage, aboutPage })`, where the
  site's own Legal page and About page components go.

## 0.2.0

### Patch Changes

- 11db56e: A new site's `astro.config.ts` and `AGENTS.md` name `website({ guidePage, guidesIndex })`, where the
  site's own Guide page and Guides index components go.

## 0.1.1

No changes in this release.

## 0.1.0

### Minor Changes

- 8bd7afb: The Scaffold. `pnpm create @byarcadia-app/website` asks for the Site config (the app's name, the
  domain, the App Store ID, the provider token, the Locales, the contact, the maker, the app's
  repository and the Pages project), each one a flag as well, and writes a Consumer Site from the
  template in its own tarball. The site builds, passes its Gate and deploys: `astro.config.ts` with the
  integration, the Site config, the English dictionary and one per Locale, the token block of
  `global.css`, Landing section stubs, Legal and About Markdown stubs in every Locale, `AGENTS.md` with
  its Task Router, `PRODUCT.md` and `DESIGN.md` stubs, the Gate in `.ai/agentic.config.json`,
  `references.json` pointing at the app, the skills sync that links the Package skills and fetches the
  pinned third-party skills on install, the deploy workflow with IndexNow, and a test file that calls
  `registerSiteTests`. Its README points at the infrastructure playbook of `byarcadia-app-website-new`.
