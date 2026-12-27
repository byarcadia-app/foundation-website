---
"@byarcadia-app/create-website": patch
---

The deploy workflow of a new site runs Node 24.24.0, a security release. Its `pnpm-workspace.yaml`
overrides `domutils` to 4.1.2 and `css-what` to 8.1.0, so `pnpm audit` passes: Astro's `svgo` asks for
releases with advisories. An existing site takes both lines of `overrides` into its own file.
