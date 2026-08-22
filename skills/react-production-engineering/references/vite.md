# Vite, SPAs, and component libraries

Apply when the repository uses Vite or another client-rendered React toolchain.

## SPA boundaries

- Keep data fetching and authorization assumptions appropriate for an untrusted browser client.
- Put shareable navigation state in the URL.
- Lazy-load genuinely heavy route/feature chunks rather than splitting every tiny component.
- Avoid large initial provider trees and global stores for state that can remain local.
- Ensure deep-link refresh works in the deployment environment.

## Component libraries

For reusable libraries:

- avoid coupling primitives to one application router/data layer;
- keep peer dependency strategy intentional;
- preserve tree-shaking with appropriate module output/import patterns;
- make accessibility part of the public contract;
- expose semantic APIs rather than implementation details;
- test package exports/types, not just source imports.

## Environment variables

Anything exposed through Vite's client environment mechanism becomes browser-readable. Never place secrets in client-exposed variables.
