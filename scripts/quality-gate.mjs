#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { detectProject } from './lib/project-info.mjs';

function parseArgs(argv) {
  const args = { target: process.cwd(), dryRun: false, includeE2E: true, json: false };
  for (const arg of argv) {
    if (arg === '--dry-run') args.dryRun = true;
    else if (arg === '--no-e2e') args.includeE2E = false;
    else if (arg === '--json') args.json = true;
    else if (!arg.startsWith('--')) args.target = arg;
  }
  return args;
}

function firstScript(scripts, candidates) {
  return candidates.find((name) => Object.prototype.hasOwnProperty.call(scripts, name)) ?? null;
}

function runnerFor(packageManager, script) {
  switch (packageManager) {
    case 'pnpm': return { command: 'pnpm', args: ['run', script] };
    case 'yarn': return { command: 'yarn', args: [script] };
    case 'bun': return { command: 'bun', args: ['run', script] };
    default: return { command: 'npm', args: ['run', script] };
  }
}

export function buildGatePlan(info, { includeE2E = true } = {}) {
  const scripts = info.scripts ?? {};
  const stages = [
    ['typecheck', ['typecheck', 'type-check', 'check:types', 'tsc']],
    ['lint', ['lint']],
    ['tests', ['test:unit', 'test:ci', 'test']],
    ['build', ['build']]
  ];
  if (includeE2E) stages.push(['e2e', ['test:e2e', 'e2e', 'test:playwright']]);

  return stages.map(([name, candidates]) => {
    const script = firstScript(scripts, candidates);
    return { name, script, status: script ? 'pending' : 'skipped' };
  });
}

export function runQualityGate(target, options = {}) {
  const info = detectProject(target);
  if (!info.validNodeProject) {
    return { ok: false, info, checks: [], error: 'Target is not a valid Node project with package.json' };
  }

  const checks = buildGatePlan(info, options);
  let ok = true;

  for (const check of checks) {
    if (!check.script) {
      check.reason = 'no matching package script';
      continue;
    }
    const runner = runnerFor(info.packageManager, check.script);
    check.command = [runner.command, ...runner.args].join(' ');
    if (options.dryRun) {
      check.status = 'planned';
      continue;
    }

    const started = Date.now();
    const result = spawnSync(runner.command, runner.args, {
      cwd: path.resolve(target),
      stdio: options.capture ? 'pipe' : 'inherit',
      encoding: 'utf8',
      env: { ...process.env, CI: process.env.CI ?? '1' }
    });
    check.durationMs = Date.now() - started;
    check.exitCode = result.status ?? 1;
    if (options.capture) {
      check.stdout = result.stdout ?? '';
      check.stderr = result.stderr ?? '';
    }
    check.status = check.exitCode === 0 ? 'passed' : 'failed';
    if (check.status === 'failed') {
      ok = false;
      if (!options.continueOnFailure) break;
    }
  }

  return { ok, info, checks };
}

function render(result) {
  console.log('React Production Quality Gate\n');
  console.log(`Project: ${result.info.name ?? result.info.root}`);
  console.log(`Framework: ${result.info.framework}${result.info.router ? ` (${result.info.router})` : ''}`);
  console.log(`Package manager: ${result.info.packageManager}`);
  console.log(`TypeScript: ${result.info.typescript ? 'yes' : 'no'}\n`);

  for (const check of result.checks) {
    const mark = check.status === 'passed' ? '✓' : check.status === 'failed' ? '✗' : check.status === 'planned' ? '→' : '○';
    const detail = check.script ? `${check.script}${check.durationMs != null ? ` (${(check.durationMs / 1000).toFixed(1)}s)` : ''}` : check.reason;
    console.log(`${mark} ${check.name.padEnd(10)} ${detail}`);
  }
  const plannedOnly = result.checks.some((check) => check.status === 'planned') && !result.checks.some((check) => ['passed', 'failed'].includes(check.status));
  console.log(`\nResult: ${plannedOnly ? 'PLAN' : result.ok ? 'PASS' : 'FAIL'}`);
}

export async function main(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  const result = runQualityGate(args.target, { dryRun: args.dryRun, includeE2E: args.includeE2E });
  if (args.json) console.log(JSON.stringify(result, null, 2));
  else render(result);
  if (!result.ok) process.exitCode = 1;
  return result;
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
