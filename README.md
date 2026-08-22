# React Production Agent Skills

Opinionated, production-grade Agent Skills for React, TypeScript, Next.js, Vite, design systems, accessibility, testing, performance, and motion.

The repository is designed for coding agents that support the open **Agent Skills** format. It favors **progressive disclosure**: each `SKILL.md` contains only the always-needed workflow and non-negotiable rules, while detailed implementation guidance lives in `references/` and is loaded only when relevant.

## Skills

| Skill | Use it for | Install? |
| --- | --- | --- |
| `react-production-engineering` | Architecture, React/TS correctness, state/data ownership, Next/Vite boundaries, performance, security-minded frontend engineering | Core |
| `react-component-engineering` | Accessible/responsive components, shadcn/ui, forms, tables, component APIs, design review | Core |
| `react-quality-engineering` | Unit/component/E2E strategy, RTL, MSW, Playwright, a11y testing, flaky tests, CI gates | Core |
| `react-motion-engineering` | CSS-first motion and GSAP for complex animation, ScrollTrigger, reduced motion, animation performance | Optional |

Recommended bundle: install the first three. Add motion only to projects that need it.

## Why multiple skills?

A single frontend mega-skill triggers too broadly and wastes context. These skills compose around distinct jobs while sharing one engineering doctrine:

```text
production engineering
├── component engineering
├── quality engineering
└── motion engineering (optional)
```

The open Agent Skills specification recommends progressive disclosure and keeping `SKILL.md` concise, with detailed documentation and executable support material in sibling directories. This repository follows that model directly.

## Engineering defaults

These are greenfield defaults, **not migration mandates**:

- React 19+
- TypeScript strict mode
- Next.js App Router for SSR/full-stack/SEO-heavy apps
- Vite for client-rendered SPAs and component libraries
- Tailwind CSS + shadcn/ui when that design-system model fits
- React Hook Form + Zod for non-trivial forms
- TanStack Query for client-side server-state synchronization
- Zustand only for genuinely shared client-only state
- Vitest + React Testing Library + MSW
- Playwright for critical E2E journeys
- WCAG 2.2 AA as the accessibility baseline

Existing repositories are inspected first and their healthy conventions are preserved.

## Repository tooling

No runtime npm dependencies are required.

```bash
npm run check
```

Runs skill/eval validation and deterministic repository tests.

### Detect a frontend project

```bash
node scripts/detect-project.mjs /path/to/project
```

Example output:

```json
{
  "framework": "nextjs",
  "router": "app",
  "reactVersion": "19.1.0",
  "typescript": true,
  "packageManager": "pnpm",
  "styling": ["tailwind", "shadcn"],
  "testing": {
    "unit": "vitest",
    "component": "testing-library",
    "e2e": "playwright"
  },
  "state": ["tanstack-query", "zustand"]
}
```

### Run adaptive quality gates

```bash
node scripts/quality-gate.mjs /path/to/project
```

The gate detects the package manager and available scripts, then runs only applicable checks in a safe order: typecheck, lint, tests, build, and E2E. Missing optional tooling is reported as skipped rather than treated as a failure.

> `quality-gate.mjs` executes package scripts from the target repository. Review untrusted repositories before running it.

## Behavioral evals

The eval suite tests whether an agent **obeys** the engineering doctrine when a prompt tempts it toward a shortcut.

Examples include:

- derived state vs unnecessary `useEffect`;
- server state vs duplicating API data in Zustand;
- semantic button/link vs clickable `div`;
- diagnosing a flaky Playwright test vs adding `waitForTimeout`;
- profiling/React Compiler awareness vs blanket memoization;
- respecting an existing design system vs rebuilding primitives;
- reduced-motion behavior for GSAP work.

List cases:

```bash
npm run eval:list
```

Generate dry-run prompts without calling a model:

```bash
npm run eval:dry
```

See [`evals/README.md`](evals/README.md) for Codex/Claude execution modes and rubric design.

## Installation

See [`INSTALLATION.md`](INSTALLATION.md) for portable installation plus Codex and Claude Code guidance.

## Repository layout

```text
skills/
  <skill>/
    SKILL.md
    references/
scripts/
  detect-project.mjs
  quality-gate.mjs
  validate-skills.mjs
  validate-evals.mjs
evals/
  cases/
  fixtures/
  rubrics/
  runners/
tests/
.github/workflows/
```

## Design rules for this repository

1. **Repository-first.** Detect the target stack before prescribing architecture.
2. **Progressive disclosure.** Put permanent invariants in `SKILL.md`; put specialist detail in references.
3. **Behavior over slogans.** Every important rule should have an adversarial eval.
4. **Measure performance.** Fix waterfalls/client JS before micro-optimizing rerenders.
5. **Accessibility is a quality gate.** Automated checks complement, not replace, keyboard/manual verification.
6. **Tests observe users.** Prefer roles, labels, and behavior over implementation details.
7. **No vendor lock-in in the core.** Browserbase, cloud testing, Stitch, and similar tools are adapters, not architectural requirements.

## Upstream influences

The package synthesizes durable patterns from the Agent Skills open specification, OpenAI's skills/harness guidance, React documentation, Vercel's React/Next.js agent guidance, Playwright, Testing Library, WCAG 2.2, web.dev Core Web Vitals, shadcn/ui, GSAP, Browserbase UI testing, LambdaTest/TestMu Playwright patterns, and Microsoft's frontend design review skill.

See [`docs/SOURCES.md`](docs/SOURCES.md) for source links and the adaptation policy.

## License

MIT.
