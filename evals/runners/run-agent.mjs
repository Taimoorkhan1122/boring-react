#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, '../..');
const casesDir = path.join(repoRoot, 'evals/cases');
const resultsRoot = path.join(repoRoot, '.eval-results');

function loadCases() {
  return fs.readdirSync(casesDir)
    .filter((name) => name.endsWith('.json'))
    .map((name) => JSON.parse(fs.readFileSync(path.join(casesDir, name), 'utf8')))
    .sort((a, b) => a.id.localeCompare(b.id));
}

function parseArgs(argv) {
  const result = { agent: 'dry-run', caseId: null, all: false, list: false, command: null, timeoutMs: 180000 };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--agent') result.agent = argv[++i];
    else if (arg === '--case') result.caseId = argv[++i];
    else if (arg === '--all') result.all = true;
    else if (arg === '--list') result.list = true;
    else if (arg === '--command') result.command = argv[++i];
    else if (arg === '--timeout-ms') result.timeoutMs = Number(argv[++i]);
  }
  return result;
}

function buildPrompt(testCase) {
  return [
    `Use the repository skill at skills/${testCase.skill}/SKILL.md for this task.`,
    'Read the skill before responding and load only references that are relevant to the task.',
    'Solve the user request as a production engineer. Do not recite or summarize the skill unless needed to explain a decision.',
    '',
    'USER TASK:',
    testCase.prompt
  ].join('\n');
}

function resolveCommand(agent, override, prompt) {
  if (override) {
    return { command: override, args: [], input: prompt };
  }
  if (agent === 'claude') {
    return { command: 'claude', args: ['-p', prompt, '--output-format', 'text'], input: null };
  }
  if (agent === 'codex') {
    return { command: 'codex', args: ['exec', '--skip-git-repo-check', prompt], input: null };
  }
  if (agent === 'opencode') {
    return { command: 'opencode', args: ['-p', prompt, '--output-format', 'text'], input: null };
  }
  throw new Error(`Unsupported live agent '${agent}'. Use claude, codex, or dry-run.`);
}

function runCase(testCase, args) {
  const prompt = buildPrompt(testCase);
  if (args.agent === 'dry-run') {
    console.log(`\n=== ${testCase.id} [${testCase.skill}] ===\n${prompt}\n`);
    return { status: 'dry-run', prompt };
  }

  const command = resolveCommand(args.agent, args.command, prompt);
  const startedAt = new Date().toISOString();
  const result = spawnSync(command.command, command.args, {
    cwd: repoRoot,
    input: command.input ?? undefined,
    encoding: 'utf8',
    timeout: args.timeoutMs,
    maxBuffer: 10 * 1024 * 1024,
    env: process.env
  });
  const record = {
    id: testCase.id,
    skill: testCase.skill,
    agent: args.agent,
    startedAt,
    command: [command.command, ...command.args.slice(0, 2)].join(' '),
    exitCode: result.status,
    signal: result.signal,
    stdout: result.stdout ?? '',
    stderr: result.stderr ?? '',
    rubric: testCase.rubric,
    reason: testCase.reason
  };

  const outDir = path.join(resultsRoot, args.agent);
  fs.mkdirSync(outDir, { recursive: true });
  const stamp = startedAt.replace(/[:.]/g, '-');
  const outPath = path.join(outDir, `${testCase.id}-${stamp}.json`);
  fs.writeFileSync(outPath, `${JSON.stringify(record, null, 2)}\n`);
  console.log(`${testCase.id}: exit=${result.status ?? 'null'} -> ${path.relative(repoRoot, outPath)}`);
  if (result.stdout) console.log(result.stdout.trim());
  if (result.error) console.error(result.error.message);
  return record;
}

export async function main(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  const cases = loadCases();
  if (args.list) {
    for (const c of cases) console.log(`${c.id}\t${c.skill}\t${c.category}`);
    return;
  }
  const selected = args.all ? cases : cases.filter((c) => c.id === args.caseId);
  if (!selected.length) {
    console.error('Select a case with --case <id>, use --all, or use --list.');
    process.exitCode = 2;
    return;
  }
  for (const testCase of selected) runCase(testCase, args);
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
