import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { detectProject } from '../scripts/lib/project-info.mjs';
import { buildGatePlan } from '../scripts/quality-gate.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const fixtures = path.resolve(here, '../evals/fixtures');

test('quality gate selects only declared scripts', () => {
  const info = detectProject(path.join(fixtures, 'vite-react'));
  const plan = buildGatePlan(info);
  const mapped = Object.fromEntries(plan.map((x) => [x.name, x.script]));
  assert.equal(mapped.typecheck, 'typecheck');
  assert.equal(mapped.lint, 'lint');
  assert.equal(mapped.tests, 'test:unit');
  assert.equal(mapped.build, 'build');
  assert.equal(mapped.e2e, null);
});

test('quality gate can omit e2e stage', () => {
  const info = detectProject(path.join(fixtures, 'next-app-router'));
  const plan = buildGatePlan(info, { includeE2E: false });
  assert.equal(plan.some((x) => x.name === 'e2e'), false);
});
