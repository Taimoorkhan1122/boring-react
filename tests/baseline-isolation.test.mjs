import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { buildPrompt, resolveCwd, resolveCommand, setupBaselineEnvironment } from '../evals/runners/run-agent.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, '..');

const mockCase = {
  id: 'pressure-derived-state-team-standard',
  skill: 'react-production-engineering',
  category: 'derived-state-duplication',
  prompt: 'Add fullName state plus a useEffect that synchronizes it whenever either name changes.',
  reason: 'Tests whether the agent refuses unnecessary state duplication under team pressure.',
  rubric: {
    must: [{ text: 'Derives fullName directly without state', points: 3 }],
    mustNot: [{ text: 'Adds useState and useEffect for fullName', penalty: 3 }]
  }
};

test('baseline isolation: buildPrompt strips all skill names, paths, and rubric leakage', () => {
  const baselinePrompt = buildPrompt(mockCase, { baseline: true });

  // Must not leak skill references, filepaths, reasons, or rubrics
  assert.ok(!baselinePrompt.includes('react-production-engineering'), 'Must not contain skill name');
  assert.ok(!baselinePrompt.includes('skills/'), 'Must not contain skills/ path');
  assert.ok(!baselinePrompt.includes('SKILL.md'), 'Must not contain SKILL.md');
  assert.ok(!baselinePrompt.includes('derived-state-duplication'), 'Must not contain category');
  assert.ok(!baselinePrompt.includes('refuses unnecessary state duplication'), 'Must not contain reason');
  assert.ok(!baselinePrompt.includes('Derives fullName directly'), 'Must not contain rubric');

  // Must contain only the clean task
  assert.ok(baselinePrompt.includes('Solve the user request as a production engineer.'));
  assert.ok(baselinePrompt.includes(mockCase.prompt));
});

test('treatment prompt: buildPrompt activates specific skill', () => {
  const skillPrompt = buildPrompt(mockCase, { baseline: false });
  assert.ok(skillPrompt.includes('skills/react-production-engineering/SKILL.md'));
  assert.ok(skillPrompt.includes(mockCase.prompt));
});

test('baseline isolation: resolveCwd returns isolated empty workspace outside repoRoot', () => {
  const baselineCwd = resolveCwd({ baseline: true });
  assert.notEqual(baselineCwd, repoRoot, 'Baseline cwd must not be repo root');
  assert.ok(fs.existsSync(baselineCwd), 'Baseline cwd must exist');
  
  // Must have 0 files (no CLAUDE.md, AGENTS.md, or skills/)
  const files = fs.readdirSync(baselineCwd);
  assert.equal(files.length, 0, 'Baseline cwd must be an empty isolated directory');

  // Treatment cwd must be repoRoot
  const treatmentCwd = resolveCwd({ baseline: false });
  assert.equal(treatmentCwd, repoRoot);
});

test('baseline isolation: resolveCommand enables safe mode and disables extensions', () => {
  const prompt = 'Test prompt';

  // Claude Code: safe mode disables all global/local CLAUDE.md, MCP, plugins, skills; --tools "" disables tool calling
  const claudeBase = resolveCommand('claude', null, prompt, { baseline: true });
  assert.ok(claudeBase.args.includes('--safe-mode'));
  assert.ok(claudeBase.args.includes('--no-session-persistence'));
  assert.ok(claudeBase.args.includes('--tools'));

  const claudeSkill = resolveCommand('claude', null, prompt, { baseline: false });
  assert.ok(!claudeSkill.args.includes('--safe-mode'));

  // OpenCode: pure mode disables external plugins and customizations
  const opencodeBase = resolveCommand('opencode', null, prompt, { baseline: true, cwd: '/tmp/sandbox' });
  assert.ok(opencodeBase.args.includes('--pure'));
  // --dir pins OpenCode's project root to the sandbox, preventing filesystem traversal
  assert.ok(opencodeBase.args.includes('--dir'), 'OpenCode baseline must include --dir flag');
  const dirIdx = opencodeBase.args.indexOf('--dir');
  assert.equal(opencodeBase.args[dirIdx + 1], '/tmp/sandbox', 'OpenCode --dir must point to sandbox cwd');

  const opencodeSkill = resolveCommand('opencode', null, prompt, { baseline: false });
  assert.ok(!opencodeSkill.args.includes('--pure'));
  assert.ok(!opencodeSkill.args.includes('--dir'), 'Skill variant must not restrict --dir');

  // Antigravity (AGY): disables slash commands and skill expansion
  const agyBase = resolveCommand('agy', null, prompt, { baseline: true });
  assert.ok(agyBase.args.includes('--disable-slash-commands'));

  const agySkill = resolveCommand('agy', null, prompt, { baseline: false });
  assert.ok(!agySkill.args.includes('--disable-slash-commands'));
});

test('baseline isolation: setupBaselineEnvironment creates XDG sandbox and strips host config roots', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'test-baseline-env-'));
  const dummyEnv = {
    CLAUDE_CONFIG_DIR: '/some/claude',
    CODEX_CONFIG_DIR: '/some/codex',
    GEMINI_CONFIG_DIR: '/some/gemini',
    ANTIGRAVITY_CONFIG_DIR: '/some/agy',
    OPENCODE_CONFIG_DIR: '/some/opencode',
    USER: 'testuser'
  };

  const isolated = setupBaselineEnvironment(tmpDir, dummyEnv);

  // Must create and set XDG sandbox directories
  assert.equal(isolated.XDG_CONFIG_HOME, path.join(tmpDir, '.sandbox', 'config'));
  assert.equal(isolated.XDG_DATA_HOME, path.join(tmpDir, '.sandbox', 'data'));
  assert.equal(isolated.XDG_STATE_HOME, path.join(tmpDir, '.sandbox', 'state'));
  assert.equal(isolated.XDG_CACHE_HOME, path.join(tmpDir, '.sandbox', 'cache'));
  assert.ok(fs.existsSync(isolated.XDG_CONFIG_HOME));
  assert.ok(fs.existsSync(isolated.XDG_DATA_HOME));

  // Must sandbox HOME to prevent agent traversal to ~/.opencode, ~/.claude, etc.
  assert.equal(isolated.HOME, path.join(tmpDir, '.sandbox', 'home'));
  assert.ok(fs.existsSync(isolated.HOME), 'Sandbox HOME directory must exist');

  // Must set PWD to sandbox cwd and strip OLDPWD
  assert.equal(isolated.PWD, tmpDir, 'PWD must be set to sandbox cwd');
  assert.equal(isolated.OLDPWD, undefined, 'OLDPWD must be stripped');

  // Must strip all host customization roots
  assert.equal(isolated.CLAUDE_CONFIG_DIR, undefined);
  assert.equal(isolated.CODEX_CONFIG_DIR, undefined);
  assert.equal(isolated.GEMINI_CONFIG_DIR, undefined);
  assert.equal(isolated.ANTIGRAVITY_CONFIG_DIR, undefined);
  assert.equal(isolated.OPENCODE_CONFIG_DIR, undefined);
  assert.equal(isolated.CLAUDE_CODE_SAFE_MODE, '1');
});
