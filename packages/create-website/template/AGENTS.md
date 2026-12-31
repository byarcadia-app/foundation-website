# %%APP_NAME%% website — agent instructions

The website of %%APP_NAME%%, the byArcadia iOS app, at `https://%%DOMAIN%%`. `CLAUDE.md` is a
symlink to this file.

It is a Consumer Site of `@byarcadia-app/website`: the Package owns the head, the Locales, the
sitemap, `robots.txt`, the 404s, the Legal and About pages, the Guides, the Cloudflare Pages files,
`llms.txt`, the Markdown twins, agent discovery, the JSON-LD and IndexNow, all from the Site config.
The site owns its look, its Landing, its copy and its layout.

## Stack

Astro (static output), Tailwind 4 through its Vite plugin, TypeScript, pnpm, vitest, Cloudflare Pages
through wrangler. Every dependency is pinned to an exact version, and `pnpm-workspace.yaml` holds the
supply-chain rules.

## Commands

| command                | does                                                                      |
| ---------------------- | ------------------------------------------------------------------------- |
| `pnpm check`           | the Gate: oxlint, oxfmt, the References' router, `astro check`, the tests |
| `pnpm build`           | writes the site to `dist/`                                                |
| `pnpm dev`             | the dev server                                                            |
| `pnpm test`            | vitest alone; it builds the site once to a temporary folder and reads it  |
| `pnpm format:fix`      | writes the format                                                         |
| `pnpm skills:sync`     | links the Package skills and fetches the pinned ones; `prepare` runs it   |
| `pnpm references:sync` | clones the References                                                     |

## Task Router

Match this table before researching or coding: read every row that matches.

| task                                                                                     | read                                                                                          |
| ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| what comes next for this site, from the brief to its first Guides                        | the `byarcadia-app-website-new` skill                                                         |
| the Site config, a Package component, a build or `registerSiteTests` failure, an upgrade | the `byarcadia-app-website` skill, `src/site.config.ts`                                       |
| the look: a page, a section, colour, type, motion; before the `impeccable` skill         | `PRODUCT.md`, `DESIGN.md`, the `byarcadia-app-website-design` skill                           |
| words: write or review the texts of the Landing, the About page or the FAQ               | `PRODUCT.md`, the `byarcadia-app-website-copy` skill                                          |
| colour and type tokens, the favicon, touch icon and Open Graph images                    | `src/styles/global.css`, `public/`                                                            |
| a Landing section, or a string in every Locale                                           | `src/components/landing/`, `src/i18n/`, its shape in `src/i18n/dictionary.ts`                 |
| the Privacy Policy, the Terms or the About page                                          | `src/legal/`, `src/about/`, the `byarcadia-app-website-sync` skill                            |
| a sentence on privacy, error reports or what leaves the phone, on any page               | the `byarcadia-app-website-sync` skill, its `references/privacy-claims.md`                    |
| a Guide: plan, write, review, publish                                                    | `src/content/guides/<locale>/<slug>.md`, the `byarcadia-app-website-guides` skill             |
| the look of the Guide page or the Guides index                                           | `website({ guidePage, guidesIndex })` in `astro.config.ts`, the `byarcadia-app-website` skill |
| the look of a Legal page or the About page                                               | `website({ legalPage, aboutPage })` in `astro.config.ts`, the `byarcadia-app-website` skill   |
| a title, a description, Search Console or Bing                                           | the `byarcadia-app-website-seo` skill                                                         |
| testing what the site serves                                                             | `tests/site.test.ts`, `tests/global-setup.ts`                                                 |
| deploying, the Pages project, the secrets, the DNS record                                | `README.md`, `.github/workflows/deploy.yaml`                                                  |
| the app's features, copy, translations, Locales, tokens or design boards                 | `references/AGENTS.md`, then the app's clone                                                  |
| a decision the site made, or one to record                                               | `docs/adr/README.md`                                                                          |

## Agent skills

The skills live in `.agents/skills/`, linked into `.claude/skills/`, and are pinned in
`skills-lock.json`. `pnpm skills:sync` links the Package skills `byarcadia-app-website-*` from
`node_modules` and fetches the third-party ones at their pinned commit: `impeccable`, `apple-design`,
`learn-taste` and the `mattpocock/skills` set.

## Config

- `.ai/agentic.config.json` holds the sdlc plugin's shared rules and the Gate: Conventional Commits,
  `main` protected.
- `.ai/references.json` lists the References; `/sdlc-references-add` adds one.
