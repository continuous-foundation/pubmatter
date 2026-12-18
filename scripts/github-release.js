// Push the vX.Y.Z tag and create a GitHub release for the current version, if it has none.
// changesets v3 tags the release locally but neither pushes the tag nor tells
// changesets/action about it, so the Release workflow runs this after publishing.
//
//   bun ./scripts/github-release.js [--dry-run] [commit]
//
// Without a commit it only releases a tag that exists, locally (made by `changeset publish`
// in this run) or on origin, so a push to main that released nothing tags nothing.
// With a commit, a missing tag is made there: use that to backfill a release by hand.
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const commit = args.find((arg) => !arg.startsWith('--'));

function run(cmd, cmdArgs, options = {}) {
  return (execFileSync(cmd, cmdArgs, { cwd: root, encoding: 'utf8', ...options }) ?? '').trim();
}

function succeeds(cmd, cmdArgs) {
  try {
    execFileSync(cmd, cmdArgs, { cwd: root, stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

// The "## <version>" section of the changesets changelog, without its heading
function releaseNotes(version) {
  const file = path.join(root, 'CHANGELOG.md');
  if (!fs.existsSync(file)) return '';
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  const start = lines.findIndex((line) => line.trim() === `## ${version}`);
  if (start === -1) return '';
  const end = lines.findIndex((line, i) => i > start && line.startsWith('## '));
  return lines
    .slice(start + 1, end === -1 ? undefined : end)
    .join('\n')
    .trim();
}

const { version } = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const tag = `v${version}`;
const sha = commit && run('git', ['rev-parse', `${commit}^{commit}`]);

if (succeeds('gh', ['release', 'view', tag])) {
  console.log(`${tag}: release exists`);
  process.exit(0);
}
const local = succeeds('git', ['rev-parse', '--verify', '--quiet', `refs/tags/${tag}`]);
const remote = !!run('git', ['ls-remote', '--tags', 'origin', `refs/tags/${tag}`]);
if (!local && !remote && !sha) {
  console.log(`${tag}: no tag and no commit given, skipping`);
  process.exit(0);
}
const notes = releaseNotes(version) || `Released pubmatter ${version}.`;
if (dryRun) {
  const where = remote ? 'existing tag' : local ? 'local tag' : `new tag on ${sha.slice(0, 7)}`;
  console.log(`${tag}: would release ${where} with notes:\n${notes}`);
  process.exit(0);
}
if (!remote) {
  if (!local) run('git', ['tag', tag, sha]);
  run('git', ['push', 'origin', `refs/tags/${tag}`], { stdio: 'inherit' });
}
run('gh', ['release', 'create', tag, '--verify-tag', '--title', tag, '--notes-file', '-'], {
  input: notes,
});
console.log(`${tag}: released`);
