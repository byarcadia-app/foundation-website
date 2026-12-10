# Fixture Consumer Site

A **Consumer Site** that lives in this repository, never published. The Packages build and test
against it, so a change to a Package is judged on the output a visitor, a search engine and an agent
would see.

It builds with Astro and Tailwind 4. As each Package arrives, this site installs it as a workspace
dependency and sets only its Site config.

## The suite

`pnpm test` runs the suite from the root, or `pnpm --filter @byarcadia-app/fixture-consumer-site test`
from anywhere.

- `tests/global-setup.ts` builds the site once per run, to a temporary directory, before any test file
  starts. No suite builds twice and none touches `dist/`.
- `tests/site.ts` reads that output: `exists(path)` and `read(path)`.
- A test asserts what the build wrote, never how a page is made.

`pnpm build` writes the site to `dist/`, and `pnpm --filter @byarcadia-app/fixture-consumer-site dev`
serves it.
