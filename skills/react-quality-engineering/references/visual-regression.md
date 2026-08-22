# Visual, responsive, and adversarial testing

## Visual snapshots

Use screenshots for stable high-value visual contracts: design-system primitives, complex layouts, charts, and important responsive states.

Stabilize dynamic data, animations, clocks, and random values. Mask only content that truly cannot be made deterministic.

Never approve/update a snapshot merely because the new image exists; understand the diff.

## Representative viewports

For significant UI changes, test narrow mobile, tablet-ish, laptop, and wide desktop states. Add product-specific breakpoints when analytics/support requirements justify them.

## Adversarial inputs

Probe empty values, very long strings, large/negative/zero numbers, special characters, slow/failed network, duplicate clicks, back/forward navigation, refresh on nested routes, and expired sessions.

Inspect clipping, overflow, overlap, hidden controls, sticky/fixed collisions, unreadable truncation, and soft-keyboard behavior.
