# Next.js guidance

Apply only when the repository uses Next.js. Confirm the router and version before using version-sensitive APIs.

## App Router

- Server Components are the default execution model; add `"use client"` only at an actual interactive/browser boundary.
- Keep client boundaries narrow so server-capable subtrees do not inherit unnecessary client JavaScript.
- Do not pass non-serializable values across server/client boundaries.
- Fetch data on the server when no browser-only capability is needed and the ownership is server-side.
- Use framework navigation, metadata, image, font, error, loading, and route primitives where they fit rather than recreating them.
- Be explicit about caching/revalidation semantics. Do not assume defaults from an older Next.js version.
- Keep authorization enforcement on the server even when the UI conditionally hides controls.

## Pages Router

Do not mix App Router-only patterns into a Pages Router application as incidental work. Respect existing `getServerSideProps`, `getStaticProps`, API routes, and routing conventions unless a migration is explicitly in scope.

## Performance

Prioritize reducing client component surface, data waterfalls, oversized third-party scripts, unoptimized images/fonts, and duplicated fetching before component-level memoization.

## Version sensitivity

Next.js evolves quickly. When a task depends on exact caching, rendering, routing, middleware/proxy, or compiler behavior, consult the current official documentation for the installed version rather than relying solely on this reference.
