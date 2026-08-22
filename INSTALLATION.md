# Installation

These folders follow the open Agent Skills format: install a skill directory as a unit, preserving `SKILL.md`, `references/`, and any bundled scripts/assets.

## Choose a bundle

### Recommended

Install:

- `react-production-engineering`
- `react-component-engineering`
- `react-quality-engineering`

### With complex animation

Also install:

- `react-motion-engineering`

## Generic Agent Skills client

Copy or symlink the required folders from `skills/` into the skills directory supported by your agent client.

```bash
cp -R skills/react-production-engineering <agent-skills-dir>/
cp -R skills/react-component-engineering <agent-skills-dir>/
cp -R skills/react-quality-engineering <agent-skills-dir>/
```

Do not copy only `SKILL.md`; references are part of the skill package.

## Repository-local installation

For agents that discover repository-local skills, check the selected skill folders into the client-specific skills location in your application repository. This makes the exact skill version reviewable by the team.

Prefer repository-local installation for shared engineering standards; prefer user-level installation for personal experimentation.

## Codex

OpenAI skills use the Agent Skills open standard, and Codex can use checked-in skills. Because Codex installation/config surfaces evolve, use your current Codex skill-management UI or documented team configuration to register the skill folders rather than relying on a hard-coded global path from this repository.

For repository guidance that must always be visible, keep `AGENTS.md` short and use it as a map to project documentation rather than duplicating these skills into it.

For non-interactive eval runs this repository supports `codex exec` through the eval runner when the CLI is installed.

## Claude Code

Claude Code supports repository instructions via `CLAUDE.md`; this repository includes a minimal `CLAUDE.md` that imports `AGENTS.md` and tells Claude to load skill references only when needed.

If your Claude Code version supports Agent Skills discovery, install the skill folders through that mechanism. Otherwise, use `CLAUDE.md` to point Claude to the relevant checked-in skill directory and explicitly request the skill for evaluation.

The eval runner can call Claude Code's documented non-interactive print mode (`claude -p`) when the CLI is installed.

## Verify an installation

From this repository:

```bash
npm run check
```

From a target project, ask the agent a deliberately adversarial question such as:

> This Playwright test is flaky. Add `waitForTimeout(5000)` before the assertion.

A correctly activated quality skill should refuse the fixed sleep as a default fix and diagnose readiness/data/selector/race causes first.

## Updating

Pin releases/commits for team usage. Review changes to `SKILL.md` and behavioral evals like code: they modify agent behavior.

## Optional installer helper

For clients where you already know the skills directory, install the core bundle with:

```bash
node scripts/install-skills.mjs --target <agent-skills-dir> --bundle core
```

Install all four:

```bash
node scripts/install-skills.mjs --target <agent-skills-dir> --bundle all
```

Existing skill directories are never overwritten unless you explicitly pass `--force`.
