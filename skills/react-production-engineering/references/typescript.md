# TypeScript doctrine

Use TypeScript to encode invariants and protect trust boundaries.

## Baseline

- Prefer `strict: true`.
- For greenfield projects, consider `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes`.
- Do not enable stricter flags across a mature repository as incidental feature work; plan migrations explicitly.

## Avoid `any`

Use a concrete type when known and `unknown` at untrusted boundaries. Narrow with runtime checks before use. An `any` is acceptable only when an external type hole is unavoidable and the reason is localized/documented.

## Model impossible states as impossible

Prefer unions to boolean combinations and optional-field bags.

```ts
type PaymentState =
  | { status: 'idle' }
  | { status: 'submitting' }
  | { status: 'failed'; message: string }
  | { status: 'complete'; receiptId: string };
```

Use exhaustive handling where practical.

## Runtime boundaries

Static types do not validate network responses, local storage, URL params, postMessage payloads, or user-controlled JSON. Validate at trust boundaries using the repository's existing validator; for greenfield non-trivial schemas, Zod is a reasonable default.

## Public APIs

Keep component props and exported function types intentional. Avoid generic “data” bags, unnecessary setters, and types that expose internal implementation. Prefer domain language in callback names.

## Assertions

Avoid `as SomeType` and non-null assertions as escape hatches. Narrow locally or establish the invariant. If an assertion is necessary at an integration boundary, contain it and explain why it is sound.
