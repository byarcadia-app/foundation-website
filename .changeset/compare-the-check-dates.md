---
"@byarcadia-app/website": patch
---

The release-day steps of `byarcadia-app-website-sync` tell the session to compare a Guide's check dates with its `dateModified` itself, since no test does. A Guide changed on release day follows the merge day of `byarcadia-app-website-guides`: its sources are read again and its check dates move to that day. Nothing breaks.
