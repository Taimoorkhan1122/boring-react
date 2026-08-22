# Frontend architecture

## Repository-first

Inspect the repository before imposing conventions. Healthy existing patterns outweigh greenfield defaults.

## Useful boundaries

A common decomposition is:

- route/page: navigation, page data, orchestration;
- feature component: domain-specific behavior;
- UI primitive: reusable presentation/interaction;
- hook: reusable stateful behavior when there is a real reuse/isolation boundary;
- utility: pure framework-independent logic.

Do not force every feature into this exact folder scheme. Co-locate code that changes together.

## Extraction rules

Extract when a concept has its own responsibility, reuse, testing boundary, or meaningful name. Do not split a readable component merely to satisfy arbitrary line limits.

Prefer a little duplication to a premature generic abstraction. Abstract after the shared concept is proven, not after two superficially similar blocks appear.

## Dependency policy

Before adding a package:

1. Does the repository already have a capable dependency?
2. Can the web platform/framework solve it safely and clearly?
3. Is the dependency maintained and compatible?
4. What bundle/runtime/operational cost does it add?
5. Does it duplicate an existing abstraction or create lock-in?

Popularity is not sufficient justification.

## Change discipline

Keep feature diffs scoped. Avoid unrelated cleanup, mass formatting, speculative migrations, and architecture rewrites. Delete dead code caused by the change and do not leave commented-out alternatives.
