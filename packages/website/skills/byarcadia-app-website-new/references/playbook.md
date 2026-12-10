# The infrastructure playbook

What a new site needs outside its code, in the order that keeps every deploy green: the GitHub
repository, the Cloudflare Pages project, the two secrets, the first deploy, the domain, the contact
address and the search engines. It comes from the Source Site's README and history. There, 21 deploys
failed before the secrets existed, Search Console came five days after the first deploy (#53, #59),
and Cloudflare replaced the contact address with a script crawlers never run (#55, #57).

The developer does every step that needs a login to Cloudflare, GitHub settings, App Store Connect or
a search console; the agent writes files, opens pull requests and checks. A developer row is ticked
only after the agent's check passes, or, where nothing can be read from outside, on the developer's
word in the tracking issue.

## The names

Fix three names with the developer before step 1, and use them in every step:

| name        | pattern                                   | the Source Site's                    |
| ----------- | ----------------------------------------- | ------------------------------------ |
| `<repo>`    | `byarcadia-app/<app>-website`             | `byarcadia-app/daylight-arc-website` |
| `<project>` | the Pages project, `<app>-website`        | `daylight-arc-website`               |
| `<domain>`  | `<name>.byarcadia.app`, the host of `url` | `daylight.byarcadia.app`             |

The deploy workflow the Scaffold wrote (`.github/workflows/`) passes `--project-name`: it must equal
`<project>`.

## The steps

| #   | step                                                           | who                   | the agent's check                                                                                              |
| --- | -------------------------------------------------------------- | --------------------- | -------------------------------------------------------------------------------------------------------------- |
| 1   | Create `<repo>`, empty                                         | developer             | `gh repo view <repo>` answers; the tracking issue is filed there                                               |
| 2   | Create the Pages project `<project>`                           | developer             | the developer gives the name; it equals the workflow's `--project-name`                                        |
| 3   | Add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`         | developer             | `gh secret list -R <repo>` lists both names                                                                    |
| 4   | Push the Scaffold to `main`; the first deploy runs             | agent                 | `gh run list -R <repo> --branch main` shows the deploy green; `curl -sI https://<project>.pages.dev/` is `200` |
| 5   | Protect `main`                                                 | developer             | `gh api repos/<repo>/branches/main --jq .protected` is `true`                                                  |
| 6   | Write the DNS record and the Pages domain in `byarcadia-infra` | agent                 | the pull request in `byarcadia-app/byarcadia-infra` holds both files                                           |
| 7   | Apply the zone and merge the pull request                      | developer             | `curl -sI https://<domain>/` answers `200`                                                                     |
| 8   | Route the contact address, if it is new                        | agent, then developer | `zones/byarcadia-app/email.tf` holds a rule for `contact`                                                      |
| 9   | Turn email obfuscation off                                     | developer             | the developer's word; `curl -s https://<domain>/privacy/` holds the `contact` address                          |
| 10  | Check IndexNow on the first deploy after step 7                | agent                 | the key file answers on `<domain>` and that run's log says `IndexNow 200` or `IndexNow 202`                    |
| 11  | Add the Search Console property with the HTML tag              | developer             | the developer pastes the tag's `content`                                                                       |
| 12  | Put the tag in `searchConsoleVerification`, deploy             | agent                 | `curl -s https://<domain>/ \| grep google-site-verification` shows the pasted value                            |
| 13  | Verify, submit the sitemap, import the site into Bing          | developer             | the developer pastes both consoles' statuses with the date                                                     |

Steps 2 and 3 come before step 4, always: a push to `main` with a secret missing is a red deploy. Step
4 is the only push straight to `main`; every later change is a pull request.

## Each step

### 1. The repository

The developer creates `<repo>` under `byarcadia-app`, empty. Secrets can be set on an empty
repository, so nothing is pushed yet. File the tracking issue there with the brief from phase 1.

### 2. The Pages project

In the Cloudflare dashboard: Workers & Pages, Create, Pages, Direct Upload, name it `<project>`, and
upload nothing. Or from a terminal: `pnpm exec wrangler login`, then
`pnpm exec wrangler pages project create <project> --production-branch main`. The Pages project is
outside Terraform: `byarcadia-infra` holds only DNS records, Pages domains and email routing.

### 3. The two secrets

1. Cloudflare dashboard, My Profile, API Tokens, Create Custom Token, with one permission: Account,
   Cloudflare Pages, Edit. The developer copies it.
2. The Account ID from the Workers & Pages overview.
3. `<repo>`, Settings, Secrets and variables, Actions: `CLOUDFLARE_API_TOKEN` and
   `CLOUDFLARE_ACCOUNT_ID`.

The agent never sees either value; `gh secret list` shows names and dates only.

### 4. The first deploy

Push the Scaffold's commit to `main`; it creates the branch. A guard that refuses the push is a
**stop**: the developer runs it. The workflow runs the Gate, builds and deploys to `<project>`. Read the
run with `gh run view`; a red deploy job after a green Gate is a secret or the project name: compare
`--project-name` with step 2, and ask the developer to re-check step 3.

### 5. Protect `main`

The developer protects `main` as the other byArcadia repositories do, so every later change runs the
Gate on a pull request before it merges.

### 6. The DNS record and the Pages domain

DNS for `byarcadia.app` lives in Terraform in `byarcadia-app/byarcadia-infra`, zone
`zones/byarcadia-app/`. Attaching the domain in the Pages dashboard writes a record Terraform does not
know, so do it here. Add two files, as `byarcadia-app/byarcadia-infra#3` did for the Source Site:

```hcl
# zones/byarcadia-app/dns-<name>.tf
resource "cloudflare_dns_record" "<name>_website" {
  zone_id = local.zone_id
  name    = "<domain>"
  type    = "CNAME"
  content = "<project>.pages.dev"
  proxied = true
  ttl     = 1
}

# zones/byarcadia-app/pages-domains-<name>.tf
resource "cloudflare_pages_domain" "<name>_website" {
  account_id   = var.cloudflare_account_id
  project_name = "<project>"
  name         = "<domain>"
}
```

Open the pull request there with the repository's own conventions (its `AGENTS.md`), and give the
developer the command for step 7.

### 7. Apply

The state is local to the developer's machine, so the developer runs `make plan ZONE=byarcadia-app`,
then `make apply ZONE=byarcadia-app`, and merges. The domain answers `522` for a few minutes while
Cloudflare issues its certificate; check again until `200`.

### 8. The contact address

`zones/byarcadia-app/email.tf` routes the zone's addresses to a mailbox. When the brief's `contact` is
an address the file does not route, add its rule to the step 6 pull request. The Source Site settled on
the shared `contact@byarcadia.app`, the one its app's settings give (#47).

### 9. Email obfuscation

Cloudflare's Email Address Obfuscation rewrites every address in the served HTML into a script. A
crawler or a reader without JavaScript then finds no contact. The Package's layout wraps the page body
in `<!--email_off-->`, and the setting goes off as well, so an address outside that wrapper is not
rewritten either. The developer turns it off for the zone: Cloudflare dashboard, `byarcadia.app`,
Scrape Shield, Email Address Obfuscation. It is one setting for the whole zone, so it may already be
off.

The wrapper keeps the address readable whatever the setting, so no `curl` proves the setting: tick
the row on the developer's word. The `curl` proves the address reads:

```sh
curl -s https://<domain>/privacy/ | grep -c '<contact>'   # 1 or more
```

### 10. IndexNow

Each deploy to `main` sends the sitemap's URLs to IndexNow, which reaches Bing and the other engines
with no login. IndexNow fetches the key from the site's own host, so step 4's deploy, made before
`<domain>` answered, proves nothing: read the first deploy after step 7 (step 12's, at the latest).
The key is the file name of the key file the site serves and the value its deploy workflow's IndexNow
step sends. Check:

1. `curl -s https://<domain>/<key>.txt` answers the key.
2. That run's IndexNow step prints `IndexNow 200` or `IndexNow 202`. The step warns and leaves the
   deploy green on a refusal, so read the log, not the colour, and give a refusal's text to the
   developer.

### 11 to 13. The search engines

Hand to `byarcadia-app-website-seo`, step 2, with
[`search-engines.md`](../../byarcadia-app-website-seo/references/search-engines.md): its table holds
who clicks what in Search Console and Bing, and its checks are this playbook's for these rows. Run them
the day step 7 turns green.

## Done

Every row is ticked in the tracking issue with its check's output or the developer's pasted words, and
the last deploy is green on `<domain>`.
