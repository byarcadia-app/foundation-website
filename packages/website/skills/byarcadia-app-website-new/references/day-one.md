# The day-one checklist

What a new site gets right in its first pass, so that no fix of the Source Site's first weeks repeats:
an unconfirmed provider token, a Launch state switched off a day later (#16), titles and descriptions
cut in results (#41, #57), a contact address changed twice (#28, #47) and an About page that came only
when the Landing contradicted the structured data (#54).

Each item names the phase that settles it. Tick it in the tracking issue with its check's output when
that phase ends; the site leaves `byarcadia-app-website-new` only with every item ticked.

| item                    | phase       | who                               | check                                                                                  |
| ----------------------- | ----------- | --------------------------------- | -------------------------------------------------------------------------------------- |
| the contact address     | 1, 3        | developer gives, agent checks     | one address in `contact`; the app's settings give the same; the playbook routes it     |
| the postal address      | 1, 10       | developer gives, agent writes     | `postalAddress` and the About page in every Locale show the address the developer gave |
| the provider token      | 1           | developer reads, agent writes     | `providerToken` equals the token App Store Connect shows for this app                  |
| the price               | 1, 4, 6     | developer                         | `dictionary.appStore.price` is the App Store's price, or absent and "undecided"        |
| no Launch state         | 6, 7        | agent                             | no pre-release words in any Locale of `src/` or `dist/`                                |
| titles and descriptions | 6, 7, 9, 10 | agent, developer approves English | every page in the built sitemap fits 60 and 160                                        |
| the About page          | 10          | agent, developer approves maker   | live in every Locale, naming the maker as the Legal pages do                           |

## The contact address

`contact` holds the one address the site gives: the footer, the Legal pages and the About page show
it, and `registerSiteTests` fails on any other. Take the address the app's own settings give, so the
app and its site send people to one mailbox. Check that the address is routed
([playbook](playbook.md), step 8) and readable without JavaScript (step 9).

## The provider token

Every Campaign link carries `providerToken`, and App Store Connect counts downloads per campaign only
for the token of the account that owns the app. The Source Site's shared modules came with GratefulMe's
token, and its own stayed unconfirmed until release (#16). **Stop**: the developer reads the token in
App Store Connect, App Analytics, Campaigns, for this app, and pastes it. Write only the pasted value;
never copy one from another site.

## The price

`dictionary.appStore.price` in each Locale holds the price as the App Store writes it there (`4,99 €`);
without it the CTA names none. A price is the developer's decision and is often undecided on day one:
leave the field out, and write "undecided" in the brief and in `PRODUCT.md`. `appStore.purchase`, the
line under the badge, is true of the app's planned pricing (`store/pricing/` in the app), such as
"One purchase, no subscription", and the copy grill settles it. Release day fills in the price
(`byarcadia-app-website-sync`, [`release-day.md`](../../byarcadia-app-website-sync/references/release-day.md)).

## No Launch state

The site presents the app as available from day one: every App Store link is a Campaign link, the
Smart App Banner is on every page, and no page says "coming soon". The links answer 404 until the
app's release, and the developer accepts that, because App Review needs the site's Privacy Policy
live first. The Source Site built a Launch state switch and removed it the next day (#16). Check
after `pnpm build`:

```sh
grep -rniE 'coming soon|available soon|pre-order' src dist
```

No match in any Locale; search each Locale's words for "soon" as well.

## Titles and descriptions

The copy grill writes the Landing's `site.title.default` and `site.description` to length, and the
Legal and About phases write each page's `title` and `description` front matter the same way, with
`byarcadia-app-website-seo`'s
[titles and descriptions](../../byarcadia-app-website-seo/references/titles-and-descriptions.md):
60 and 160 characters, a description aimed at 155, each Locale written natively and counted on its
own. The Site config refuses a `site.title.default` over 60 or a `site.description` over 160, and
`registerSiteTests` fails on any page that runs over.

## The About page

The About page ships in the first pass, before the first Guide, because every Guide's byline links to
it and the structured data names the maker. Its maker line, the Legal pages' maker and the Landing's
closing line name the same person in the same words. Check in the built output: search `dist/` for the
maker's name and read each hit against the About page.
