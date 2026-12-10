---
"@byarcadia-app/website": patch
---

`registerSiteTests` checks Campaign links only: an App Store link with `ct` must be the app's own store URL with the right `pt` and `mt` and a `ct` named by its page, once per page. An App Store link without `ct`, such as a Guide's citation of another app or of the app's own listing, is left alone, so a site whose Guides cite App Store pages passes.
