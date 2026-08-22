# Playwright E2E

## Locators

Prefer resilient user-facing locators:

- `getByRole` with accessible name;
- `getByLabel`;
- visible text when stable and meaningful;
- test ID only when semantics are not an appropriate identifier.

Avoid brittle DOM chains, nth-child selectors, generated classes, and CSS structure dependencies.

## Waiting

Rely on Playwright auto-waiting and web-first assertions. Wait for the state that proves readiness: visible heading, enabled action, URL, response-driven UI, or domain-specific marker.

Do not use arbitrary sleeps (`waitForTimeout`) as a synchronization strategy. Do not use `networkidle` as a universal “page ready” rule; modern apps can have long-lived/background network activity.

## Isolation

Each test must be independently runnable and parallel-safe:

- unique test records when collision is possible;
- explicit setup/cleanup where needed;
- no order dependency;
- shared authentication state only when it does not create mutable shared-account coupling.

## Page objects

Use page/component objects for stable domain concepts that reduce meaningful duplication. Avoid wrappers that hide every Playwright call or turn tests into a custom DSL nobody can debug.

## High-value E2E journeys

Prioritize authentication boundaries, primary CRUD/business workflow, destructive actions, checkout/redirect handoffs in safe test mode, upload/download, critical search/filter/navigation, and recovery from meaningful failures.

## Debugging

Collect traces/screenshots/video for failures where useful. Report expected vs actual behavior, browser/environment, reproduction, relevant logs, and whether the likely fault is product, test, or environment.
