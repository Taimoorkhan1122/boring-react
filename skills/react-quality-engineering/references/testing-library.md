# React Testing Library

Testing Library should make inaccessible or user-invisible implementations harder to test, not provide a way around them.

## Query priority

Prefer:

1. `getByRole(..., { name })`;
2. `getByLabelText` for form fields when appropriate;
3. visible/user-facing text and semantic queries;
4. stable test IDs only when user-facing semantics are not a useful locator.

If a button cannot be found by role/name, first check whether the product code itself lacks correct semantics.

## Interaction

Use user-level interaction helpers such as `userEvent` when available. Avoid low-level event firing when realistic interaction models the behavior more accurately.

## Assertions

Assert what the user can perceive: text, accessible state, enabled/disabled, selected/expanded state, navigation outcome, error messages, or callback-level domain behavior where that is the public component contract.

Avoid tests coupled to private class names, hook state, component instances, or exact DOM nesting unless that DOM structure is itself a semantic requirement.
