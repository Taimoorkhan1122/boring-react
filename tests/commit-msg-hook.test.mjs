import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const hook = path.resolve(here, '../.githooks/commit-msg');

function runHook(subject) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'commit-msg-'));
  const file = path.join(dir, 'COMMIT_EDITMSG');
  fs.writeFileSync(file, `${subject}\n`);
  const result = spawnSync('sh', [hook, file], { encoding: 'utf8' });
  fs.rmSync(dir, { recursive: true, force: true });
  return result;
}

test('commit-msg hook accepts conventional subjects', () => {
  for (const subject of [
    'feat: add a skill',
    'fix(eval-dashboard): reject cross-origin requests',
    'docs!: drop the legacy installation path',
    'chore(deps): bump node in CI'
  ]) {
    assert.equal(runHook(subject).status, 0, `expected accepted: ${subject}`);
  }
});

test('commit-msg hook rejects unconventional subjects', () => {
  for (const subject of ['update stuff', 'Feat: capitalized type', 'feat add colon-less subject', 'wip']) {
    assert.equal(runHook(subject).status, 1, `expected rejected: ${subject}`);
  }
});

test('commit-msg hook allows merge, revert and fixup subjects', () => {
  for (const subject of ['Merge branch main into topic', 'Revert "feat: add a skill"', 'fixup! feat: add a skill']) {
    assert.equal(runHook(subject).status, 0, `expected accepted: ${subject}`);
  }
});

test('commit-msg hook rejects an overlong subject', () => {
  const result = runHook(`feat: ${'x'.repeat(80)}`);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /72 or fewer/);
});
