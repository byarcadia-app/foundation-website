# byArcadia website foundation — agent instructions

The Packages, the Scaffold and the Package skills that every website of a byArcadia iOS app is built
on. `CLAUDE.md` is a symlink to this file. Every term in **bold** below is defined in `GLOSSARY.md`.

## What lives here

| unit                            | what it gives a **Consumer Site**                                                                                 |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `@byarcadia-app/website`        | the Astro integration that reads the **Site config** and owns i18n, the head and SEO, AI-SEO, Guides, Legal pages |
| `@byarcadia-app/create-website` | the **Scaffold**: `pnpm create @byarcadia-app/website` copies it once                                             |
| `byarcadia-app-website-*`       | the **Package skills**, shipped in the `website` tarball, that carry a site from its brief to its Guides          |

Every Package is extracted from the **Source Site**. An extraction is a release here plus a pull
request in the Source Site that installs it and deletes its copy ([ADR 0001](docs/adr/0001-a-repository-of-its-own-not-foundation.md)).
Everything specific to one app (copy, keys, brand, its interactive pieces) stays a parameter or stays
in that site.

## Task Router

Match this table before researching or coding: read every row that matches.

| task                                                                                        | read                                                            |
| ------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| what a Consumer Site, Source Site, Site config, Scaffold, Guide, Locale or Twin means       | `GLOSSARY.md`                                                   |
| why this repository exists apart from Foundation, or any rule or constraint it holds        | `docs/adr/*.md`                                                 |
| extracting a module, writing a Package skill, or building the Scaffold from the Source Site | `references/AGENTS.md`, then `references/daylight-arc-website/` |
| a Gate, release, changeset or Package layout convention                                     | `references/foundation/docs/contributing/`                      |
| how an agent skill files issues, applies triage labels or reads the domain docs             | `docs/agents/*.md`                                              |

## Agent skills

### Issue tracker

GitHub Issues in `byarcadia-app/foundation-website`, through `gh`. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default labels: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` and `docs/adr/` at the root. See `docs/agents/domain.md`.
