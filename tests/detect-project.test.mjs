import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { detectProject } from '../scripts/lib/project-info.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const fixtures = path.resolve(here, '../evals/fixtures');

const fixture = (name) => path.join(fixtures, name);

test('detects Next.js App Router and pnpm stack', () => {
  const info = detectProject(fixture('next-app-router'));
  assert.equal(info.framework, 'nextjs');
  assert.equal(info.router, 'app');
  assert.equal(info.packageManager, 'pnpm');
  assert.equal(info.testing.unit, 'vitest');
  assert.equal(info.testing.component, 'testing-library');
  assert.equal(info.testing.e2e, 'playwright');
  assert.deepEqual(info.state, ['tanstack-query']);
});

test('detects Next.js Pages Router', () => {
  const info = detectProject(fixture('next-pages-router'));
  assert.equal(info.framework, 'nextjs');
  assert.equal(info.router, 'pages');
  assert.equal(info.testing.unit, 'jest');
});

test('detects Vite and React Router', () => {
  const info = detectProject(fixture('vite-react'));
  assert.equal(info.framework, 'vite');
  assert.equal(info.router, 'react-router');
  assert.equal(info.packageManager, 'npm');
});

test('detects shadcn, Tailwind, form and accessibility stack', () => {
  const info = detectProject(fixture('next-shadcn'));
  assert.deepEqual(info.styling, ['tailwind', 'shadcn']);
  assert.deepEqual(info.forms, ['react-hook-form', 'zod']);
  assert.equal(info.testing.accessibility, 'axe');
});

test('detects multiple state libraries without choosing architecture for user', () => {
  const info = detectProject(fixture('vite-state'));
  assert.deepEqual(info.state, ['tanstack-query', 'zustand', 'redux']);
  assert.equal(info.packageManager, 'yarn');
});

test('detects workspace/monorepo', () => {
  const info = detectProject(fixture('monorepo'));
  assert.equal(info.monorepo, 'package-json');
  assert.equal(info.packageManager, 'pnpm');
});
