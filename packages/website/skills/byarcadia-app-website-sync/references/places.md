# Where a claim about the app lives

A claim about the app is any sentence, number, name or picture that says what the app does, looks
like, costs or collects. A **Consumer Site** keeps each claim in several places and several
Locales, and a sync that fixes one place leaves the site contradicting itself: the Source Site's
About page came only when the Landing contradicted its JSON-LD. Walk every row below for each
changed app fact. Paths are the Source Site's layout; the Scaffold and the site's `AGENTS.md` name
the site's own.

## The places

| #   | place                                 | where it lives in a Consumer Site                                                                                                                                                             | what it claims                                                                                    |
| --- | ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| 1   | Landing copy                          | the Landing's sections and the dictionary of each Locale (`src/components/landing/`, `src/i18n/dictionaries/<locale>.ts`)                                                                     | the hero lead, each section's title and text, the CTA's purchase line, the privacy band's lines   |
| 2   | FAQ                                   | the dictionary's FAQ items, shown on the Landing                                                                                                                                              | answers about features, price, privacy, devices                                                   |
| 3   | FAQ structured data                   | the `FAQPage` JSON-LD, built from the same FAQ items                                                                                                                                          | the same answers, so a fix to the FAQ items fixes both; confirm in the built HTML                 |
| 4   | Head                                  | titles and descriptions of every page, Open Graph and Twitter text, the Smart App Banner                                                                                                      | one-line pitch and feature names                                                                  |
| 5   | App structured data                   | the `MobileApplication` JSON-LD: description, category, operating system, `offers`, `installUrl`, `featureList` if the site sets one                                                          | what the app is, what it costs, where to get it                                                   |
| 6   | Maker and publisher structured data   | the author and publisher nodes, the About page's text                                                                                                                                         | who sells the app, under which name (the App Store sells it under the person's name)              |
| 7   | Guides                                | `src/content/guides/<locale>/<slug>.md`: the app's part, the comparison rows; the CTA text is the `guides.cta` dictionary string                                                              | what the app does for the question, each competitor comparison, the price                         |
| 8   | Guide figures and drawings            | a Guide's figure component, the Landing's drawings of the app                                                                                                                                 | numbers and shapes taken from the app                                                             |
| 9   | Legal                                 | `src/legal/<locale>/{privacy,terms}.md`                                                                                                                                                       | every statement about data, permissions, services, the purchase ([Legal sync](legal-sync.md))     |
| 10  | About                                 | the About page's Markdown per Locale                                                                                                                                                          | where the app's numbers come from, who makes it, how Guides are sourced                           |
| 11  | `llms.txt` and `llms-full.txt`        | the site's `llms.txt` copy, the page lists the build writes                                                                                                                                   | what the app is, when it fits, when it does not, its platform and price model                     |
| 12  | Markdown twins                        | built from each page; nothing to edit                                                                                                                                                         | whatever the page says: check the built `index.md` of each changed page                           |
| 13  | Agent discovery                       | the site's agent skill description and example queries, the ARD manifest (`.well-known/`)                                                                                                     | the app's name, what it answers, the queries it suits                                             |
| 14  | Images with words or UI               | screenshots per Locale (`src/assets/screenshots/<locale>/`), Open Graph images per Locale (`public/og/<locale>.png`), the badge                                                               | a screen the app has changed, a headline an image carries                                         |
| 15  | Site config                           | `appName`, `url`, `appStoreId`, `providerToken`, `contact`, `postalAddress`, `taxId`, `themeColors`, `searchConsoleVerification`, `bingVerification`, `appSameAs`, each Locale's `dictionary` | facts every area reads                                                                            |
| 16  | `PRODUCT.md` and `DESIGN.md`          | the site's root                                                                                                                                                                               | the app's capabilities, constraints and evidence on hand; the screens and tokens the site follows |
| 17  | The site's `AGENTS.md` and the README | the Guides rules, definitions the app owns (golden hour and blue hour in the Source Site), setup steps                                                                                        | rules that state an app fact                                                                      |
| 18  | App Store Connect                     | the listing with its description, the marketing URL, the App Privacy answers, the price                                                                                                       | the developer's, outside the repository: list it for the developer and never edit it              |
| 19  | The app's own words                   | the app's privacy screen, its introduction and its settings, in its `translation.json` per Locale                                                                                             | the same promises as the Privacy Policy: the developer's too, list each and never edit it         |

Rows 3 and 12 derive from other rows, and the page lists of row 11 from the pages: a fix to the
source is not done until the built output shows it. The `llms.txt` copy of row 11 and the agent
discovery copy of row 13 are written by hand in the site's files: edit them directly.

## How to search

For each changed app fact:

1. **Write its words.** The old wording, the new wording, each number, each setting's name in
   every Locale (the app's `src/localization/<locale>/translation.json` holds them), and the
   synonyms the site uses. The Source Site's English FAQ said "one notification a day", and its
   German dictionary may say it in other words (#78).
2. **Search the source and the output.** Search `src/`, `public/`, the root documents and, after
   `pnpm build`, the whole of `dist/`: HTML, `index.md`, `llms.txt`, `llms-full.txt`, JSON-LD,
   `.well-known/`. The build holds every derived copy, so the search of `dist/` is the net.
3. **Read what a search cannot find.** A claim by implication ("every widget is included", "works
   offline") has no old word to search. Read each section of the Landing, each FAQ answer and each
   Guide's app part against the changed app fact.
4. **Write one verdict per place and Locale:** touched (the file and line), or not touched (the
   search that showed it). A row left without a verdict is not done.

## What a change usually touches

| change in the app                       | start with rows                                 |
| --------------------------------------- | ----------------------------------------------- |
| a feature added, changed or removed     | 1, 2, 3, 4, 5, 7, 8, 11, 13, 14, 16             |
| a setting or a reminder changes         | 1, 2, 3, 7, 9, 14, 19                           |
| a permission, SDK, service or data flow | 9 first, then 1, 2, 3, 4, 7, 10, 11, 16, 18, 19 |
| the price or the purchase model         | 1, 2, 3, 5, 7, 9, 11, 15, 18                    |
| a screen's look                         | 8, 14, 16                                       |
| the app's name, category or platform    | 1, 2, 4, 5, 6, 9, 11, 13, 14, 15, 17            |
| a definition (a term the app owns)      | 7, 8, 10, 17                                    |

The table is a start: the search above decides.
