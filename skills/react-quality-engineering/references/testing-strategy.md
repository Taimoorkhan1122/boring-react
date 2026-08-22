# Testing strategy

Choose tests by risk and observability, not by coverage percentage alone.

## Unit

Use for deterministic pure logic: parsers, formatters, validators, reducers, calculations, policy functions. Fast tests should make edge cases cheap to enumerate.

## Component

Use React Testing Library when the behavior is contained within a rendered React boundary: form validation, disclosure, state transitions, permissions, keyboard-visible semantics, and interaction feedback.

## Integration with network

Use MSW when component behavior depends on realistic HTTP success/error/delay/mutation states. Exercise the app's real network client rather than mocking its internals.

## E2E

Use Playwright when value comes from proving multiple layers together: routing, auth boundaries, browser APIs, upload/download, checkout redirects in test environments, critical CRUD journeys, and cross-page behavior.

E2E suites should be risk-weighted rather than exhaustive; pushing every variant into E2E creates slow/flaky feedback.

## Manual/exploratory

Required where automation is incomplete: screen-reader experience, complex focus transitions, visual hierarchy, drag/touch interactions, OS/browser quirks, and exploratory adversarial behavior.

## Coverage principle

A behavior should usually have one authoritative test at the lowest layer that proves it, plus a smaller number of high-value integration/E2E tests proving the system wiring.
