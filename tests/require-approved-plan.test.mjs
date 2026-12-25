import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const hook = fileURLToPath(new URL('../hooks/require-approved-plan.mjs', import.meta.url));
const repo = mkdtempSync(path.join(tmpdir(), 'crm hook '));
after(() => rmSync(repo, { recursive: true, force: true }));
execFileSync('git', ['init', '-q', repo]);
mkdirSync(path.join(repo, 'src'));

const ALLOW = 0, BLOCK = 2;
const code = path.join(repo, 'src', 'a.ts');
const planFile = path.join(repo, 'docs', 'plans', 'CRM-12.md');
const runHook = (input) => spawnSync(process.execPath, [hook], { input }).status;
const edit = (file) => runHook(JSON.stringify({ tool_input: { file_path: file } }));
const branch = (name) => execFileSync('git', ['symbolic-ref', 'HEAD', `refs/heads/${name}`], { cwd: repo });
const plan = (status, eol = '\n') => {
  mkdirSync(path.dirname(planFile), { recursive: true });
  writeFileSync(planFile, ['# x', '', `Status: ${status}`, '', '## Requirements', ''].join(eol));
};

test('plan approval gate', () => {
  branch('main');
  assert.equal(edit(code), ALLOW, 'branch without a ticket key');
  branch('feature/CRM-12-search');
  assert.equal(edit(code), BLOCK, 'missing plan');
  assert.equal(edit(planFile), ALLOW, 'plan can be written before its folder exists');
  plan('draft');
  assert.equal(edit(code), BLOCK, 'draft plan');
  assert.equal(edit(path.join(repo, 'src', 'new dir', 'a.ts')), BLOCK, 'draft plan, new folder');
  assert.equal(edit(`${repo}/docs/plans/../../src/a.md`), BLOCK, 'path through the plan folder');
  assert.equal(edit(planFile), ALLOW, 'plan stays editable');
  assert.equal(edit(path.join(tmpdir(), 'outside.txt')), ALLOW, 'file outside the repo');
  plan('approved later');
  assert.equal(edit(code), BLOCK, 'status must be exactly approved');
  plan('approved', '\r\n');
  assert.equal(edit(code), ALLOW, 'approved plan with Windows line endings');
  plan('approved');
  assert.equal(edit(code), ALLOW, 'approved plan');
  branch('worktree-CRM-12');
  assert.equal(edit(code), ALLOW, 'worktree branch finds the same plan');
  branch('feature/CRM-123-other');
  assert.equal(edit(code), BLOCK, "another ticket's plan does not count");
  assert.equal(runHook('not json'), BLOCK, 'unreadable input');
});
