# Search Console, Bing and IndexNow

Without Search Console and Bing Webmaster Tools nobody sees whether a page is indexed or which
queries show it. The Source Site set them up five days after its first deploy (#53, #59), and its
first Landing was in neither index on 8 December 2026: Google did not know the URL, and Bing had
discovered it and not crawled it. A site adds its property before its first Landing merges and verifies it straight after the first deploy.

The infrastructure playbook of `byarcadia-app-website-new` holds the order of the whole setup.
This file holds the search engines' part.

## Who does what

| step                                                                                                                   | who       |
| ---------------------------------------------------------------------------------------------------------------------- | --------- |
| Add the property in Search Console: **URL prefix**, `https://<domain>/`, method **HTML tag**; copy the tag's `content` | developer |
| Put the `content` value in the Site config's `searchConsoleVerification`; open the pull request                        | skill     |
| Deploy, then check the live Landing for `google-site-verification`                                                     | skill     |
| Click **Verify**                                                                                                       | developer |
| Submit `sitemap-index.xml` under Sitemaps                                                                              | developer |
| Open Bing Webmaster Tools, **Import from Google Search Console**, pick the site                                        | developer |
| Or add the site with **HTML Meta Tag** and copy the tag's `content`, when the import is not an option                  | developer |
| Put that `content` in the Site config's `bingVerification`; open the pull request, deploy, then **Verify**             | skill     |
| Read the sitemap status in both consoles and report it                                                                 | developer |

A URL prefix property covers one host, which is all a Consumer Site needs. The tag stays on the
site: Google checks it again from time to time, and removing it ends the verification (#59).

## The skill's checks

Each check reads the live site with `curl` and reports the line it read.

1. **The tag:** `curl -s https://<domain>/ | grep google-site-verification` shows the `content` the
   developer gave. Done when the value is identical.
2. **The sitemap:** `curl -sI https://<domain>/sitemap-index.xml` answers `200`, and `robots.txt`
   holds the `Sitemap:` line with the same URL.
3. **IndexNow:** the site holds its key, `curl -s https://<domain>/<key>.txt` answers the
   key, and the deploy log's IndexNow step prints `IndexNow 200` or `IndexNow 202`. A refusal prints
   a warning and leaves the deploy green, so read the log, not the colour. The refusal text goes to
   the developer.
4. **The contact address is in the served HTML:** `curl -s https://<domain>/privacy/ | grep
   <contact address>` shows it. Cloudflare's email obfuscation replaces the address with a script
   that crawlers and readers without JavaScript never run (#55, #57). The build wraps the address in
   `<!--email_off-->` comments, and the playbook turns obfuscation off in the Cloudflare dashboard. A
   site where the grep finds nothing has a gap in its playbook: report it to the developer.
5. **Every page is crawlable:** no `noindex` on a page that should rank, a canonical equal to the
   page's own URL, and a sitemap entry for each page of each Locale.

## When the developer says it is done

Ask the developer to paste, so the next review has a base:

- the property's verification status and the sitemap's status in Search Console, with the date;
- Bing's sitemap status and whether it lists the site as verified, with the date.

The skill writes both into the ticket that closes the setup, as the Source Site did (#53). Neither
status proves a page is indexed: a verified property with a read sitemap can list no page for days.
Index state belongs to [the review](review.md).

## When a verification or a sitemap read fails

Work down, and report each result:

1. `curl` the Landing and compare the tag's `content` with the developer's value, character by
   character.
2. Read the deploy run (`gh run list`, `gh run view`): the tag is live only after a green deploy.
3. Ask the developer for the property's exact URL and compare it with the live host, scheme included.
4. For a sitemap that Search Console cannot fetch, run the sitemap and `robots.txt` checks above and
   ask the developer for the error text the console shows.
5. A Bing site that is discovered and not crawled waits for the next review, once the IndexNow
   step ran (#53).
