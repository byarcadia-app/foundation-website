---
"@byarcadia-app/website": minor
---

`byarcadia-app-website-copy`, a new Package skill, reviews the words of a site's Landing, About page, FAQ, search titles and descriptions for the visitor who is still deciding.

- **The review.** A fresh agent reads the English as one piece, before the page is built or on a finished site, and the developer gets one table of at most fifteen rows, the most costly first. The other Locales follow once the English is settled.
- **The message and the voice come from the app**, from its `docs/product/message.md`. Without that file, or with open fields, the review works from the app's brief, spec, prices and listing, and asks the developer for what those do not answer.
- **The copy grill** of `byarcadia-app-website-new` asks what the app is and what the first objection is, and hands its draft to the review. So does the About phase.
- **`byarcadia-app-website-sync`** runs before a new version of the app goes to App Review, on the developer's word.

Run `pnpm dlx skills@1.10.0 sync -a claude-code -y` after the bump to link the new skill.
