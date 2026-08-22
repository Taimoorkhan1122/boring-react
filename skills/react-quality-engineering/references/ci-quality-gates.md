# CI and quality gates

A typical frontend PR gate includes:

- typecheck;
- lint;
- unit/component tests;
- production build;
- targeted E2E smoke tests;
- accessibility checks on key flows.

Run broader browser/device matrices based on product risk and CI budget rather than on every small change by default.

## Failure policy

Fail CI for deterministic type/lint/test/build failures, broken critical journeys, and accessibility blockers. Unexpected browser console/page errors in tested core flows should normally fail or be explicitly allowlisted with rationale.

## Cost control

Keep cheap deterministic checks on every PR. Schedule expensive full E2E matrices, performance suites, and live-model evals nightly/manual/release when appropriate.

## Quality gate script

This repository's `scripts/quality-gate.mjs` detects available package scripts and executes applicable checks. It is intentionally conservative: missing optional commands are skipped, command failures fail the gate, and arbitrary unknown scripts are not guessed.
