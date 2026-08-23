import crypto from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, '../..');
const casesDir = path.join(repoRoot, 'evals/cases');
const resultsRoot = path.join(repoRoot, '.eval-results');

export function hashCase(testCase) {
  const hash = crypto.createHash('sha256');
  hash.update(testCase.id || '');
  hash.update(testCase.prompt || '');
  hash.update(testCase.reason || '');
  hash.update(testCase.skill || '');
  hash.update(testCase.category || '');
  hash.update(JSON.stringify(testCase.rubric || []));
  return hash.digest('hex').slice(0, 10);
}

export function hashSkill(skillName, isBaseline = false) {
  if (isBaseline || !skillName) return 'baseline';
  const skillDir = path.join(repoRoot, 'skills', skillName);
  if (!fs.existsSync(skillDir)) return 'missing';

  const hash = crypto.createHash('sha256');
  const walk = (dir) => {
    const entries = fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.isFile()) {
        const relPath = path.relative(skillDir, full);
        hash.update(relPath);
        hash.update(fs.readFileSync(full));
      }
    }
  };
  walk(skillDir);
  return hash.digest('hex').slice(0, 10);
}

export function computeEvalFingerprint(testCase, { baseline = false } = {}) {
  const cHash = hashCase(testCase);
  const sHash = hashSkill(testCase.skill, baseline);
  const hash = crypto.createHash('sha256');
  hash.update(`case:${cHash};skill:${sHash};variant:${baseline ? 'baseline' : 'skill'}`);
  return {
    evalFingerprint: hash.digest('hex').slice(0, 10),
    caseHash: cHash,
    skillHash: sHash
  };
}

function loadCases() {
  return fs.readdirSync(casesDir)
    .filter((name) => name.endsWith('.json'))
    .map((name) => JSON.parse(fs.readFileSync(path.join(casesDir, name), 'utf8')))
    .sort((a, b) => a.id.localeCompare(b.id));
}

function getGitMeta() {
  try {
    const log = spawnSync('git', ['log', '-1', '--format=%h%x09%H%x09%cI%x09%s'], {
      cwd: repoRoot,
      encoding: 'utf8'
    });
    if (log.status !== 0 || !log.stdout.trim()) return null;
    const [shortCommit, fullCommit, commitDate, commitMsg] = log.stdout.trim().split('\t');
    const branchRes = spawnSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], {
      cwd: repoRoot,
      encoding: 'utf8'
    });
    const branch = branchRes.status === 0 ? branchRes.stdout.trim() : null;
    const statusRes = spawnSync('git', ['status', '--porcelain'], {
      cwd: repoRoot,
      encoding: 'utf8'
    });
    const dirty = statusRes.status === 0 && Boolean(statusRes.stdout.trim());
    return {
      commit: shortCommit,
      commitHash: fullCommit,
      commitDate,
      commitMsg,
      branch,
      dirty
    };
  } catch {
    return null;
  }
}

export function getSystemConcurrencyLimit(requested = 'auto', osModule = os) {
  const cpus = (osModule.cpus && osModule.cpus()?.length) || 2;
  const totalMemMb = (osModule.totalmem && osModule.totalmem() / (1024 * 1024)) || 8192;

  // On modern operating systems (especially macOS), os.freemem() only accounts for completely unallocated
  // pages and ignores reclaimable unified cache buffers. We base worker limits on total RAM capacity + CPU cores.
  const ramWorkerCapacity = totalMemMb >= 16384 ? 8 : totalMemMb >= 8192 ? 6 : totalMemMb >= 4096 ? 4 : 2;
  const cpuWorkerCapacity = Math.max(1, Math.min(8, cpus));
  const systemSafeLimit = Math.max(1, Math.min(cpuWorkerCapacity, ramWorkerCapacity));

  if (requested === 'auto' || requested === undefined || requested === null || requested === '') {
    return Math.max(1, Math.min(4, Math.max(1, Math.min(Math.floor(cpus / 2) || 2, systemSafeLimit))));
  }
  const maxRequested = Number(requested);
  if (!Number.isFinite(maxRequested) || maxRequested < 1) return 1;

  // Selected limit is an upper ceiling clamped only by hardware capacity
  return Math.max(1, Math.min(maxRequested, systemSafeLimit));
}

export async function asyncPool(maxLimit, array, iteratorFn, limitFn = getSystemConcurrencyLimit) {
  const ret = [];
  const executing = new Set();
  for (const item of array) {
    const currentLimit = limitFn(maxLimit);
    while (executing.size >= currentLimit && executing.size > 0) {
      await Promise.race(executing);
    }

    const p = Promise.resolve().then(() => iteratorFn(item));
    ret.push(p);
    executing.add(p);
    const clean = () => executing.delete(p);
    p.then(clean, clean);
  }
  return Promise.all(ret);
}

function parseArgs(argv) {
  const result = {
    agent: 'dry-run',
    caseId: null,
    all: false,
    list: false,
    command: null,
    model: null,
    baseline: false,
    cwd: null,
    timeoutMs: 180000,
    skipPassed: false,
    onlyMissing: false,
    force: false,
    concurrency: 1
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];

    if (arg === '--agent') result.agent = argv[++i];
    else if (arg === '--case') result.caseId = argv[++i];
    else if (arg === '--all') result.all = true;
    else if (arg === '--list') result.list = true;
    else if (arg === '--command') result.command = argv[++i];
    else if (arg === '--model') result.model = argv[++i];
    else if (arg === '--baseline') result.baseline = true;
    else if (arg === '--cwd') result.cwd = argv[++i];
    else if (arg === '--timeout-ms') result.timeoutMs = Number(argv[++i]);
    else if (arg === '--concurrency' || arg === '-j') result.concurrency = argv[++i];
    else if (arg === '--skip-passed' || arg === '--only-missing') result.skipPassed = true;
    else if (arg === '--force') result.force = true;
  }

  return result;
}

export function buildPrompt(testCase, { baseline = false } = {}) {
  if (baseline) {
    // Baseline variant: identical user task, no skill activation. This is the
    // control arm for the with-skill vs without-skill scoreboard.
    return [
      'Solve the user request as a production engineer.',
      'Respond directly with your engineering recommendation, analysis, and complete code solution.',
      'Do not scaffold a new project, run npm install, execute background build tools or compilers, or create boilerplate build/config files from scratch.',
      '',
      'USER TASK:',
      testCase.prompt
    ].join('\n');
  }

  return [
    `Use the repository skill at skills/${testCase.skill}/SKILL.md for this task.`,
    'Read the skill before responding and load only references that are relevant to the task.',
    'Solve the user request as a production engineer. Do not recite or summarize the skill unless needed to explain a decision.',
    'Respond directly with your engineering recommendation, analysis, and complete code solution.',
    'Do not scaffold a new project, run npm install, execute background build tools or compilers, or create boilerplate build/config files from scratch.',
    '',
    'USER TASK:',
    testCase.prompt
  ].join('\n');
}

const DEFAULT_MODELS = {
  opencode: 'opencode/big-pickle',
  claude: 'claude-haiku-4-5',
  codex: 'gpt-5.6-luna',
  antigravity: 'gemini-3.7-flash-low',
  agy: 'gemini-3.7-flash-low'
};

function resolveModel(agent, explicitModel) {
  let model = explicitModel || DEFAULT_MODELS[agent] || null;
  if (agent === 'opencode' && model && !model.includes('/')) {
    model = `opencode/${model}`;
  }
  return model;
}

export function setupBaselineEnvironment(cwd, baseEnv = process.env) {
  const env = { ...baseEnv };
  const sandboxHome = fs.mkdtempSync(path.join(os.tmpdir(), 'boring-react-sandbox-'));
  try {
    fs.mkdirSync(path.join(sandboxHome, 'config'), { recursive: true });
    fs.mkdirSync(path.join(sandboxHome, 'data'), { recursive: true });
    fs.mkdirSync(path.join(sandboxHome, 'state'), { recursive: true });
    fs.mkdirSync(path.join(sandboxHome, 'cache'), { recursive: true });
    fs.mkdirSync(path.join(sandboxHome, 'home'), { recursive: true });
  } catch {}

  // XDG Base Directory Isolation: isolates OpenCode, CLI tools, and plugins from host ~/.config and ~/.local
  env.XDG_CONFIG_HOME = path.join(sandboxHome, 'config');
  env.XDG_DATA_HOME = path.join(sandboxHome, 'data');
  env.XDG_STATE_HOME = path.join(sandboxHome, 'state');
  env.XDG_CACHE_HOME = path.join(sandboxHome, 'cache');

  // HOME isolation: prevents agents from discovering ~/.opencode, ~/.claude, ~/.config/opencode, etc.
  // Some agents traverse HOME to find project configs and session history.
  env.HOME = path.join(sandboxHome, 'home');

  // Strip host agent customization roots
  delete env.CLAUDE_CONFIG_DIR;
  delete env.CODEX_CONFIG_DIR;
  delete env.GEMINI_CONFIG_DIR;
  delete env.ANTIGRAVITY_CONFIG_DIR;
  delete env.OPENCODE_CONFIG_DIR;

  // Prevent leaking the host repo path through environment variables.
  // Agents like OpenCode use PWD or OLDPWD to discover parent directories.
  env.PWD = cwd;
  delete env.OLDPWD;

  // Safe mode flags for agent engines
  env.CLAUDE_CODE_SAFE_MODE = '1';

  return env;
}

export function resolveCommand(agent, override, prompt, options = {}) {
  if (override) {
    return { command: override, args: [], input: prompt };
  }

  const model = resolveModel(agent, options.model);
  const isBaseline = Boolean(options.baseline);
  const cwd = options.cwd || null;

  switch (agent) {
    case 'claude': {
      const args = ['-p', prompt, '--output-format', 'text', '--no-session-persistence'];
      if (isBaseline) {
        // Safe mode strips CLAUDE.md, MCP servers, hooks, and external plugins.
        // --tools "" disables tool calling so the model generates a pure baseline reasoning response.
        args.push('--safe-mode', '--tools', '');
      }
      if (model) {
        args.push('--model', model);
      }
      return { command: 'claude', args, input: null };
    }

    case 'codex': {
      const args = ['exec', '--skip-git-repo-check'];
      if (model) {
        args.push('--model', model);
      }
      args.push(prompt);
      return { command: 'codex', args, input: null };
    }

    case 'opencode': {
      const args = ['run'];
      if (isBaseline) {
        // Pure mode runs without external plugins or customizations
        args.push('--pure');
      }
      // --dir pins OpenCode's project root to the sandbox directory.
      // Without this, OpenCode traverses the filesystem to discover the nearest git repo
      // or .opencode/ directory, which leaks the host repo's skills, AGENTS.md, and eval cases.
      if (cwd) {
        args.push('--dir', cwd);
      }
      if (model) {
        args.push('--model', model);
      }
      args.push(prompt);
      return { command: 'opencode', args, input: null };
    }

    case 'antigravity':
    case 'agy': {
      const args = ['--print', prompt, '--output-format', 'text', '--dangerously-skip-permissions'];
      if (isBaseline) {
        // Disable slash commands and skill expansion in baseline
        args.push('--disable-slash-commands');
      }
      if (model) {
        args.push('--model', model);
      }
      return { command: 'agy', args, input: null };
    }

    default:
      throw new Error(
        `Unsupported live agent '${agent}'. Use claude, codex, opencode, antigravity (or agy), or dry-run.`
      );
  }
}

function displayCommand(agent, command) {
  if (agent === 'claude') {
    const modelArg = command.args.includes('--model') ? ` --model ${command.args[command.args.indexOf('--model') + 1]}` : '';
    return `claude -p <prompt> --output-format text${modelArg}`;
  }
  if (agent === 'codex') {
    const modelArg = command.args.includes('--model') ? ` --model ${command.args[command.args.indexOf('--model') + 1]}` : '';
    return `codex exec --skip-git-repo-check${modelArg} <prompt>`;
  }
  if (agent === 'opencode') {
    const modelArg = command.args.includes('--model') ? ` --model ${command.args[command.args.indexOf('--model') + 1]}` : '';
    return `opencode run${modelArg} <prompt>`;
  }
  if (agent === 'antigravity' || agent === 'agy') {
    const modelArg = command.args.includes('--model') ? ` --model ${command.args[command.args.indexOf('--model') + 1]}` : '';
    return `agy --print <prompt> --output-format text${modelArg}`;
  }

  return command.command;
}

// A baseline run must not see this repository: agent clients auto-load
// CLAUDE.md/AGENTS.md and can read skills/ from the working directory, which
// silently reintroduces the very guidance the control arm is meant to remove.
export function resolveCwd(args) {
  if (args.cwd) return path.resolve(args.cwd);
  if (!args.baseline) return repoRoot;

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'boring-react-baseline-'));
  return dir;
}

function findExistingPassingResult(testCaseId, agent, variant, { evalFingerprint, commit, model } = {}) {
  const outDir = path.join(resultsRoot, variant === 'baseline' ? `${agent}-baseline` : agent);
  if (!fs.existsSync(outDir)) return null;
  const files = fs.readdirSync(outDir).filter((f) => f.startsWith(`${testCaseId}-`) && f.endsWith('.json'));
  const targetModel = resolveModel(agent, model);

  for (const f of files.reverse()) {
    try {
      const data = JSON.parse(fs.readFileSync(path.join(outDir, f), 'utf8'));
      if (data.id === testCaseId && data.agent === agent && data.variant === variant) {
        if (targetModel && data.model && data.model !== targetModel) {
          continue;
        }
        const fingerprintMatches = evalFingerprint && data.evalFingerprint
          ? data.evalFingerprint === evalFingerprint
          : (commit ? (data.commit === commit || data.commitHash?.startsWith(commit)) : true);

        if (fingerprintMatches && data.exitCode === 0) {
          const latestJ = Array.isArray(data.judgments) && data.judgments.length ? data.judgments[data.judgments.length - 1] : null;
          if (!latestJ || latestJ.verdict?.pass !== false) {
            return { file: path.join(outDir, f), data, matchType: evalFingerprint && data.evalFingerprint === evalFingerprint ? 'fingerprint' : 'commit' };
          }
        }
      }
    } catch { }
  }
  return null;
}

function executeProcess(command, args, { cwd, input, timeoutMs, env = process.env } = {}) {
  return new Promise((resolve) => {
    const isPosix = process.platform !== 'win32';
    const child = spawn(command, args, {
      cwd,
      env,
      shell: false,
      detached: isPosix,
      stdio: ['pipe', 'pipe', 'pipe']
    });

    let stdout = '';
    let stderr = '';
    let timedOut = false;

    function killTree(signal = 'SIGTERM') {
      try {
        if (child.pid) {
          if (isPosix) {
            process.kill(-child.pid, signal);
          } else {
            child.kill(signal);
          }
        }
      } catch {}
    }

    const timer = setTimeout(() => {
      timedOut = true;
      killTree('SIGTERM');
      setTimeout(() => killTree('SIGKILL'), 1000).unref();
    }, timeoutMs);

    if (input) {
      child.stdin.write(input);
      child.stdin.end();
    } else {
      child.stdin.end();
    }

    child.stdout.on('data', (chunk) => {
      const text = chunk.toString();
      stdout += text;
      // Stream agent output live so parent processes (dashboard) can capture real-time logs
      process.stderr.write(chunk);
    });
    child.stderr.on('data', (chunk) => {
      const text = chunk.toString();
      stderr += text;
      process.stderr.write(chunk);
    });
    child.on('error', (error) => {
      clearTimeout(timer);
      killTree('SIGKILL');
      resolve({ status: null, signal: null, stdout, stderr, error, timedOut });
    });
    child.on('close', (status, signal) => {
      clearTimeout(timer);
      killTree('SIGKILL');
      resolve({ status, signal, stdout, stderr, error: null, timedOut });
    });
  });
}

async function runCase(testCase, args, gitMeta = getGitMeta()) {
  const variant = args.baseline ? 'baseline' : 'skill';
  const prompt = buildPrompt(testCase, { baseline: args.baseline });
  if (args.agent === 'dry-run') {
    console.log(`\n=== ${testCase.id} [${testCase.skill}] ===\n${prompt}\n`);
    return { status: 'dry-run', prompt };
  }

  const { evalFingerprint, caseHash, skillHash } = computeEvalFingerprint(testCase, { baseline: args.baseline });
  const cwd = resolveCwd(args);
  const command = resolveCommand(args.agent, args.command, prompt, { ...args, cwd });
  const startedAt = new Date().toISOString();
  const startedMs = Date.now();

  const env = args.baseline ? setupBaselineEnvironment(cwd, process.env) : { ...process.env };

  const result = await executeProcess(command.command, command.args, {
    cwd,
    input: command.input ?? undefined,
    timeoutMs: args.timeoutMs,
    env
  });

  const executionFailed = Boolean(result.error) || result.status !== 0;

  const record = {
    id: testCase.id,
    skill: testCase.skill,
    agent: args.agent,
    variant,
    model: resolveModel(args.agent, args.model),
    evalFingerprint,
    skillHash,
    caseHash,
    commit: gitMeta?.commit ?? null,
    commitHash: gitMeta?.commitHash ?? null,
    commitDate: gitMeta?.commitDate ?? null,
    commitMsg: gitMeta?.commitMsg ?? null,
    branch: gitMeta?.branch ?? null,
    dirty: gitMeta?.dirty ?? false,
    status: executionFailed ? 'execution-error' : 'completed',
    startedAt,
    durationMs: Date.now() - startedMs,
    command: displayCommand(args.agent, command),
    cwd: cwd === repoRoot ? '<repo>' : '<isolated-temp-dir>',
    exitCode: result.status,
    signal: result.signal,
    stdout: result.stdout ?? '',
    stderr: result.stderr ?? '',
    rubric: testCase.rubric,
    reason: testCase.reason
  };

  const outDir = path.join(resultsRoot, args.baseline ? `${args.agent}-baseline` : args.agent);
  fs.mkdirSync(outDir, { recursive: true });
  const stamp = startedAt.replace(/[:.]/g, '-');
  const outPath = path.join(outDir, `${testCase.id}-${stamp}.json`);
  fs.writeFileSync(outPath, `${JSON.stringify(record, null, 2)}\n`);
  console.log(`${testCase.id} [fp:${evalFingerprint}]: exit=${result.status ?? 'null'} -> ${path.relative(repoRoot, outPath)}`);
  if (result.stdout) console.log(result.stdout.trim());
  if (result.error) console.error(result.error.message);
  return record;
}

export async function main(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  const cases = loadCases();
  if (args.list) {
    for (const c of cases) {
      const fp = computeEvalFingerprint(c, { baseline: args.baseline });
      console.log(`${c.id}\t${c.skill}\t${c.category}\tfp:${fp.evalFingerprint}`);
    }
    return;
  }
  const selected = args.all ? cases : cases.filter((c) => c.id === args.caseId);
  if (!selected.length) {
    console.error('Select a case with --case <id>, use --all, or use --list.');
    process.exitCode = 2;
    return;
  }
  const gitMeta = getGitMeta();
  const variant = args.baseline ? 'baseline' : 'skill';
  const concurrency = getSystemConcurrencyLimit(args.concurrency);

  if (selected.length > 1 && concurrency > 1) {
    console.log(`Running ${selected.length} cases with concurrency=${concurrency} (agent: ${args.agent}, variant: ${variant})...`);
  }

  let completedCount = 0;
  await asyncPool(concurrency, selected, async (testCase) => {
    const { evalFingerprint } = computeEvalFingerprint(testCase, { baseline: args.baseline });
    if (!args.force && (args.skipPassed || args.onlyMissing)) {
      const existing = findExistingPassingResult(testCase.id, args.agent, variant, {
        evalFingerprint,
        commit: gitMeta?.commit,
        model: args.model
      });
      if (existing) {
        completedCount++;
        const reason = existing.matchType === 'fingerprint' ? `fingerprint ${evalFingerprint}` : `commit ${gitMeta?.commit || 'current'}`;
        console.log(`[${completedCount}/${selected.length}] ${testCase.id}: [SKIPPED] already passed for ${reason} -> ${path.relative(repoRoot, existing.file)}`);
        return;
      }
    }
    const rec = await runCase(testCase, args, gitMeta);
    completedCount++;
    return rec;
  });
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
