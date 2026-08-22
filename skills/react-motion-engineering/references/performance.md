# Animation performance

Prefer continuous animation of compositor-friendly properties such as transforms and opacity.

## Avoid unnecessary layout work

High-frequency animation of layout-affecting properties can cause style/layout/paint work. Measure before using width/height/top/left/filter/large shadows continuously.

## High-frequency input

Do not allocate a new animation on every pointermove/scroll event. Reuse setters/quick APIs or schedule updates efficiently. Batch DOM reads and writes to avoid forced synchronous layout.

## DOM and effects

Keep the animated element count reasonable. Filters, blur, huge shadows, masks, and large translucent layers can become expensive on mobile GPUs.

## Verification

Use browser performance tools for important sequences and test mid-range/mobile hardware. A smooth desktop development machine is not sufficient evidence.
