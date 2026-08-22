# Accessibility and semantic UI

Target WCAG 2.2 AA. Automated tools catch only a subset; important interactions require manual keyboard verification.

## Native semantics first

Prefer `button`, `a`, `input`, `select`, `textarea`, `form`, `label`, `fieldset`, `legend`, headings, landmarks, and real tables. Native controls include keyboard and accessibility behavior that custom `div`/`span` implementations must otherwise recreate correctly.

## Accessible names

Every control needs a programmatic name. Prefer visible labels. Icon-only buttons need an accessible name that describes the action, not the icon shape.

## Focus

- Focus indicators must be visible.
- DOM/focus order should match logical reading/action order.
- Dialogs and other modal surfaces need correct initial focus, containment where appropriate, Escape behavior, and focus restoration.
- After route-like mutations or destructive operations, move focus only when it improves orientation; avoid surprise focus stealing.
- Focus must not become obscured by sticky/fixed UI.

## Keyboard

Everything operable by pointer must have an equivalent keyboard path unless the interaction is inherently pointer-specific and an alternative is provided. Do not create keyboard traps.

## Forms and errors

Associate labels, instructions, errors, and required state programmatically. On submit failure, provide an understandable error summary/focus strategy for larger forms. Do not disable paste or password managers.

## Zoom and reflow

Test at 200% zoom and narrow widths. Content should reflow without two-dimensional scrolling except inherently two-dimensional content such as large data tables/maps.

## Pointer and drag

Use usable target sizes and spacing. If functionality requires drag, provide a non-drag alternative when required by WCAG/product needs.

## Dynamic updates

Use status/live-region semantics when users, especially screen-reader users, would otherwise miss an important asynchronous update. Do not announce every tiny state change.

## Reduced motion

Respect `prefers-reduced-motion`. Reduced motion means removing or simplifying large movement/parallax and preserving comprehension, not just setting every duration to zero.
