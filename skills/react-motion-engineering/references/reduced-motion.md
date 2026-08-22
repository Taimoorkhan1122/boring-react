# Reduced motion

Reduced-motion behavior is an alternate interaction design, not a global `duration: 0` hack.

When `prefers-reduced-motion: reduce` is active:

- remove large travel, parallax, spinning, zooming, and decorative looping motion;
- shorten or remove non-essential entrance/exit sequences;
- preserve state-change clarity with opacity/instant transitions where appropriate;
- ensure skipped entrance animations do not leave content hidden or transformed;
- avoid auto-playing motion that can trigger vestibular discomfort.

Test reduced-motion mode as a first-class UI state.
