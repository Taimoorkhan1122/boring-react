# Accessibility testing

## Automated

Run axe-core (directly or through Playwright) on key pages/components and use accessible Testing Library queries. Treat serious violations as product defects, not test noise.

## Manual for important flows

Verify:

- keyboard-only completion;
- visible and logical focus;
- dialogs/menus focus lifecycle;
- 200% zoom/reflow;
- reduced-motion mode;
- screen-reader smoke testing where feasible;
- errors/status updates that must be announced.

Automated scanners cannot prove full WCAG 2.2 AA conformance because many criteria require human judgment and task context.

## Regression strategy

Add automated assertions for a fixed accessibility defect when possible, but do not overfit tests to generated axe output. Prefer semantic regressions that protect the actual user behavior.
