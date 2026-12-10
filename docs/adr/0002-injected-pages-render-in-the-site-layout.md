---
status: accepted
---

# Injected pages render in the site's layout, and components read the Site config from a virtual module

The integration injects pages a site never writes: the 404 of every Locale now, the Guides and their
indexes later. Each must look like the site, so `website({ config, layout })` takes the path of the
site's layout, and an injected page imports it through the virtual module
`virtual:@byarcadia-app/website/layout`. The site's layout wraps the Package's `layout.astro` and takes
its props, and its footer gives the contact address the built-site suite asks of every page, so
`layout` is required.

The components, the injected pages and `robots.txt` read the parsed Site config and the site's
pages from `virtual:@byarcadia-app/website/config`, which the integration's Vite plugin serves. The
pages come from the static routes Astro resolves (`astro:routes:resolved`), so a Twin, the language
switcher and hreflang see the injected pages and the site's own alike. A dynamic route has no path
until it builds: the area that owns one, such as the Guides, adds its pages to the list from the
content it builds them from. `injectTypes` declares both modules in
the site's `.astro/types.d.ts`.

## Considered options

- **Every page in the Package, no site layout.** The 404 would carry no header or footer, and the
  contact address the footer gives would be missing from it.
- **The site writes each injected page itself.** A new site would copy one file per Locale per page,
  the drift the Package exists to end.
- **Components take the Site config as props.** Each page would pass it down, and an injected page has
  no site code to pass it.
- **A glob of `src/pages/` for the pages**, as the Source Site's `pages.ts` does. It misses the pages
  the integration injects.

## Consequences

- A site's layout must take the props of the Package's `layout.astro` and render its default slot.
- `.astro` files ship as source in `dist/components/`, beside the compiled TypeScript they import with
  relative `.js` paths; `scripts/build.ts` copies them, and `prepare` builds `dist/` on install so lint
  and the type check of the fixture see the Package's declarations.
- The hosting files are written by a second integration that the first adds through `updateConfig`:
  Astro runs it after every integration the site lists, so `_routes.json` sees each file the build
  wrote, the sitemap's too.
