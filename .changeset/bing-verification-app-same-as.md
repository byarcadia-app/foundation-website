---
"@byarcadia-app/website": minor
"@byarcadia-app/create-website": minor
---

The Site config takes `bingVerification`, the content of Bing Webmaster Tools' `msvalidate.01` tag, which the head then writes on every page as it writes the Search Console tag. It also takes `appSameAs`, the app's own profiles such as its Instagram and TikTok accounts. The MobileApplication of the JSON-LD now lists its App Store page as its first `sameAs`, then those profiles: a site that writes neither field still gets the App Store page there.
