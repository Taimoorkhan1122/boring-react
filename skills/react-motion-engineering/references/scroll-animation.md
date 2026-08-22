# Scroll-driven animation

Scroll effects must preserve normal browser navigation and content access.

## Rules

- No scroll-jacking for standard pages.
- Content must remain readable/reachable if JavaScript or animation initialization fails.
- Recalculate/refresh measurements deliberately after fonts, images, async content, or layout changes.
- Avoid pinned/horizontal-scroll experiences unless the content model genuinely benefits; test them carefully on mobile, keyboard navigation, zoom, and reduced motion.
- Do not animate text through long periods of low contrast, clipping, or unreadable transforms.
- Keep URL anchors/back navigation and browser scroll restoration behavior in mind.
