---
"@byarcadia-app/website": patch
"@byarcadia-app/create-website": patch
---

Updates the dependencies. `@byarcadia-app/website` installs `@astrojs/sitemap` 3.7.8. A new site pins
Astro 7.5.2, `dw-sdlc` 0.36.1, oxlint 1.98.0 with `@byarcadia-app/oxlint-config` 0.9.0 and
`@byarcadia-app/anti-slop` 0.10.0, oxfmt 0.83.0, wrangler 4.176.0 and `skills` 1.11.0, whose
`skills install` takes no `-y`, so `skills:sync` passes none. Its deploy workflow runs
`actions/setup-node` 7.2.0.
