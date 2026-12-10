---
"@byarcadia-app/website": minor
---

**Breaking:** `components/legal-page.astro` and `components/about-page.astro` are the Package's own
articles, which take props and the Markdown in their default slot; the routes that inject the pages
are `legal-route.astro` and `about-route.astro`. The About page's head carries an AboutPage graph,
so a site that wrote its own AboutPage graph drops it.

A site renders the article of its Legal pages and its About page with its own components:
`website({ legalPage, aboutPage })` names them, and the Package keeps the routes, the layout, the
head, the one-date check of a Legal page and the binding notice's text. `legalPage` gets
`LegalPageProps` (`kind`, `locale`, `title`, `updated`, `updatedLabel` and, on a translation,
`notice` as a `BindingNotice`: `before`, `link`, `href`, `after`) and the Markdown in its default slot;
`aboutPage` gets `AboutPageProps` (`locale`, `title`) and the Markdown in its default slot. Those
types and `LegalKind` are exported from `@byarcadia-app/website`. Without either option the pages
render as before.

The About page's head carries an AboutPage graph: about the app, its main entity the author, beside
the app and its maker. `registerSiteTests` checks it in every Locale, and checks a translation's
binding notice by its words and link wherever the site's component places it.
