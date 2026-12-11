# Changesets

Each Package is versioned on its own. A change a Consumer Site can observe gets a changeset: run
`pnpm changeset`, pick the Packages and the bump, and describe the change for the changelog. Releases
are `0.x`, so a breaking change bumps the minor and its changeset opens with a bold **Breaking:**
paragraph. The conventions come from Foundation's
[`releasing.md`](https://github.com/byarcadia-app/foundation/blob/main/docs/contributing/releasing.md).

## The release

`.github/workflows/release.yaml` runs on a push to `main` that touches `.changeset/` or the
`package.json` of a Package:

1. Pending changesets open or update the `chore(release): version packages` pull request. It bumps
   versions and writes the changelogs, then `oxfmt` formats them. GitHub does not run the Gate on it,
   because `GITHUB_TOKEN` opened it.
2. Merging it leaves a version that npm does not have yet. The workflow runs `pnpm check`, packs
   every Package that is not private and publishes it with public access through
   [trusted publishing](#trusted-publishing), then creates a git tag and a GitHub release for each. A
   private Package is versioned and never packed.

`@byarcadia-app/website` and `@byarcadia-app/create-website` release in a fixed group.
`workflow_dispatch` starts the same run without a push, such as again after a publish that failed.
`pnpm changeset publish-plan` after `pnpm build` shows what the next release publishes, without
publishing. A Package ships what its `files` entry lists; `pnpm pack --dry-run` in the Package shows
it.

## Trusted publishing

The release holds no npm token. Each Package has a trusted publisher in its settings on npmjs.com:
GitHub Actions, organization `byarcadia-app`, repository `foundation-website`, workflow
`release.yaml`, allowed to run `npm publish` and `npm stage publish`. Only the `publish` job has
`id-token: write`. `changeset publish` runs `pnpm publish` on each tarball, and pnpm exchanges the
job's OIDC token for a short-lived npm token scoped to that Package. The repository is public, so
each version carries provenance.

A Consumer Site installs with `trustPolicy: no-downgrade`, which rejects a version whose trust
evidence is weaker than an earlier version's. A version published with a token after one published
through the trusted publisher would fail a site's install, so a release never falls back to a token.

## The first publish

npm sets a trusted publisher only on a package it already has
([`npm trust`](https://docs.npmjs.com/cli/v11/commands/npm-trust/)). A new Package that is not
`private` therefore needs the developer before a version pull request that releases it merges: they
publish its first version from their own npm account, then add its trusted publisher as above. Until
then the release cannot publish it; from then on, the workflow releases it.
