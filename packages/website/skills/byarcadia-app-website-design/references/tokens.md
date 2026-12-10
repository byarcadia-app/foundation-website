# The token step: from the app's tokens to the site's palette

The site looks like its app because it takes the app's tokens, not because it imitates its
screenshots. The agent reads the tokens from the site's References and writes the site's palette by
hand: no script generates it, because each token needs a decision the app cannot make for the site.

## Where each side lives

- **The app:** `references/<app>/src/global.css`, a `@variant light` and a `@variant dark` block of
  HeroUI Native tokens and the app's own `--color-*`. Its styleguide and motion boards
  (`docs/design/boards/id/` in Daylight Arc) name each colour's role and each motion's values; its
  `docs/design/rules.md` says where each may go.
- **The site:** `src/styles/global.css`, the light values on `:root`, the dark ones under
  `@media (prefers-color-scheme: dark)`, and an `@theme inline` block that hands them to Tailwind as
  `--color-<name>`. `DESIGN.md` repeats every value in its front matter, a key ending in `-dark` for
  the dark theme.

When the app's CSS and its styleguide board disagree, raise it with the developer. Never pick one
silently: the board is what the app's contrast was checked on.

## The step

1. **List every token of the app**, both themes, from its CSS: colours, then the fonts its rules name,
   then the motion values its motion board draws.
2. **Give each one a fate** in a table: _kept_ (same name, same value), _renamed_ (same value, a name
   the site's use calls for), _changed_ (a value of the site's own), _dropped_ (the site has nothing it
   paints), or _added_ for a site token the app does not have. A changed or added colour that sets text
   passes 4.5:1 on its ground in both themes, as the app's own pairs do.
3. **Write the palette** into `src/styles/global.css` and the front matter of `DESIGN.md`, in both
   themes. Each kept token keeps the app's role: the accent stays the accent, `muted` stays the dimmed
   text.
4. **Name every difference.** Each row that is not _kept_ or _renamed_ appears in a "Where the site
   differs from the app" section of `DESIGN.md`, under the part it belongs to (Colors, Typography,
   Components), with its reason. A dropped group may share one line ("no sheets, so no `--overlay`,
   `--segment` or `--backdrop`").
5. **Check it**, with a throwaway script, and put its output in the pull request:
   - every colour in `DESIGN.md`'s front matter equals its value in `src/styles/global.css`, light and
     dark, and every themed token is listed in both themes (the Source Site's first run: `36 colours
     checked, 0 failures`, #28);
   - every app token has a row in the table, and every row of fate _changed_, _dropped_ or _added_ has
     its line in `DESIGN.md`.

   The table itself goes in the pull request body: it is the record of the step.

## The Source Site's table

Daylight Arc's tokens against the Daylight Arc website's, as a worked example:

| app (`src/global.css`)                                                                    | site (`src/styles/global.css`)                                                                                           | fate    | why                                                                          |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ------- | ---------------------------------------------------------------------------- |
| `--background`, `--surface`, `--foreground`, `--muted`, `--accent`, `--accent-foreground` | the same                                                                                                                 | kept    | the app's ground, text and one accent                                        |
| `--default`                                                                               | `--chip`                                                                                                                 | renamed | the site uses it for a solid chip only                                       |
| `--separator` light `0.1`                                                                 | `--separator` light `0.12`                                                                                               | changed | the foreground at 12% in both themes, as the header's hairline mixes it      |
| `--color-arc-*`                                                                           | `--sun`, `--golden`, `--blue`, `--*-text`, `--night`, `--horizon`; each band's alpha as `--golden-alpha`, `--blue-alpha` | renamed | the site draws the Arc in SVG and sets a band's alpha apart from its hue     |
| `--color-icon-*`                                                                          | `--mark-background`, `--mark-night`, `--mark-edge`                                                                       | changed | the site's logo mark follows the theme; the app's icon keeps its own colours |
| `--color-accent-text`                                                                     | none                                                                                                                     | dropped | the site's accent is a fill alone, never text, in both themes                |
| `--overlay`, `--segment`, `--backdrop`, `--color-glass`                                   | none                                                                                                                     | dropped | the site has no sheet, segmented control or Liquid Glass                     |
| `--color-widget-*`, `--color-lock-*`                                                      | none                                                                                                                     | dropped | the site shows the widgets as screenshots                                    |
| none                                                                                      | `--color-navy`, `--color-paper`, `--color-sand`; StandBy `#000`                                                          | added   | a place that must not follow the theme                                       |
| SF Pro                                                                                    | the system font stack                                                                                                    | changed | SF Pro on an Apple device, the platform's sans elsewhere                     |
| Space Grotesk                                                                             | Space Grotesk Medium, subset to digits and signs                                                                         | changed | numbers only, so the file carries only what a measurement needs              |
| the 200 ms cross-fade under Reduce Motion                                                 | content at rest                                                                                                          | changed | the site's motion is one opening or a press                                  |

The Source Site's `DESIGN.md` names the type and motion rows, and not the separator's alpha nor the
mark's tones: the check in step 5 is what catches such a miss.
