---
"@byarcadia-app/website": minor
---

**Breaking:** the Site config needs five more fields: `maker` (the author and the publisher with its
logo), `applicationCategory`, `llms` (what the app is, when it fits, when it does not), `agentSkill`
(name, description, two to five queries) and `indexNowKey`. A site's layout passes its `head` slot on
to `layout.astro` and holds the page's content in `<main>`.

The AI-SEO layer. The integration injects `llms.txt` and the IndexNow key at `/<key>.txt`, and at the
end of the build writes a Markdown twin beside every page and 404, `llms-full.txt`, the site's agent
skill under `/.well-known/agent-skills/` with its index and digest, and the ARD manifest; `_headers`
keeps `llms-full.txt` and the 404 twins out of the index. Every indexable page links its twin as
`rel=alternate`. `@byarcadia-app/website/middleware` is the Pages Function a site re-exports from
`functions/_middleware.ts`: it serves the twin to a client that asks for `text/markdown`, and
`_routes.json` keeps every static file out of it. `landing-structured-data.astro` writes the
Landing's JSON-LD (WebSite, MobileApplication, Person, Organization with its logo and `sameAs`,
FAQPage). The bin `byarcadia-website-indexnow` sends the built sitemap's URLs to IndexNow on deploy.
`registerSiteTests` checks all of it against the build.
