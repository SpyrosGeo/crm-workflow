// Blocks Claude's Edit and Write on a ticket branch until docs/plans/<KEY>.md is approved.
// shortcut: does not see file changes made through a shell; CI and human review cover those.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

function block(message) {
  console.error(message);
  process.exit(2);
}

let file;
try {
  file = JSON.parse(readFileSync(0, 'utf8')).tool_input.file_path;
} catch {}
if (typeof file !== 'string' || !path.isAbsolute(file)) {
  block('The crm plugin could not read the file path of this edit.');
}

// The file's folder may not exist yet, so ask git from the nearest one that does.
file = path.normalize(file);
let dir = path.dirname(file);
while (!statSync(dir, { throwIfNoEntry: false })?.isDirectory() && dir !== path.dirname(dir)) {
  dir = path.dirname(dir);
}

const git = (...args) =>
  execFileSync('git', args, { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();

let root;
try {
  root = git('rev-parse', '--show-toplevel');
} catch (error) {
  if (error.code === 'ENOENT') block('The crm plugin could not run git to check plan approval.');
  process.exit(0); // not in a git repository
}

const key = git('branch', '--show-current').match(/(?<![A-Za-z0-9])[A-Z][A-Z0-9_]+-\d+(?!\d)/)?.[0];
if (!key) process.exit(0);

const inRepo = git('rev-parse', '--show-prefix') + path.relative(dir, file).replaceAll('\\', '/');
if (/^docs\/plans\/.*\.md$/.test(inRepo)) process.exit(0);

const plan = path.join(root, 'docs', 'plans', `${key}.md`);
if (!existsSync(plan)) {
  block(`Blocked: ${key} has no plan in this repo. Run /crm:ticket ${key}, then /crm:plan ${key}. Do not work around this through a shell.`);
}
if (!/^Status: approved\s*$/m.test(readFileSync(plan, 'utf8'))) {
  block(`Blocked: the plan for ${key} is not approved. The user must approve it through /crm:plan ${key}. Do not change the status yourself or work around this through a shell.`);
}
