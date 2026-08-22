import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateSkills } from '../scripts/validate-skills.mjs';
import { validateEvals } from '../scripts/validate-evals.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');

test('published skills validate', () => {
  const result = validateSkills(path.join(root, 'skills'));
  assert.deepEqual(result.errors, []);
  assert.equal(result.skillCount, 4);
});

test('behavioral eval definitions validate', () => {
  const result = validateEvals(path.join(root, 'evals/cases'));
  assert.deepEqual(result.errors, []);
  assert.ok(result.caseCount >= 8);
});
