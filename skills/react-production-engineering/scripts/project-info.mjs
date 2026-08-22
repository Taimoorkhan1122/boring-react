import fs from 'node:fs';
import path from 'node:path';

export function exists(root, relative) {
  return fs.existsSync(path.join(root, relative));
}

export function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
}

function depVersion(pkg, name) {
  return pkg?.dependencies?.[name] ?? pkg?.devDependencies?.[name] ?? pkg?.peerDependencies?.[name] ?? null;
}

function hasDep(pkg, name) {
  return Boolean(depVersion(pkg, name));
}

function detectWorkspace(root, pkg) {
  if (pkg?.workspaces) return 'package-json';
  if (exists(root, 'pnpm-workspace.yaml')) return 'pnpm';
  if (exists(root, 'turbo.json')) return 'turbo';
  if (exists(root, 'nx.json')) return 'nx';
  return null;
}

export function detectPackageManager(root, pkg = null) {
  const packageJson = pkg ?? readJson(path.join(root, 'package.json')) ?? {};
  const declared = packageJson.packageManager;
  if (typeof declared === 'string' && declared.includes('@')) return declared.split('@')[0];
  if (exists(root, 'pnpm-lock.yaml')) return 'pnpm';
  if (exists(root, 'yarn.lock')) return 'yarn';
  if (exists(root, 'bun.lockb') || exists(root, 'bun.lock')) return 'bun';
  if (exists(root, 'package-lock.json') || exists(root, 'npm-shrinkwrap.json')) return 'npm';
  return 'npm';
}

export function detectProject(rootInput = process.cwd()) {
  const root = path.resolve(rootInput);
  const packagePath = path.join(root, 'package.json');
  const pkg = readJson(packagePath);

  if (!pkg) {
    return {
      root,
      validNodeProject: false,
      framework: 'unknown',
      router: null,
      reactVersion: null,
      typescript: exists(root, 'tsconfig.json'),
      packageManager: detectPackageManager(root, {}),
      monorepo: null,
      styling: [],
      testing: { unit: null, component: null, e2e: null, accessibility: null },
      state: [],
      forms: [],
      scripts: {},
      warnings: ['package.json not found or invalid']
    };
  }

  const framework = hasDep(pkg, 'next')
    ? 'nextjs'
    : hasDep(pkg, 'vite') || Object.values(pkg.scripts ?? {}).some((v) => /\bvite\b/.test(String(v)))
      ? 'vite'
      : hasDep(pkg, 'react')
        ? 'react'
        : 'unknown';

  let router = null;
  if (framework === 'nextjs') {
    const hasApp = exists(root, 'app') || exists(root, 'src/app');
    const hasPages = exists(root, 'pages') || exists(root, 'src/pages');
    router = hasApp && hasPages ? 'mixed' : hasApp ? 'app' : hasPages ? 'pages' : 'unknown';
  } else if (hasDep(pkg, 'react-router') || hasDep(pkg, 'react-router-dom')) {
    router = 'react-router';
  }

  const styling = [];
  if (hasDep(pkg, 'tailwindcss') || exists(root, 'tailwind.config.js') || exists(root, 'tailwind.config.ts') || exists(root, 'tailwind.config.mjs')) styling.push('tailwind');
  if (exists(root, 'components.json')) styling.push('shadcn');
  if (hasDep(pkg, 'styled-components')) styling.push('styled-components');
  if (hasDep(pkg, '@emotion/react') || hasDep(pkg, '@emotion/styled')) styling.push('emotion');
  if (hasDep(pkg, 'sass')) styling.push('sass');

  const testing = {
    unit: hasDep(pkg, 'vitest') ? 'vitest' : hasDep(pkg, 'jest') ? 'jest' : null,
    component: hasDep(pkg, '@testing-library/react') ? 'testing-library' : null,
    e2e: hasDep(pkg, '@playwright/test') || hasDep(pkg, 'playwright') ? 'playwright' : hasDep(pkg, 'cypress') ? 'cypress' : null,
    accessibility: hasDep(pkg, '@axe-core/playwright') || hasDep(pkg, 'axe-core') || hasDep(pkg, 'jest-axe') ? 'axe' : null
  };

  const state = [];
  if (hasDep(pkg, '@tanstack/react-query')) state.push('tanstack-query');
  if (hasDep(pkg, 'zustand')) state.push('zustand');
  if (hasDep(pkg, '@reduxjs/toolkit') || hasDep(pkg, 'redux')) state.push('redux');
  if (hasDep(pkg, 'xstate')) state.push('xstate');
  if (hasDep(pkg, 'jotai')) state.push('jotai');

  const forms = [];
  if (hasDep(pkg, 'react-hook-form')) forms.push('react-hook-form');
  if (hasDep(pkg, 'formik')) forms.push('formik');
  if (hasDep(pkg, 'zod')) forms.push('zod');
  if (hasDep(pkg, 'yup')) forms.push('yup');

  const warnings = [];
  if (!hasDep(pkg, 'react') && !hasDep(pkg, 'next')) warnings.push('React dependency not detected');
  if (framework === 'nextjs' && router === 'mixed') warnings.push('Both App Router and Pages Router directories detected');
  if (!exists(root, 'tsconfig.json')) warnings.push('TypeScript configuration not detected');

  return {
    root,
    validNodeProject: true,
    name: pkg.name ?? path.basename(root),
    framework,
    router,
    reactVersion: depVersion(pkg, 'react') ?? depVersion(pkg, 'next') ?? null,
    nextVersion: depVersion(pkg, 'next'),
    viteVersion: depVersion(pkg, 'vite'),
    typescript: hasDep(pkg, 'typescript') || exists(root, 'tsconfig.json'),
    packageManager: detectPackageManager(root, pkg),
    monorepo: detectWorkspace(root, pkg),
    styling,
    testing,
    state,
    forms,
    scripts: pkg.scripts ?? {},
    warnings
  };
}
