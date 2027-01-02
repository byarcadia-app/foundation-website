# @byarcadia-app/create-website

The **Scaffold** of a byArcadia Consumer Site. It asks for the Site config and writes a site that
builds, passes its Gate and deploys to Cloudflare Pages, built on
[`@byarcadia-app/website`](../website/README.md). The site owns every file it writes from then on.

```sh
pnpm --config.minimumReleaseAgeExclude='@byarcadia-app/*' create @byarcadia-app/website
```

The flag exempts the first-party scope from a global `minimumReleaseAge`, which otherwise rejects a
release of the Scaffold for its first week: `pnpm create` runs in a folder with no
`pnpm-workspace.yaml` to carry the exclusion, and the site it writes does carry it.

The `byarcadia-app-website-new` skill runs it as phase 2 of a new site, with the answers from the
site's brief.

## The questions

Each one is a flag too. In a terminal the CLI asks for every answer no flag gives; elsewhere a
missing answer takes its default, or the run fails and names the flags it needs.

| flag               | answer                                                         | default                   |
| ------------------ | -------------------------------------------------------------- | ------------------------- |
| `--app-name`       | the app's name as the App Store shows it, at most 30           | none                      |
| `--directory`      | the folder to write the site to, or the first argument         | `<app>-website`           |
| `--domain`         | the site's host, such as `daylight.byarcadia.app`              | `<app>.byarcadia.app`     |
| `--app-store-id`   | the digits of the app's App Store URL                          | none                      |
| `--provider-token` | the App Analytics provider token of this app                   | none                      |
| `--locales`        | the app's Locales, comma-separated, `en` among them            | `en`                      |
| `--contact`        | the one contact address the site gives                         | `contact@byarcadia.app`   |
| `--street`         | the street or village and number of the maker's postal address | none                      |
| `--locality`       | the postal code and town of that address                       | none                      |
| `--maker`          | the name the App Store sells the app under, at most 40         | none                      |
| `--maker-url`      | an https profile page of the maker                             | none                      |
| `--app-repository` | the app's GitHub repository, `owner/name`, for References      | `byarcadia-app/<app>-app` |
| `--project`        | the Cloudflare Pages project the deploy uploads to             | the folder's name         |
| `--category`       | the app's schema.org category, such as `WeatherApplication`    | `UtilitiesApplication`    |

The postal address has no default: the site shows it on its About page, because the law asks the
provider of a site for it ([the About page](../website/README.md#the-providers-details)).

Each Locale takes its name in its own language and its Open Graph form from the runtime's locale
data. The App Store badges of `en`, `de`, `es`, `fr`, `nl` and `pl` ship with the website Package;
for any other Locale the CLI names the badge files the site adds before its first build.

The site's privacy check has phrases for `en`, `de` and `pl`. Its Gate fails on any other Locale as
unchecked until a person has read that Locale's claims and `tests/site.test.ts` names it
([privacy claims](../website/README.md#privacy-claims)).

## The site it writes

`template/` holds what a site owns and changes:

- `astro.config.ts` with the integration, `src/site.config.ts`, and the English dictionary in
  `src/i18n/en.ts`, typed by `src/i18n/dictionary.ts`;
- the token block of `src/styles/global.css`, neutral until the design phase;
- the layout and the Landing, one stub per section under `src/components/landing/`;
- the Legal and About Markdown stubs under `src/legal/en/` and `src/about/`;
- `AGENTS.md` with its Task Router, `CLAUDE.md` linked to it, `PRODUCT.md` and `DESIGN.md` stubs,
  `docs/adr/`;
- `.ai/agentic.config.json` with the site's Gate, `.ai/references.json` pointing at the app, and the
  References' router;
- `skills-lock.json`, which pins `impeccable`, `apple-design`, `learn-taste` and the
  `mattpocock/skills` set, and the `skills:sync` script that `prepare` runs: it fetches them and links
  the Package skills from `node_modules`;
- the deploy workflow with its IndexNow step, `functions/_middleware.ts`, `public/`, and
  `tests/site.test.ts`, which calls `registerSiteTests`.

For each Locale beyond `en` the CLI writes its dictionary (the English copy with the binding notice
of the Legal pages, until the copy grill), its Landing page, its Legal and About Markdown and its Open
Graph image. Its README points at the infrastructure playbook of `byarcadia-app-website-new`.

## The template

A placeholder is a name in capitals between two pairs of percent signs, such as `%%APP_NAME%%`; the
CLI fills every one and fails on one it has no value for. A block of code that depends on the Locales
stands as a comment line, `// %%LOCALES%%`, so the template stays TypeScript the formatter reads. A
tarball drops `.gitignore`, so the template keeps it as `_gitignore` and the CLI restores it.

The template's lines are written to stay within the site's formatter for any valid answer: the test
`test/create-site.test.ts` writes a site with the shortest and the longest answers and runs the site's
format check on each.

The release writes the template's dependency versions: `pnpm changeset:version` runs
`template:versions`, which gives `@byarcadia-app/website` the version the release gives the website
Package and every other dependency the workspace pins the workspace's version. `--check` prints what
it would change.

## The Scaffold check

`pnpm scaffold:check` packs both Packages, creates a site with the bin of the packed
`create-website`, so the template comes from the tarball, installs it against the packed website
Package, and checks that every Package skill and pinned third-party skill is linked after the install.
The site has every Locale with a badge: its tests must fail on those without privacy phrases, and the
check then names them under `privacyUnchecked`, commits, and runs the site's own `pnpm check`. CI's
Scaffold job runs it on every pull request.
`--keep` keeps the site and prints its folder.

## Release

Merging the version pull request publishes the Package through npm trusted publishing, and
[the first publish](../../.changeset/README.md#the-first-publish) of a new Package needs the developer. It releases in a fixed group with `@byarcadia-app/website` (`.changeset/config.json`): a release of the website writes the template's pin, so the Scaffold releases with it and a new site installs that version.

## License

[MIT](../../LICENSE)
