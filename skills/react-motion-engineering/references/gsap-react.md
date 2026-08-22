# GSAP with React

Use GSAP only for motion whose sequencing/interaction complexity justifies it.

## Lifecycle

When the official React integration is available in the repository, prefer `useGSAP`-style lifecycle management. Scope selectors to a component root/context and ensure animations created by delayed/event callbacks are also context-safe.

Register required plugins once in an SSR-safe location. Avoid browser globals during server rendering.

## Ownership

A component that creates a timeline/ScrollTrigger owns its cleanup. Do not leave global instances referencing detached DOM nodes after unmount/navigation.

## Timelines

For multi-step sequences, use a timeline with labels/relative positions instead of a chain of unrelated timers. Keep durations/easing consistent with the product motion language.

## State

React/domain state should remain authoritative for application behavior. GSAP represents visual transition state; do not require an animation callback to commit a critical business action that must happen even when motion is disabled/interrupted.
