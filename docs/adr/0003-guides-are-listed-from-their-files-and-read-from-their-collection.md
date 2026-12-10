---
status: accepted
---

# Guides are listed from their files and read from their collection

A Guide is one file, `src/content/guides/<locale>/<slug>.md`, in a `guides` collection the site
declares with the Package's `guidesLoader()` and `guideSchema`: Astro gives an integration no way to
add a collection. The integration needs the Guides before any collection can be read: the pages
list of ADR 0002 is fixed when routes resolve, and the sitemap's options are set in
`astro:config:setup`. So the integration lists the Guides by their file names alone, and everything
else about a Guide comes from the collection, which the pages read:

- **When routes resolve**, the file names give each Guide page and the index of each Locale that has
  a Guide. A Locale with no Guide keeps its injected index out of the list, so no Twin link or
  hreflang points at it, and out of the sitemap.
- **When a page renders**, it reads the collection, parsed again at the Package's boundary, and
  checks it against the listed names. A site without the collection fails the build with the line to
  add. Each read checks every `related` slug and every link to a Guides path in the text against the
  pages list, so a broken Guide fails the build.
- **When the build ends**, before the sitemap writes, the integration reads each built Guide's
  `article:modified_time` and gives it to the sitemap as `lastmod`. The page and the sitemap cannot
  disagree, and no front matter is parsed outside the collection.

## Considered options

- **Parse the front matter in the config with regular expressions**, as the Source Site does for
  `dateModified` and `related`. It holds only while each field keeps one shape on one line, a rule a
  writer must know and the skill must teach.
- **A YAML parser in the integration.** It reads the front matter twice and adds a dependency for a
  date the built page already carries.
- **Pages written by the site per Locale**, as the Source Site does. Each new site would copy three
  route files per Locale, the drift the Package exists to end.

## Consequences

- A site's layout passes the `head` slot on (`<slot name="head" slot="head" />`): a Guide's JSON-LD
  and feed link reach the head through it.
- Any YAML form of `related` works, and the front matter takes no field the schema does not name.
- In dev, adding or removing a Guide file updates the pages list; between that and the collection's
  reload a page can fail once with the mismatch error.
