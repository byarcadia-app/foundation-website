---
"@byarcadia-app/website": minor
---

A site renders its Guide page's article and its Guides index's content with its own components:
`website({ guidePage, guidesIndex })` names them, and the Package keeps the routes, the layout, the
head, the feeds, the Markdown twins and the built-site checks. `guidePage` gets `GuidePageProps`
(`guide`, `related`, `locale`) and the Guide's text in its default slot; `guidesIndex` gets
`GuidesIndexProps` (`guides`, `locale`, `feedUrl`). Both types, `formatGuideDate` and `toIsoDate` are
exported from `@byarcadia-app/website`. Without either option the pages render as before.

The `guide` option and `components/guide-body.astro` are gone. A site that set
`guide: "./src/components/guide-body.astro"` sets `guidePage` to a component that renders the whole
article, its text from the default slot inside the site's wrapper.
