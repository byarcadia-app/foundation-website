---
"@byarcadia-app/website": minor
"@byarcadia-app/create-website": minor
---

**Breaking:** the Site config needs `postalAddress`, and `registerSiteTests` fails when the About page of a Locale does not show it. A build without the field stops with its name.

The law asks the provider of a site for a name and an address, also when the site sells nothing itself and only leads to its maker's app. The README's "The provider's details" names the rule.

- **A site that already runs** adds `postalAddress: { street, locality }` to its Site config and writes the maker's name, both values and the country into the Contact section of `src/about/<locale>.md`, in every Locale.
- **A registered business** sets the optional `taxId`, the 10 digits of its NIP, and shows it in the same place.
- **The Scaffold** asks for the address with `--street` and `--locality`. Neither has a default, so a run with no terminal fails without them.
