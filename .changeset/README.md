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
   every Package that is not private and publishes it with public access, then creates a git tag and a
   GitHub release for each. A private Package is versioned and never packed.

`pnpm changeset publish-plan` after `pnpm build` shows what the next release publishes, without
publishing.

## The first publish

`@byarcadia-app/website` and `@byarcadia-app/create-website` are not `private`. A push to `main` with pending changesets only opens or
updates the version pull request, and merging that pull request publishes the `0.x` version of both, which release in a fixed group. The first
publish needs the developer:

1. On npmjs.com, create a granular access token with read and write on the `@byarcadia-app` scope and
   "Bypass two-factor authentication" checked. Save it with
   `gh secret set NPM_TOKEN --repo byarcadia-app/foundation-website`. The organization's `NPM_TOKEN`
   reaches the repository too, and a repository secret of the same name overrides it. Without either,
   the run ends with a notice and publishes nothing.
2. Merge the version pull request. The workflow then publishes the version npm does not have.
   `workflow_dispatch` starts the same run without a push. A Package ships what its `files` entry lists;
   `pnpm pack --dry-run` in the Package shows it.
3. Switch to trusted publishing once the Package exists on npm: add a trusted publisher in its npm
   settings (GitHub Actions, organization `byarcadia-app`, repository `foundation-website`, workflow
   `release.yaml`), add `id-token: write` to the `publish` job, remove `NODE_AUTH_TOKEN`, `registry-url`
   and the token check from the workflow, release once, then delete the secret and revoke the token.

An npm write token lives at most 90 days: rotate it before it expires until step 3 is done.
