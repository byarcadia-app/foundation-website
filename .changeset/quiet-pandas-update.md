---
"@byarcadia-app/website": patch
"@byarcadia-app/create-website": patch
---

Updates the dependencies. `@byarcadia-app/website` installs `@astrojs/sitemap` 3.7.8. A new site pins
Astro 7.5.2 with `@astrojs/compiler-rs` 0.6.0, `@types/node` 24.19.5, `dw-sdlc` 0.36.1, oxlint 1.98.0
with `oxlint-tsgolint` 7.1.2000, `@byarcadia-app/oxlint-config` 0.9.0 and `@byarcadia-app/anti-slop`
0.10.0, oxfmt 0.83.0, wrangler 4.176.0 and `skills` 1.11.0. `skills` 1.11.0 takes no `-y` on
`skills install`, so `skills:sync` passes none there. The deploy workflow runs `actions/setup-node`
7.2.0.
