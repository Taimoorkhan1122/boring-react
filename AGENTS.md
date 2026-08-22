# Agent guide

This repository publishes portable Agent Skills for production React engineering.

## Start here

- Keep each `skills/*/SKILL.md` concise; detailed doctrine belongs in its `references/` directory.
- Follow the open Agent Skills directory contract: `SKILL.md` is required; `references/`, `scripts/`, and `assets/` are optional.
- Never duplicate large guidance across skills. Link to a focused reference instead.
- Do not weaken an engineering invariant merely to satisfy an eval.
- Run `npm run check` after changing skill metadata, references, scripts, fixtures, or eval cases.

## Repository commands

- `npm run validate` — validate skill and eval structure.
- `npm test` — run deterministic repository tests.
- `npm run check` — run both.
- `npm run detect -- <path>` — detect a React project stack.
- `npm run quality -- <path>` — run adaptive project quality gates.
- `npm run eval:list` — list behavioral eval cases.

## Change policy

Prefer the smallest coherent change. Add a new skill only when its trigger domain is distinct enough that loading it separately saves context or prevents conflicting instructions.
