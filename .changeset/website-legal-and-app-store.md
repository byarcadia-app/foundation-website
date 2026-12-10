---
"@byarcadia-app/website": minor
---

Legal pages, the About page and the App Store. A Consumer Site writes `src/legal/<locale>/privacy.md`, `src/legal/<locale>/terms.md` and `src/about/<locale>.md`, and the integration injects their pages in every Locale: a typed last-updated date that every Locale shares, the notice that the English version is binding on a translation, and the footer links through `footer-links.astro`. `app-store-cta.astro` renders Apple's official badge in the page's Locale, `get-app-link.astro` the text link, and every App Store link is a Campaign link `site-<page type>-<placement>-<locale>` with the provider token of the Site config. The Site config's dictionary gains `appStore`, `footer` and `legal`. `registerSiteTests` checks the pages, their dates and notice, the EULA link of the Terms, the footer links, every Campaign link and the one contact address.
