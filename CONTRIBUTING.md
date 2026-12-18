# Contributing

## Development

Edit `pubmatter.typ` (and `validate-frontmatter.typ`). Check your change by compiling the tests and docs with Typst:

```bash
typst compile --root . tests/test-corresponding-author.typ
typst compile --root . docs.typ
```

The files in `tests/` use `#assert`, so a wrong result stops the compile. CI compiles the package, the tests, the docs, and a document that imports the package exactly as it would be submitted to typst/packages.

## Releasing

Releases use [changesets](https://github.com/changesets/changesets). Install the tooling with [bun](https://bun.sh), then add a changeset to any PR that changes the package:

```bash
bun install
bun changeset
```

When changesets land on `main`, the Release workflow opens a "Version Packages" PR. It bumps the version in `package.json`, `typst.toml` and the README's `@preview/pubmatter:x.y.z` import, and adds the notes to `CHANGELOG.md`. Merging it:

1. tags `vX.Y.Z` and creates a GitHub release,
2. pushes the package to a `pubmatter-X.Y.Z` branch on the `TYPST_PACKAGES_FORK` fork of [typst/packages](https://github.com/typst/packages), using the `TYPST_PACKAGES_TOKEN` secret, with README links pinned to the release commit. It opens the typst/packages PR when the token allows it; otherwise the job summary links to the PR to open.
