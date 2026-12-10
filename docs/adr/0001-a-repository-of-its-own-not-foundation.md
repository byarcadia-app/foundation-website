---
status: accepted
---

# A repository of its own, not Foundation

The Packages for Consumer Sites live here, not in `byarcadia-app/foundation`. Foundation serves Expo apps first, and its Gate and release assume it: `catalog-check` puts every peer of a public Package into the Metro fixture, `bundle-check` bundles each Package's `.` export for iOS before any publish, the language ceiling is ES2022 for Hermes, and its glossary defines a Consumer App as an Expo app. An Astro Package there would pull Astro into the iOS fixture, run Astro builds on every mobile pull request, and make a web release wait on the Metro export.

## Considered options

- **`packages/website-*` in Foundation.** Breaks `catalog-check`, needs a `bundle-check` loophole, and couples both release paths.
- **A `websites/*` group in Foundation.** Escapes both checks, at about twenty edits to shared files, and still shares one Gate and one release job.

## Consequences

- The conventions are copied from Foundation, not shared: exact pins, the seven-day release age, changesets, the Gate, a Package skill per Package.
- Consumer Sites install Foundation's lint Tools (`@byarcadia-app/oxlint-config`, `@byarcadia-app/anti-slop`) as any repository may.
- A Package is extracted from what the Source Site runs, and each extraction pairs a release here with a pull request there that installs it and deletes its copy.
