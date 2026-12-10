# %%APP_NAME%% website

The website of %%APP_NAME%%, the byArcadia iOS app, at `https://%%DOMAIN%%`. Astro, static output,
Cloudflare Pages, built on [`@byarcadia-app/website`](https://github.com/byarcadia-app/foundation-website/tree/main/packages/website).
Agents read [`AGENTS.md`](AGENTS.md).

## Develop

Node 24.11 or later and pnpm 12 (`corepack enable`).

```sh
pnpm install  # also links the agent skills
pnpm dev      # the dev server
pnpm build    # writes dist/
pnpm check    # the Gate: lint, format, astro check, tests, Checks
```

## Before the first push to `main`

Run the infrastructure playbook of the `byarcadia-app-website-new` skill top to bottom:
`.agents/skills/byarcadia-app-website-new/references/playbook.md` once `pnpm install` has linked the
skills, or
[on GitHub](https://github.com/byarcadia-app/foundation-website/blob/main/packages/website/skills/byarcadia-app-website-new/references/playbook.md).
It creates the Cloudflare Pages project `%%PROJECT%%` and the two GitHub secrets
`CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` before the first deploy, then the DNS record for
`%%DOMAIN%%`, the contact address, email obfuscation, IndexNow and the search engines.

## Deploy

Every push to `main` runs the Gate and the build, deploys `dist/` to the Pages project `%%PROJECT%%`
with wrangler, and sends the sitemap's URLs to IndexNow (`.github/workflows/deploy.yaml`). A pull
request runs the Gate and the build only.

## What comes next

The `byarcadia-app-website-new` skill carries the site from here to its first Guides: `PRODUCT.md`,
`DESIGN.md`, the copy grill, the Landing, the critique, the Legal pages, the About page and the
Guides, in that order. The copy, the palette and the Legal text in this site are placeholders until
their phase.
