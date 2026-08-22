# Tables and data-dense interfaces

Use a real table when users need row/column relationships and comparison.

## Requirements

- semantic table markup and headers;
- accessible sort state and controls;
- keyboard-usable row actions;
- full values remain discoverable when visually truncated;
- clear loading/empty/error states;
- pagination/filter/sort in URL when shareability/back-navigation matters;
- deliberate narrow-screen strategy.

## Large data

Prefer server pagination/filtering for large datasets. Virtualization can improve DOM/runtime cost but adds complexity around keyboard navigation, focus retention, measuring rows, printing, and assistive technology; use it when scale requires it, not by default.

## Row actions

Do not make the entire row a custom clickable container while also nesting interactive controls. Use a real link/button for primary navigation/action and separate accessible controls for secondary actions.
