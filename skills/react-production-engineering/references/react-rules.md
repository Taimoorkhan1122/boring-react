# React correctness

## Render purity

A component or hook render must be deterministic for the same inputs and must not produce external side effects. Never write to storage, mutate module state, send analytics, alter the DOM imperatively, or trigger network mutations during render.

## Effects decision tree

Before writing an effect, answer:

1. What external system is React synchronizing with?
2. Could the value be computed from props/state during render?
3. Could the work happen in the user event that caused it?
4. Could the framework or server-state layer own the lifecycle?
5. What cleanup prevents stale listeners, requests, timers, or subscriptions?

Good effect targets include subscriptions, browser APIs, imperative third-party widgets, and synchronization whose lifecycle genuinely follows mounting or dependencies.

Bad default uses include deriving `fullName`, resetting state because another state changed, notifying a parent of a value it already provided, or transforming fetched data into a second cache.

## State modeling

Prefer one source of truth. Derived flags should be expressions unless independent transitions exist. When UI can be in mutually exclusive states, use a discriminated union instead of unrelated booleans.

Example:

```ts
type LoadState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: Error };
```

## Keys

Use stable domain identifiers. Array indices are acceptable only for truly static, never-reordered, never-inserted collections where identity cannot matter.

## Memoization and React Compiler

Treat manual memoization as an optimization tool, not a style rule. First improve ownership and boundaries, eliminate waterfalls, and profile the interaction. Modern React compiler tooling can automatically optimize compatible code; excessive manual memoization increases dependency mistakes and cognitive cost.

Keep manual memoization when profiling demonstrates value, when an API requires stable identity for semantics, or when a measured expensive computation needs caching.

## Error/loading states

A feature is incomplete if it only handles success. Distinguish initial load, background refresh, mutation pending, empty results, filtered-empty results, recoverable error, permission/authentication failure, and terminal unexpected failure when those states differ for users.
