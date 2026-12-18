// Copy the changesets-managed version in package.json into typst.toml and the
// README's import line, so the Typst package stays in step.
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const { version } = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

const toml = path.join(root, 'typst.toml');
fs.writeFileSync(
  toml,
  fs.readFileSync(toml, 'utf8').replace(/^version = ".*"$/m, `version = "${version}"`),
);

const readme = path.join(root, 'README.md');
fs.writeFileSync(
  readme,
  fs
    .readFileSync(readme, 'utf8')
    .replace(/@preview\/pubmatter:\d+\.\d+\.\d+/g, `@preview/pubmatter:${version}`),
);

console.log(`typst.toml -> ${version}`);
