# Changesets

Run `bun changeset` in a PR to describe a change to pubmatter and pick a version bump (patch, minor or major).

When changesets land on `main`, the Release workflow opens a "Version Packages" PR. It bumps `package.json`, `typst.toml` and the README's `@preview/pubmatter:x.y.z` import, and writes `CHANGELOG.md`. Merging that PR tags `vX.Y.Z`, creates a GitHub release, and submits the package to [typst/packages](https://github.com/typst/packages).
