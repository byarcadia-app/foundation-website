# Titles and descriptions

A search result shows about 60 characters of a title and 155 of a description, and cuts the rest. The
tests hold the hard limits, 60 and 160; the aim is 155 for a description, so no result cuts it.
The Source Site shipped Guide titles that ran past 60 and a Landing description of 167, 191 and 180
characters in en, de and pl (#41, #57). The limits are 60 and 160, counted in characters of the
built HTML.

## The rules

| part                | limit  | rule                                                                                                                                                                 |
| ------------------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| title               | 60     | The page's own words first. A Guide's `<title>` and `og:title` carry no site name: the title is the search question it answers (#57).                                |
| description         | 160    | One or two sentences that say what the page gives and, for the Landing, what the app does. Aim for 150 to 155: a result cuts at about 155, and a late edit has room. |
| Landing title       | 60     | The Landing's `<title>` is the dictionary's `site.title.default` as written. Every other page's title fills `site.title.template`: count the template's output.      |
| every Locale        | 60/160 | A Twin is written natively and counted on its own. German and Polish run longer than English: a fitting English line says nothing about them.                        |
| Open Graph, Twitter | 60     | `og:title` and `twitter:title` equal the `<title>`.                                                                                                                  |

## Steps

1. **List every page.** Read the built sitemap (`dist/sitemap-*.xml`, built with `pnpm build`) and take
   each URL's `<title>` and `<meta name="description">` from its built HTML. Done when each page of
   each Locale has a row with both strings and both lengths.
2. **Mark the rows over a limit.** The count is `length` of the string as the HTML holds it, entities
   decoded. A row at the limit passes; a row one over fails.
3. **Rewrite each failing row in its Locale.** Cut words, never the page's subject: the title still
   names what the page answers, the description still names what the reader gets.
   - English first. The developer approves the English wording (the Source Site's dev approved the
     English description in #41) before any other Locale is written.
   - Write each Twin natively from the page's meaning, then count it. A Twin translated sentence by
     sentence overruns.
4. **Write the change where the string lives**: a Guide's front matter, the Locale's dictionary
   (`site.title.default` and `site.description` for the Landing), a Legal or About page's front
   matter. A string the site's `AGENTS.md` names belongs to that file,
   not to the template.
5. **Run `pnpm check` and `pnpm build`.** The site's tests hold both limits for every page of every
   Locale. A test that does not is a gap in the site: report it to the developer and file the issue.
6. **Read one result.** After the deploy, ask the developer to look at the page in a Google search
   (`site:<domain>`), since only the developer sees the result as a visitor does. Cuts that remain
   go to the next review.

## What a good pair looks like

A Guide, from the Source Site (#57), 56 characters and its page's own words:

```html
<title>Blue hour photography: what it suits and how to shoot it</title>
<meta property="og:title" content="Blue hour photography: what it suits and how to shoot it" />
<meta property="og:type" content="article" />
```

A Guide's description opens with the answer, then says what the page holds (a table, the dates, the
app's part). A Landing description opens with the moments the app serves, then names what it shows
(the Source Site's: "For an evening walk before dark, a short winter day or a sunrise: …"). Neither
repeats the title, and neither copies the App Store listing.

## Rules that hold

- A title or description that changes in a review is one pull request per change, so the next review
  can tell which change moved a result.
- A Guide's title keeps answering the question its text answers. Fitting the title is no reason to
  ask another question.
- A number, a price or a date in a description is a claim about the app or the world. The sync skill
  (`byarcadia-app-website-sync`) lists the places that hold such claims; the description is one.
