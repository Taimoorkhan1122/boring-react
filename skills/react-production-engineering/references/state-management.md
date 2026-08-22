# State ownership and state management

State libraries are ownership tools, not default storage buckets.

## Ownership hierarchy

### 1. Derived render value

Compute from existing inputs when possible. Do not store totals, filtered arrays, full names, or booleans that can be deterministically derived unless there is a measured computation reason.

### 2. Local UI state

Use local state for state owned by one component/subtree: disclosure, current step, temporary selection, local draft.

### 3. URL state

Use query/path state for filters, sort, pagination, tabs, searches, and selections that should survive refresh/back/forward or be shareable/bookmarkable.

### 4. Form state

Keep field lifecycle and validation in form state. For complex forms, prefer the repository's established form library; greenfield default is React Hook Form plus a runtime schema validator.

### 5. Server state

Remote entities belong in the framework/server data layer or a server-state cache such as TanStack Query. Server state has freshness, invalidation, retries, deduplication, and mutation semantics that ordinary global state does not.

Do not fetch users with TanStack Query and then copy them into Zustand so multiple components can read them; multiple consumers should read the query cache.

### 6. Shared client state

For greenfield React apps, Zustand is a reasonable lightweight default when distant consumers genuinely share client-only state that is not URL/form/server state. Keep stores small and domain-scoped.

### 7. Reducers/state machines/event stores

Use explicit events/transitions when workflows have complex state transitions, invalid combinations, audit/replay needs, or the existing product already standardizes on Redux/XState/etc.

## Context

Context distributes a value; it does not automatically make ownership correct. Use it for stable cross-tree dependencies/themes/services or scoped state, but avoid turning one top-level context into an application-wide mutable store that rerenders everything.
