# byArcadia website foundation — agent instructions

The Packages, the Scaffold and the Package skills that every website of a byArcadia iOS app is built
on. `CLAUDE.md` is a symlink to this file. Every term in **bold** below is defined in `GLOSSARY.md`.

## What lives here

| unit                            | what it gives a **Consumer Site**                                                                                          |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `@byarcadia-app/website`        | the Astro integration that reads the **Site config** and owns i18n, the head and SEO, AI-SEO, Guides, Legal pages          |
| `@byarcadia-app/create-website` | the **Scaffold**: `pnpm --config.minimumReleaseAgeExclude='@byarcadia-app/*' create @byarcadia-app/website` copies it once |
| `byarcadia-app-website-*`       | the **Package skills**, shipped in the `website` tarball, that carry a site from its brief to its Guides                   |

Every Package is extracted from the **Source Site**. An extraction is a release here plus a pull
request in the Source Site that installs it and deletes its copy ([ADR 0001](docs/adr/0001-a-repository-of-its-own-not-foundation.md)).
Everything specific to one app (copy, keys, brand, its interactive pieces) stays a parameter or stays
in that site.

## Task Router

Match this table before researching or coding: read every row that matches.

| task                                                                                        | read                                                              |
| ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| what a Consumer Site, Source Site, Site config, Scaffold, Guide, Locale or Twin means       | `GLOSSARY.md`                                                     |
| why this repository exists apart from Foundation, or any rule or constraint it holds        | `docs/adr/*.md`                                                   |
| extracting a module, writing a Package skill, or building the Scaffold from the Source Site | `references/AGENTS.md`, then the `daylight-arc-website` Reference |
| a Gate, release, changeset or Package layout convention                                     | `references/AGENTS.md`, then the `foundation` Reference's docs    |
| run a command, read a Gate failure, what a Step or a Check judges                           | [Commands](#commands)                                             |
| write a changeset, open a version pull request, publish a Package for the first time        | `.changeset/README.md`                                            |
| build, run or test a site against a Package                                                 | `fixtures/consumer-site/README.md`                                |
| change the Scaffold: its questions, its template, or the check that creates a site from it  | `packages/create-website/README.md`                               |
| how an agent skill files issues, applies triage labels or reads the domain docs             | `docs/agents/*.md`                                                |

## Agent skills

### Issue tracker

GitHub Issues in `byarcadia-app/foundation-website`, through `gh`. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default labels: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` and `docs/adr/` at the root. See `docs/agents/domain.md`.

## Commands

Node 24.11 or later and pnpm 12 (pinned in `packageManager`). `pnpm install` once, then `pnpm check`.

`pnpm check` is the **Gate**: `dw-sdlc gate`, and CI runs it on every pull request. Its Steps run in
order and the first failure stops it: lint (`oxlint`, type-aware, with anti-slop's website subset),
format check (`oxfmt`), `references:setup --check`, `astro check`, the tests, the build. Its Checks then
judge the tree: `agents-map`, `markdown-refs`, `markdown-budget`, `pinned-actions`,
`temporal-language`, `decision-records`.

| command                                          | what it does                                                               |
| ------------------------------------------------ | -------------------------------------------------------------------------- |
| `pnpm lint` / `pnpm lint:fix`                    | type-aware lint; the fix writes what it can                                |
| `pnpm format` / `pnpm format:fix`                | format check; the fix writes the format                                    |
| `pnpm typecheck`                                 | rebuilds each Package, then `astro check` in every workspace               |
| `pnpm test`                                      | runs the Packages' tests, and the fixture's suite on one build of the site |
| `pnpm build`                                     | builds every Package and the fixture site                                  |
| `pnpm changeset`                                 | records a change a Consumer Site can observe                               |
| `pnpm references:sync` / `pnpm references:setup` | brings the References to their ref; writes the router table                |
| `pnpm scaffold:check`                            | creates a site from the packed Scaffold and runs that site's Gate          |

- Dependencies are pinned exactly and must be at least 7 days old, `@byarcadia-app/*` and `dw-sdlc`
  aside (`pnpm-workspace.yaml`). Never lower the gate or add an exclusion without asking.
- The release: a changeset on a Package opens the version pull request, and merging it publishes
  through npm trusted publishing, with no npm token ([`.changeset/README.md`](.changeset/README.md#trusted-publishing)).
  A new Package's first publish needs the developer ([the first publish](.changeset/README.md#the-first-publish)).
- The fixture Consumer Site in `fixtures/consumer-site/` is the seam every later ticket tests through
  ([`fixtures/consumer-site/README.md`](fixtures/consumer-site/README.md)).
- The Scaffold is proven outside the Gate: CI's Scaffold job runs `pnpm scaffold:check` on every pull
  request ([`packages/create-website/README.md`](packages/create-website/README.md)).
