# Data fetching and async work

## Priority: prevent waterfalls

Start independent requests concurrently. Fetch as early as the architecture allows and close to the owner of the data. A sequential request chain is justified only when request B truly depends on result A.

## Prefer the framework when it owns the lifecycle

In server-rendered frameworks, fetch on the server when browser-only capabilities are unnecessary and doing so improves first render, security boundaries, or shipped JavaScript. Use streaming/suspense deliberately rather than mechanically.

## Client server-state synchronization

TanStack Query is a strong greenfield choice when client components need caching, invalidation, retries, polling, optimistic mutation, deduplication, or background refetching. Reuse existing repository data abstractions instead of introducing a parallel cache.

## Races and stale work

Search, autosuggest, route transitions, and rapid parameter changes can race. Use cancellation, request identity, or a data library that discards stale results. Do not let an older response overwrite a newer intent.

## Mutations

- prevent harmful duplicate submission;
- make pending state specific to the mutation;
- preserve user input on recoverable failures;
- update/invalidate the server-state cache rather than maintaining a second copy;
- be explicit about optimistic rollback behavior.

## Error taxonomy

Separate expected validation/business errors, authentication/authorization failures, dependency outages, and unexpected errors. User messages should be actionable and must not expose raw internal exception details.
