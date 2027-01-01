# App Store release day

A site goes live before its app does: App Review needs the Privacy Policy URL, so the site's links
to the App Store lead to a page that answers 404 until release (#16). Release day makes every
claim and link true. The Source Site kept it as one ticket (#56) and a second for its comparison
Guide (#38). Nothing on the list starts earlier: a promoted link would lead to a 404.

What the site says about the app was checked before App Review, by [the sync's steps](../SKILL.md#steps).
If no sync names the sha of the version that went live, run it first.

The day is the developer's. The skill opens one ticket with this list on the day the developer says
the app is live, ticks each item with its evidence and stops at the items that need the developer.
After a later version, the list is item 1 and each item that version's changes touch.

## The list

| #   | item                            | who reads or decides               | done when                                                                                                                     |
| --- | ------------------------------- | ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Waiting corrections**         | developer says the version is live | the live site shows the text of that version's waiting pull request, or none is open                                          |
| 2   | **Live links**                  | skill checks, developer confirms   | `/get` and every Campaign link open the live App Store page                                                                   |
| 3   | **Provider token**              | developer reads App Store Connect  | `providerToken` in the Site config equals the one App Analytics shows                                                         |
| 4   | **Price**                       | developer gives it                 | each Locale's `dictionary.appStore.price` in the Site config is the price as the App Store writes it                          |
| 5   | **Offers in structured data**   | skill                              | the `MobileApplication` JSON-LD of each Locale carries `offers` with that price                                               |
| 6   | **Rating**                      | developer reads the App Store      | `aggregateRating` appears only when the App Store shows a real rating                                                         |
| 7   | **Comparison Guides**           | skill and developer                | every Guide that compares apps is checked again, on one day                                                                   |
| 8   | **The maker's own site**        | developer, or a ticket in its repo | the studio site links the App Store page                                                                                      |
| 9   | **The listing's marketing URL** | developer in App Store Connect     | it is the site's URL                                                                                                          |
| 10  | **No pre-release words**        | skill                              | no "coming soon" or pre-release string remains in any Locale of source or output                                              |
| 11  | **Indexing**                    | skill, developer                   | the deploy's IndexNow step ran, and the developer has asked Search Console to index the Landing (`byarcadia-app-website-seo`) |
| 12  | **Outreach**                    | developer                          | the developer submits the app to lists and posts where a community's rules allow it, as the maker                             |

## Items in detail

### 1. Waiting corrections

Take the pull request that [waits](../SKILL.md#what-waits-for-release-day) for the version that went
live, and that one alone: rebase it on `main`, run `pnpm check`, merge it. One that changes a Guide
is the developer's to read and merge, and goes through
[the merge day](../../byarcadia-app-website-guides/references/publishing.md#the-merge-day) first: its sources are read again, and its
read dates and `dateModified` move to that day. The items after it check the site with these
corrections in.

### 2. Live links

Read the site's Campaign link for each page type and placement, `/get`, the Smart App Banner and the
`installUrl` of the structured data. For each, read the final status with `curl -sL -o /dev/null -w '%{http_code} %{url_effective}'
<link>` (`200`), then the page's title with `curl -sL <link> | grep -o '<title>.*</title>'`: it
names the app. A HEAD request shows no title. `/get` answers a `302` to the `site-get` Campaign
link (`curl -sI`). A link that still answers 404 is a failure: report it with its URL and stop the list.

### 3. Provider token

The provider token (`pt`) of every Campaign link is the one of the developer account that owns the
app. A site that copies the token of another app of the same account keeps it unconfirmed until
release (#16, #56). **Stop**: ask the developer to read the provider token in App Store Connect,
App Analytics, and paste it. Compare it with `providerToken` in the Site config and change it only to
the pasted value. App Store Connect then counts first-time downloads per campaign.

### 4 and 5. Price and offers

**Stop**: ask the developer for the price per Locale, written as the App Store writes it in that
Locale (`4,99 €`). The app's `store/pricing/` holds the planned base price and per-territory prices
for the developer to check against; the developer's word is the price. Put each in that Locale's
`dictionary.appStore.price` in the Site config.
The CTA's purchase line, the FAQ's price answer, the Guides that state the price and `llms.txt` change
with it, so run [the places list](places.md) for the row "the price or the purchase model".

The `MobileApplication` JSON-LD carries `offers` with the price and its currency. A Locale with no
price names none.

### 6. Rating

`aggregateRating` comes only when the App Store shows a real rating. **Stop**: ask the developer
for the rating and the number of ratings, as the App Store page shows them, with the date. The skill
never writes a rating, a review or a testimonial the developer has not read on the store.

### 7. Comparison Guides

A Guide that compares apps states each fact from the app's live listing, and its check dates say when
(#38). On the release day:

- The app's row cites its live App Store page and its price.
- Each competitor's page is read again on that same day: its price, its offers
  and every other fact the Guide states.
- A check date is the day the sources were read. On the day the change is merged,
  [the merge day](../../byarcadia-app-website-guides/references/publishing.md#the-merge-day) reads them again and moves every check date and
  `dateModified` to that day.
- Compare every check date in the Guide with its `dateModified` yourself, in each Locale, before the
  developer merges: they are the same day. No test compares them.
- The Guide goes through the fact check of `byarcadia-app-website-guides` on the changed lines.

The developer reads it and merges it; the Guides skill's rule holds: the skill never merges a
Guide.

### 10. No pre-release words

Search source and `dist/` for the words a pre-release page uses ("coming soon", "soon on the App
Store", "pre-order") in every Locale, and for any setting that switches a launch state. A hit in a
Guide is a changed line in a Guide.

## Done

Every row is ticked with its evidence (the `curl` line, the pasted value, the pull request) or is
waiting on the developer with the question named. Run `pnpm check` on the pull request that carries
the Site config and copy changes, and end the ticket with the date and the app's sha for the next
sync base.
