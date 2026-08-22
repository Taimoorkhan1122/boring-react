# Responsive design

Responsive design is content and interaction adaptation, not a collection of device-specific screenshots.

## Representative states

At minimum reason about narrow phone, larger phone, tablet-ish width, laptop, and wide desktop. Use actual product analytics/device support when available.

## Rules

- Prefer fluid containers and sensible max widths over fixed core layout widths.
- Allow text wrapping; stress test long names, translations, URLs, and dynamic labels.
- Avoid horizontal overflow and controls that move offscreen.
- Preserve logical reading order when visual placement changes.
- Do not hide critical functionality on small screens without an equivalent accessible path.
- Consider soft keyboard behavior for mobile forms and fixed footers.
- Use container queries when a reusable component should respond to its container rather than the viewport.

## Dense UI

Do not automatically convert every table row into a card on mobile. Choose among controlled horizontal scrolling, column prioritization, alternate detail views, or cards based on the relationships users need to compare.

## Content stress cases

Check:

- empty/one-character values;
- very long labels and user content;
- large/negative/zero numbers;
- localized text expansion;
- error banners;
- browser zoom;
- dynamic toolbars/filters;
- loading skeletons that approximate final geometry.
