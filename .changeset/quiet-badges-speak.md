---
"@byarcadia-app/website": minor
"@byarcadia-app/create-website": minor
---

**Breaking:** `registerSiteTests` fails on a Locale whose privacy claims it cannot check, which is any
language other than English, German and Polish. Have a person read every sentence of that Locale, then
name it: `privacyUnchecked: ["fr"]` in the call in `tests/site.test.ts`.

The App Store CTA ships Apple's badges in French, Spanish and Dutch, black and white. Spanish, `es`, is
Apple's Latin American badge, "Descárgalo en el App Store". Each badge takes the width of its own
artwork, so the French one, which is wider, is not squeezed.
