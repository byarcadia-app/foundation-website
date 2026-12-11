---
"@byarcadia-app/website": patch
---

The Pages Function no longer points a `noindex` page, such as a 404 page or the Guides index of a Locale with no Guide, at a Markdown twin through the `Link` header. The build writes the list of `noindex` paths to `noindex-paths.json`, which the Function reads, and every indexable page keeps its header.
