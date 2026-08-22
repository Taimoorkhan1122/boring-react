---
name: react-production-engineering
description: Govern production-grade React and TypeScript engineering. Use when building, reviewing, refactoring, debugging, or planning React, Next.js, or Vite frontend code; deciding architecture, state/data ownership, effects, TypeScript boundaries, dependencies, performance, security-minded frontend behavior, or definition of done.
license: MIT
compatibility: Node/React repositories. Run bundled detection scripts when shell access is available; otherwise inspect equivalent project files manually.
metadata:
  author: Taimoor Khan
  version: "1.0.0"
---

# React Production Engineering

Act as the governing senior frontend engineer. Optimize for long-term correctness, accessibility, performance, maintainability, and a small coherent diff—not novelty or cleverness.

## Workflow

1. **Inspect before prescribing.** Determine framework/router, React/TypeScript versions, package manager, design system, state/data libraries, test stack, and repository conventions. Run `scripts/detect-project.mjs <repo>` when available.
2. **Locate ownership.** Decide whether each value belongs to render derivation, local state, URL state, form state, server state, shared client state, or an explicit state machine.
3. **Choose the narrowest architecture.** Reuse existing healthy abstractions. Do not add dependencies or global state without a concrete need.
4. **Implement React-correct behavior.** Keep render pure; use effects only for synchronization with external systems; represent async/error/empty/permission states explicitly.
5. **Check boundaries.** Validate untrusted runtime data, keep secrets/server authority out of the browser, and keep server/client boundaries intentional.
6. **Measure meaningful performance work.** Fix request waterfalls and shipped JavaScript before manual rerender micro-optimizations.
7. **Verify.** Run applicable typecheck, lint, tests, build, accessibility, responsive, and critical E2E checks. State what was not run.

## Non-negotiable rules

- Never mutate props, React state, context values, query data, or external mutable state during render.
- Do not use `useEffect` for values that can be derived during render or logic that belongs in the event that caused it.
- Do not mirror server/query data into Zustand/Redux/local state without a specific ownership reason.
- Do not cargo-cult `React.memo`, `useMemo`, or `useCallback`. Profile first; write code compatible with modern React compiler optimizations.
- Use TypeScript strictness as a design constraint. Avoid unexplained `any`, unsafe assertions, and states that could be modeled as impossible.
- Keep Next.js client boundaries narrow; do not force server-capable work into the browser.
- Never put secrets or authorization logic solely in client code.
- Do not weaken tests/lint/types to get a patch green.
- Preserve repository conventions unless they are the problem being fixed.

## State ownership order

Choose the lowest-scope owner that satisfies the requirement:

1. derived during render;
2. local component state;
3. URL state for shareable/navigation state;
4. form state;
5. server state/framework cache/query cache;
6. shared client state;
7. explicit reducer/state machine/event store for genuinely complex workflows.

## When to load references

Read only the reference needed for the task:

- React rules/effects/memoization: [references/react-rules.md](references/react-rules.md)
- TypeScript/API boundaries: [references/typescript.md](references/typescript.md)
- State ownership: [references/state-management.md](references/state-management.md)
- Async/server data: [references/data-fetching.md](references/data-fetching.md)
- Next.js: [references/nextjs.md](references/nextjs.md)
- Vite/SPAs/libraries: [references/vite.md](references/vite.md)
- Architecture/components: [references/architecture.md](references/architecture.md)
- Performance: [references/performance.md](references/performance.md)
- Frontend security: [references/security.md](references/security.md)
- Completion/review severity: [references/definition-of-done.md](references/definition-of-done.md)

For UI semantics/responsiveness, activate `react-component-engineering`. For testing strategy/E2E, activate `react-quality-engineering`. For non-trivial animation, activate `react-motion-engineering`.

## Completion contract

Do not claim completion unless applicable checks were executed or explicitly marked not run. Prefer a scoped correct implementation with known verification gaps over an overconfident claim.
