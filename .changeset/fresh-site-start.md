---
"@byarcadia-app/website": patch
"@byarcadia-app/create-website": patch
---

A site fresh from the Scaffold starts cleanly in a release week. The start command in the Scaffold's README and the `byarcadia-app-website-new` skill carries `--config.minimumReleaseAgeExclude='@byarcadia-app/*'`, so a global `minimumReleaseAge` no longer rejects a new release of the Scaffold. And the first build of a site with no Guide no longer warns that the `guides` collection is missing or empty: `guidesLoader` loads nothing from a missing or empty `src/content/guides/` outside the dev server, and the Guide pages skip the empty collection.
