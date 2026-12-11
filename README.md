# @byarcadia-app/foundation-website

Open-source building blocks for the websites of byArcadia's iOS apps: Astro, static output,
Cloudflare Pages. A site installs one Package and gets its Locales, the head and SEO, `llms.txt`,
Markdown twins, structured data, Guides with RSS and the Legal pages, then gives it its own look and
copy.

| unit                            | what it does                                                              |
| ------------------------------- | ------------------------------------------------------------------------- |
| `@byarcadia-app/website`        | the Astro integration and the skills that drive a site                    |
| `@byarcadia-app/create-website` | starts a new site: [the start command](packages/create-website/README.md) |

The Packages are extracted from the [Daylight Arc website](https://github.com/byarcadia-app/daylight-arc-website).
Apps on Expo get their building blocks from [`byarcadia-app/foundation`](https://github.com/byarcadia-app/foundation).

## Development

Node 24.11 or later and pnpm 12:

```sh
pnpm install
pnpm check
```

`pnpm check` is the Gate that CI runs on every pull request: lint, format, type check, the tests
against the fixture Consumer Site's built output, and the build, then the Checks on the docs and
workflows. A change a Consumer Site can observe gets a changeset (`pnpm changeset`); [the release
notes](.changeset/README.md) say how a changeset becomes a version pull request and a publish.
[`AGENTS.md`](AGENTS.md) lists every command.

## License

[MIT](LICENSE)
