# The Taste baseline

The design rules every Consumer Site keeps, whatever its app looks like. Each one came out of the
Source Site's `DESIGN.md`, its critiques or its corrections, and holds for a site with another palette,
another type and another signature piece.

A site keeps the baseline through its own `DESIGN.md`: each rule appears there with the site's value
for it (its token, its numbers face, its press). Where the site follows its app instead of a rule, its
`DESIGN.md` says so in a "Where the site differs" line, with the reason; the developer decides each
one.

Each rule carries its **Why** and its **Source**: a section of the Source Site's `DESIGN.md`,
`PRODUCT.md` or `AGENTS.md`, the app's `docs/design/rules.md` (the Daylight Arc app), and `#n` for the
Source Site's issue or pull request where the rule was found.

Contents: [Type](#type) · [Colour](#colour) · [Controls](#controls) ·
[Motion and depth](#motion-and-depth) · [Where a `learn-taste` rule goes](#where-a-learn-taste-rule-goes)

## Type

- **Running text keeps a measure: 60 to 65 characters on a page, 34 to 52 for a lead, and 34rem in a
  Guide or a Legal page,** where the text sets at 1.125rem with a line height of 1.7.
  Why: the Source Site's Guides and Legal pages ran 88 to 95 characters a line, and the detector flagged
  every one (`line-length`); at 34rem they stay under about 80.
  Source: `DESIGN.md` › Typography › Hierarchy and › Layout; `AGENTS.md` › Guides; #20, #29.
- **Words set in the system font stack** (`-apple-system`, `system-ui`, then Segoe UI, Roboto,
  Helvetica Neue, Arial).
  Why: it is SF Pro on an Apple device, so the site looks native where the app runs, and the words
  recede with no font file to load.
  Source: `DESIGN.md` › Typography and its "Where the site differs from the app".
- **A number uses tabular figures, and the app's numbers face, if it has one, sets numbers only,**
  from a file subset to the digits and the signs a measurement needs.
  Why: the face marks what is a measurement; digits of one width keep a changing number from jumping;
  the subset carries nothing a word would need.
  Source: `DESIGN.md` › Typography › The Numbers-Only Rule and The Tabular Rule; app `rules.md` › Type.
- **Headings balance their lines (`text-wrap: balance`), paragraphs avoid an orphan
  (`text-wrap: pretty`), and a short word that must not end a line takes a no-break space after it** (a Polish
  one-letter word, the "no" of "no subscription").
  Why: a lone last word reads as a typesetting error, and Polish typesetting forbids a one-letter word
  at a line's end; the critiques found both.
  Source: `DESIGN.md` › Typography › The Balanced Rule; #18 (user story 26); the detector on #32; F23 on
  #41.
- **The display headline is sized for the longest Locale,** two words a line at least in each.
  Why: German and Polish run longer than English; a headline sized in English left one German word
  alone on its last line at 1024 px.
  Source: `DESIGN.md` › Typography › Hierarchy (Display); F11 on #44, fixed in #45.

## Colour

- **Every colour comes from a token, in a light and a dark theme that follow the system.**
  Why: the app's contrast is checked per theme; a raw colour has no checked pair.
  Source: `DESIGN.md` › Do's; app `rules.md` › Colour; `PRODUCT.md` › Accessibility & Inclusion.
- **Dimmed text takes the `muted` token and a hairline the `separator` token, never an opacity or a
  `currentColor` alpha.**
  Why: the tokens are values checked in each theme; an opacity's result depends on the ground under it,
  so its contrast is checked nowhere.
  Source: #20, #29 (its test "dims text on <page> with the site tokens, not opacity").
- **A colour changes with the theme only, never with the scroll, the section or the time.**
  Why: contrast is checked per theme, so a colour that shifts has no checked contrast; the content
  tells the story, the palette stays still.
  Source: `DESIGN.md` › Colors › The Theme-Only Rule; app `rules.md` › Colour.
- **The app's accent fills one primary action, the header's "Get the app", and is text only where it
  passes 4.5:1 on its ground.**
  Why: an accent in many places marks nothing; in one it says what acts. A light accent dark enough to
  pass as text reads loud on a light ground.
  Source: `DESIGN.md` › Colors › The One Sand Rule; app `rules.md` › Colour.
- **A meaning carried by colour also carries a label or a pattern.**
  Why: a visitor with a colour-vision deficiency cannot tell two hues apart.
  Source: `DESIGN.md` › Do's; app `rules.md` › Arc; `PRODUCT.md` › Accessibility & Inclusion.

## Controls

- **The App Store CTA is Apple's official "Download on the App Store" badge in the page's Locale,
  unchanged, 48 px tall, black in the light theme and white in the dark one, with one line on what it
  costs under it, as a Campaign link.** It stands in the Landing's hero and close and at the end of every
  Guide.
  Why: the Source Site's first CTA was a custom "Download" pill on a paid app with no word on payment.
  A visitor recognises Apple's badge and trusts where it leads, and the line under it says before the
  tap what the App Store will ask.
  Source: `DESIGN.md` › Components › Buttons; #18 (problem statement, user stories 19 and 20), #31.
- **The CTA sits in the first screen of a 390×844 phone, and the tab order meets it before the hero's
  demo.**
  Why: the critique's mobile persona found the badge below the fold; a visitor the first screen
  convinced had nothing to tap.
  Source: `DESIGN.md` › Layout (the hero on a phone); F8 and F19 on #41, fixed in #44.
- **Every control has a touch target of at least 44 px both ways, footer links included.**
  Why: 44 pt is the app's own minimum, from Apple's guidelines; the critique found the Terms link at
  40 px.
  Source: `DESIGN.md` › Layout and › Do's; app `rules.md` › Chrome; #43, fixed in #45.
- **The focus ring shows for the keyboard only (`:focus-visible`): 2 px in `foreground`, 3 px off the
  element.**
  Why: a ring left after a mouse drag reads as a stuck state, and a keyboard user still sees where
  focus is.
  Source: `DESIGN.md` › Shapes; F4 on #32, fixed in #41.
- **Every control answers a press with the app's press values** (the Source Site: 97% over 160 ms on
  `cubic-bezier(0.23, 1, 0.32, 1)`), **and under Reduce Motion it does not scale.**
  Why: a press answered at once makes a control feel direct (`apple-design` › Response), and the app's
  values make it feel like the app.
  Source: `DESIGN.md` › Components › Buttons (Press).

## Motion and depth

- **Motion opens once or answers a press: no loop, no pulse, no rolling digits. Under Reduce Motion,
  content shows at rest, and it is visible without the motion.**
  Why: motion on every step tires, and a pulse or a loop asks for attention the site has no reason to
  ask for.
  Source: `DESIGN.md` › Overview (Key Characteristics) and › Don'ts; app `rules.md` › Motion; #35 (a
  hint "with no loop and no pulse").
- **The site is flat: only an image of the app casts a shadow; text, cards and controls never do.**
  Why: depth comes from tone and a hairline; the app draws no drop shadow, and its premium feel comes
  from the palette, the type and the motion.
  Source: `DESIGN.md` › Elevation & Depth › The Flat Content Rule; app `rules.md` › Boards.

## Where a `learn-taste` rule goes

`learn-taste` proposes rules with a **Where** column of its own (`DESIGN.md`, a project skill, a
check). Before the developer approves, set that column for each rule with one test: _would the rule
hold on a byArcadia site whose app has another palette, another type and another signature piece?_

- **Yes:** the Taste baseline. With the developer's go, open a pull request to
  `byarcadia-app/foundation-website` that adds the rule to this file, with its Why and its Source (the
  site, its file and the pull request where it was corrected), and a patch changeset for
  `@byarcadia-app/website`. Until a release carries it, the site's `DESIGN.md` holds the rule, marked
  as proposed with that pull request's link; the bump that brings it removes the line.
- **No, it holds for this site:** the site's `DESIGN.md`, in `learn-taste`'s entry format, under the
  part it belongs to.
- **It restates the app's rule:** nothing to write; `DESIGN.md` already follows the app, and names only
  where the site differs.
- **It contradicts a baseline rule:** a "Where the site differs" line in the site's `DESIGN.md`, with the
  developer's reason; if the developer says the baseline is wrong for every site, the pull request above
  changes the rule instead.

A rule a check can find (a raw colour, an `opacity-*` on text, a target under 44 px) is proposed as a
test as well: the site's built-site suite for a site rule, `registerSiteTests` for a baseline rule.
