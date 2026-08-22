# Security-minded frontend engineering

The browser is an untrusted execution environment. Frontend controls improve UX; server controls enforce authority.

## Secrets and authorization

- Never ship secrets in bundles, source maps, client environment variables, or static assets.
- Hiding a button is not authorization. Server/API enforcement is mandatory.
- Avoid storing sensitive bearer credentials in localStorage by default; follow the product's threat model and backend session architecture.

## Untrusted content

- Treat user-provided HTML/markup as unsafe.
- Avoid `dangerouslySetInnerHTML`; when unavoidable, use a reviewed sanitization policy and test bypass cases.
- Validate externally supplied URLs and redirects against intended protocols/origins.
- Never interpolate untrusted content into executable script/style contexts.

## Data leakage

Do not put sensitive data in URLs, analytics events, browser logs, client exception payloads, or third-party monitoring without an explicit privacy decision.

## Authentication UX

Do not disable password managers or paste. Use correct `autocomplete` attributes. Keep CSRF/session protections aligned with the backend architecture.

## Dependencies

New client dependencies increase supply-chain and bundle risk. Prefer maintained packages with clear ownership and avoid redundant packages for trivial utilities.
