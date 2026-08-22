# Definition of done and review severity

## Applicable checks

A frontend change is not complete until relevant checks pass or are explicitly marked not run:

- typecheck;
- lint;
- unit/component tests;
- production build;
- critical E2E path;
- automated accessibility scan;
- manual keyboard flow for important interactions;
- responsive checks at representative widths;
- loading/error/empty/permission states;
- performance regression check for performance-sensitive work;
- no unexpected console errors/warnings in tested flows.

Do not fabricate execution results.

## Review severity

### BLOCKER

Security/authorization flaw, data loss/corruption, inaccessible primary flow, broken core workflow, severe correctness issue, or production-crashing behavior.

### MAJOR

Likely user-visible defect, significant accessibility/performance problem, important missing state, race condition, or maintainability problem likely to create defects.

### MINOR

Localized quality issue with low immediate product risk.

### NIT

Optional polish or consistency preference. Never present nits as blockers.

## Review discipline

Prioritize findings by user/system impact. Do not bury a blocker under dozens of stylistic notes. Provide a concrete remediation path and distinguish verified failures from hypotheses.
