---
"@byarcadia-app/website": patch
"@byarcadia-app/create-website": patch
---

`pnpm create @byarcadia-app/website --help` gives the start command with `--config.minimumReleaseAgeExclude='@byarcadia-app/*'`, as the Scaffold's README does, and says what the flag is for. Both Packages publish through npm trusted publishing, with no npm token, so each version carries provenance.
