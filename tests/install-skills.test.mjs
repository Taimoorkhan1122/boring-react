import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { installSkills } from '../scripts/install-skills.mjs';

test('installer copies core skill package including references', () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'react-skills-'));
  try {
    const installed = installSkills({ target: temp, bundle: 'core' });
    assert.equal(installed.length, 3);
    assert.ok(fs.existsSync(path.join(temp, 'react-production-engineering', 'SKILL.md')));
    assert.ok(fs.existsSync(path.join(temp, 'react-production-engineering', 'references', 'react-rules.md')));
    assert.equal(fs.existsSync(path.join(temp, 'react-motion-engineering')), false);
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
});
