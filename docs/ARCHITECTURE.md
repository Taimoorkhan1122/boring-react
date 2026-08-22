# Repository architecture

## Goal

This repository is an engineering policy + progressive knowledge + executable verification system for coding agents.

## Three context layers

### 1. Discovery metadata

Every agent client sees the skill `name` and `description` and decides whether the skill is relevant.

### 2. Activation instructions

When activated, `SKILL.md` supplies the workflow, invariants, decision hierarchy, and links to deeper material. It should remain compact enough to compete well for agent attention.

### 3. On-demand resources

Focused `references/` and executable `scripts/` are loaded/run only when the task needs them.

## Why four skills

The split is based on trigger domain, not organizational aesthetics:

- production engineering governs architecture and data/state correctness;
- component engineering governs UI semantics/design-system/responsiveness;
- quality engineering governs verification/testing;
- motion engineering is optional because most product work should not load animation doctrine.

A React feature may activate the first three together. A code-review task may use only production + quality. A simple data-layer refactor should not load shadcn or GSAP guidance.

## Eval architecture

Evals intentionally separate:

- **skill activation/trigger tests**, which are client-specific; and
- **behavioral compliance tests**, which assume a selected skill and assess whether the agent follows it under adversarial instructions.

The runner records outputs but does not use fragile keyword matching as semantic grading. Human or independent-judge grading uses the case rubric.

## Script architecture

The repository scripts use Node built-ins only. Project detection never executes target project code. `quality-gate.mjs` is the one intentional executor: when explicitly invoked, it runs only known package scripts declared by the target repository.
