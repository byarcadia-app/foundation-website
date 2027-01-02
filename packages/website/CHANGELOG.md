# @byarcadia-app/website

## 0.8.0

### Minor Changes

- cdeceba: **Breaking:** `registerSiteTests` fails on a Locale whose privacy claims it cannot check, which is any
  language other than English, German and Polish. Have a person read every sentence of that Locale, then
  name it: `privacyUnchecked: ["fr"]` in the call in `tests/site.test.ts`.

  The App Store CTA ships Apple's badges in French, Spanish and Dutch, black and white. Spanish, `es`, is
  Apple's Latin American badge, "Descárgalo en el App Store". Each badge takes the width of its own
  artwork, so the French one, which is wider, is not squeezed.

## 0.7.2

### Patch Changes

- 517599e: The release-day steps of `byarcadia-app-website-sync` tell the session to compare a Guide's check dates with its `dateModified` itself, since no test does. A Guide changed on release day follows the merge day of `byarcadia-app-website-guides`: its sources are read again and its check dates move to that day. Nothing breaks.

## 0.7.1

### Patch Changes

- ff7405b: The Guides review of `byarcadia-app-website-guides` has an end. Each reviewer reads a Guide at most twice, and a second pass reports only what is false, misleading or a language error. What it leaves open is corrected, dropped or listed in the pull request for the developer. A read date before the publication date is right, and the merge day reads every source again and moves it. Nothing breaks.

## 0.7.0

### Minor Changes

- 4cab5c8: **Breaking:** the Site config needs `postalAddress`, and `registerSiteTests` fails when the About page of a Locale does not show it. A build without the field stops with its name.

  The law asks the provider of a site for a name and an address, also when the site sells nothing itself and only leads to its maker's app. The README's "The provider's details" names the rule.

  - **A site that already runs** adds `postalAddress: { street, locality }` to its Site config and writes the maker's name, both values and the country into the Contact section of `src/about/<locale>.md`, in every Locale.
  - **A registered business** sets the optional `taxId`, the 10 digits of its NIP, and shows it in the same place.
  - **The Scaffold** asks for the address with `--street` and `--locality`. Neither has a default, so a run with no terminal fails without them.

## 0.6.0

### Minor Changes

- 82b9fcc: **Breaking:** `registerSiteTests` fails on a sentence that promises what the phone, a report or a vendor does with a person's data, such as "your notes never leave your phone". **Expect the tests of a site that already runs to turn red when it takes this version**, with no change of its own: a line such as "your notes stay on your iPhone", a heading included, fails. The check has no switch, so a site that is not ready to correct its texts stays on its version.

  - **What it reads.** Every page of the build, with its headings, title, description, image names and JSON-LD, then `llms.txt` and the agent skill. It knows wordings in English, German and Polish, the ones `@byarcadia-app/scripts` holds an app's texts to. A Locale in any other language shows as a skipped test, and a person reviews it.
  - **A new site** has the check from its first day.
  - **A site that already runs** installs this version and runs `pnpm test`. Each failure names the page, the sentence and an example of a wording that holds. Correct the sentence by `references/privacy-claims.md` of `byarcadia-app-website-sync`, in every Locale.
  - **A true sentence that only reads like a promise** gets an exception with its reason in `tests/site.test.ts`. A sentence that says only that the maker does not receive, see or store payment details, such as "we do not receive your payment details", passes and needs none. An exception looks like this:

    ```ts
    registerSiteTests({
      config: siteConfig,
      siteDir: () => inject("siteDir"),
      privacyExceptions: [
        {
          sentence: "Sample Notes says that your notes never leave your phone.",
          reason: "quotes another app's own claim and names that app",
        },
      ],
    });
    ```

    An exception without a reason fails, and so does one that covers nothing.

## 0.5.3

### Patch Changes

- 615ff15: `byarcadia-app-website-sync` reads a claim about what a report, a phone or a vendor never holds or does as false. A privacy promise that is false or changes is followed through every place it stands, the Landing and the Privacy Policy included. It is followed also when the app does what it did. Such a change is a Legal change. Nothing breaks.

## 0.5.2

### Patch Changes

- 4787b6a: The Package skills hold every sentence on privacy to what the app itself does.

  - **`byarcadia-app-website-sync` has `references/privacy-claims.md`**: the app is the subject of the claim, the code that sends is its proof, a claim true only from a version on names that version, and a change to one promise is a search through the site, the app and App Store Connect. The copy, new-site and Guides skills follow it too.
  - **The Legal sync** ends on the served pages: each Locale shows the merged text and the day it went live.
  - **A new site's Task Router** sends a sentence on privacy to that file. An existing site adds the row to its `AGENTS.md` itself.

## 0.5.1

### Patch Changes

- 530bb04: Updates the dependencies. `@byarcadia-app/website` installs `@astrojs/sitemap` 3.7.8. A new site pins
  Astro 7.5.2 with `@astrojs/compiler-rs` 0.6.0, `@types/node` 24.19.5, `dw-sdlc` 0.36.1, oxlint 1.98.0
  with `oxlint-tsgolint` 7.1.2000, `@byarcadia-app/oxlint-config` 0.9.0 and `@byarcadia-app/anti-slop`
  0.10.0, oxfmt 0.83.0, wrangler 4.176.0 and `skills` 1.11.0. `skills` 1.11.0 takes no `-y` on
  `skills install`, so `skills:sync` passes none there. The deploy workflow runs `actions/setup-node`
  7.2.0.

## 0.5.0

### Minor Changes

- 172ce67: `byarcadia-app-website-copy`, a new Package skill, reviews the words of a site's Landing, About page, FAQ, search titles and descriptions for the visitor who is still deciding.

  - **The review.** A fresh agent reads the English as one piece, before the page is built or on a finished site, and the developer gets one table of at most fifteen rows, the most costly first. The other Locales follow once the English is settled.
  - **The message and the voice come from the app**, from its `docs/product/message.md`. Without that file, or with open fields, the review works from the app's brief, spec, prices and listing, and asks the developer for what those do not answer.
  - **The copy grill** of `byarcadia-app-website-new` asks what the app is and what the first objection is, and hands its draft to the review. So does the About phase.
  - **`byarcadia-app-website-sync`** runs before a new version of the app goes to App Review, on the developer's word.

  Run `pnpm dlx skills@1.10.0 sync -a claude-code -y` after the bump to link the new skill.

- 315fa8e: `byarcadia-app-website-sync` says which corrections go live now and which wait for release day.

  - **One question sorts each correction:** is it true of the version people have today? What is true today goes live at once. What is true only of the new version waits in a pull request of its own, and the first item of the release day list merges it. A Legal page that has to cover both versions during App Review says both, by version.
  - **A new site routes words to `byarcadia-app-website-copy`** and the look to `byarcadia-app-website-design`, in the Task Router of its `AGENTS.md`. An existing site adds the copy row itself and takes copy work out of its design row.

## 0.4.1

### Patch Changes

- 08bc74c: The Guides review prompts fit a correction to a live Guide: the fact check takes the first publication day apart from the merge day, and a second pass of the text edit raises only what hurts the reader, so it ends.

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

- e8ec63e: The Pages Function no longer points a `noindex` page, such as a 404 page or the Guides index of a Locale with no Guide, at a Markdown twin through the `Link` header. The build writes the list of `noindex` paths to `noindex-paths.json`, which the Function reads, and every indexable page keeps its header.

## 0.3.0

### Minor Changes

- 3442021: **Breaking:** `components/legal-page.astro` and `components/about-page.astro` are the Package's own
  articles, which take props and the Markdown in their default slot; the routes that inject the pages
  are `legal-route.astro` and `about-route.astro`. The About page's head carries an AboutPage graph,
  so a site that wrote its own AboutPage graph drops it.

  A site renders the article of its Legal pages and its About page with its own components:
  `website({ legalPage, aboutPage })` names them, and the Package keeps the routes, the layout, the
  head, the one-date check of a Legal page and the binding notice's text. `legalPage` gets
  `LegalPageProps` (`kind`, `locale`, `title`, `updated`, `updatedLabel` and, on a translation,
  `notice` as a `BindingNotice`: `before`, `link`, `href`, `after`) and the Markdown in its default slot;
  `aboutPage` gets `AboutPageProps` (`locale`, `title`) and the Markdown in its default slot. Those
  types and `LegalKind` are exported from `@byarcadia-app/website`. Without either option the pages
  render as before.

  The About page's head carries an AboutPage graph: about the app, its main entity the author, beside
  the app and its maker. `registerSiteTests` checks it in every Locale, and checks a translation's
  binding notice by its words and link wherever the site's component places it.

## 0.2.0

### Minor Changes

- 11db56e: A site renders its Guide page's article and its Guides index's content with its own components:
  `website({ guidePage, guidesIndex })` names them, and the Package keeps the routes, the layout, the
  head, the feeds, the Markdown twins and the built-site checks. `guidePage` gets `GuidePageProps`
  (`guide`, `related`, `locale`) and the Guide's text in its default slot; `guidesIndex` gets
  `GuidesIndexProps` (`guides`, `locale`, `feedUrl`). Both types, `formatGuideDate` and `toIsoDate` are
  exported from `@byarcadia-app/website`. Without either option the pages render as before.

  The `guide` option and `components/guide-body.astro` are gone. A site that set
  `guide: "./src/components/guide-body.astro"` sets `guidePage` to a component that renders the whole
  article, its text from the default slot inside the site's wrapper.

## 0.1.1

### Patch Changes

- d6a83f0: `registerSiteTests` checks Campaign links only: an App Store link with `ct` must be the app's own store URL with the right `pt` and `mt` and a `ct` named by its page, once per page. An App Store link without `ct`, such as a Guide's citation of another app or of the app's own listing, is left alone, so a site whose Guides cite App Store pages passes.

## 0.1.0

### Minor Changes

- 3a30e9a: Add the Package skill `byarcadia-app-website-guides`: it plans Guides from search evidence, writes one from primary sources, has it fact-checked, edited and reviewed natively per Locale with prompts a subagent runs alone, and stops for the developer's read and merge on the publication date.
- 0a4228e: Add the Package skills `byarcadia-app-website-seo` and `byarcadia-app-website-sync`. The first fits titles and descriptions to a result, sets up and verifies Search Console, Bing and IndexNow, and turns the data the developer pastes into tickets. The second finds every claim a change in the app makes untrue, corrects it in English and then natively in each Locale, runs the Legal sync with its claims table and carries the App Store release day.
- 9795eb8: **Breaking:** the Site config needs five more fields: `maker` (the author and the publisher with its
  logo), `applicationCategory`, `llms` (what the app is, when it fits, when it does not), `agentSkill`
  (name, description, two to five queries) and `indexNowKey`. A site's layout passes its `head` slot on
  to `layout.astro` and holds the page's content in `<main>`.

  The AI-SEO layer. The integration injects `llms.txt` and the IndexNow key at `/<key>.txt`, and at the
  end of the build writes a Markdown twin beside every page and 404, `llms-full.txt`, the site's agent
  skill under `/.well-known/agent-skills/` with its index and digest, and the ARD manifest; `_headers`
  keeps `llms-full.txt` and the 404 twins out of the index. Every indexable page links its twin as
  `rel=alternate`. `@byarcadia-app/website/middleware` is the Pages Function a site re-exports from
  `functions/_middleware.ts`: it serves the twin to a client that asks for `text/markdown`, and
  `_routes.json` keeps every static file out of it. `landing-structured-data.astro` writes the
  Landing's JSON-LD (WebSite, MobileApplication, Person, Organization with its logo and `sameAs`,
  FAQPage). The bin `byarcadia-website-indexnow` sends the built sitemap's URLs to IndexNow on deploy.
  `registerSiteTests` checks all of it against the build.

- f7e7cd4: The first slice of the integration. A Consumer Site adds `website({ config, layout })` to
  `astro.config.ts` with its Site config, which the integration parses with zod and refuses with the
  path of each missing or malformed field. The integration owns `i18n`, `site` and `trailingSlash` and
  refuses a site that sets them. It writes the sitemap with hreflang and `x-default`, injects
  `robots.txt` with content signals and the 404 of every Locale in the site's layout, and writes
  `_headers`, `_redirects` with the `/get` Campaign link, and `_routes.json`. The components
  `layout.astro`, `metadata.astro` and `language-switcher.astro` give every page its head: title
  template, canonical, hreflang, Open Graph per Locale, the Twitter card, theme colours, the Smart App
  Banner and the Search Console tag. `registerSiteTests` in the `testing` entry checks all of it against
  a site's build, titles at most 60 characters and descriptions at most 160. The Package skill
  `byarcadia-app-website` describes the Site config, the areas and the quality bar.
- 913a204: The Package skill `byarcadia-app-website-design` carries an agent from a Consumer Site's app to the
  site's `PRODUCT.md` and `DESIGN.md`. It takes the app's tokens into the site's palette with every
  difference named, keeps the Taste baseline, and runs the critique loop until its score rises over the
  last run on the same heuristics, across phone, tablet and desktop widths, both themes and every Locale.
- ca5b863: **Breaking:** every Locale's `dictionary` in the Site config needs the `guides` strings (`title`, `lead`, `published`, `updated`, `related`, `all`, `feed`, `empty`, `cta`), and `src/content.config.ts` declares `guides: defineCollection({ loader: guidesLoader(), schema: guideSchema })`.

  Add Guides: a site adds one Markdown file per Locale at `src/content/guides/<locale>/<slug>.md` and gets the Guide page with `og:type` `article`, an Article JSON-LD by the app's maker and the App Store CTA at its close, the Guides index and the RSS feed of every Locale, related Guides, hreflang between real Twins only, the sitemap `lastmod`, and the default Locale's Guides in `llms.txt`. A Locale with no Guide gets a `noindex` index outside the sitemap. A missing or unknown front matter field, an unknown or self `related` slug, or a link to a Guide that does not exist fails the build. `website({ guide })` takes the site's component around a Guide's text; `guides-list.astro` and `guides-link.astro` give a Landing its list and a header its link. `registerSiteTests` checks every Guide the build wrote.

- 2de1fc2: Legal pages, the About page and the App Store. A Consumer Site writes `src/legal/<locale>/privacy.md`, `src/legal/<locale>/terms.md` and `src/about/<locale>.md`, and the integration injects their pages in every Locale: a typed last-updated date that every Locale shares, the notice that the English version is binding on a translation, and the footer links through `footer-links.astro`. `app-store-cta.astro` renders Apple's official badge in the page's Locale, `get-app-link.astro` the text link, and every App Store link is a Campaign link `site-<page type>-<placement>-<locale>` with the provider token of the Site config. The Site config's dictionary gains `appStore`, `footer` and `legal`. `registerSiteTests` checks the pages, their dates and notice, the EULA link of the Terms, the footer links, every Campaign link and the one contact address.
- 5d2adc9: Add the Package skill `byarcadia-app-website-new`: it carries a new site from its brief to its first Guides, phase by phase, hands each phase to the skill that owns it, and holds the infrastructure playbook (Cloudflare Pages, the GitHub secrets, the DNS record in `byarcadia-infra`, email obfuscation, IndexNow, Search Console and Bing) and the day-one checklist. The skills `byarcadia-app-website-seo` and `byarcadia-app-website-sync` name the Site config fields by their keys.
