# Component API and composition

The public API should describe user/domain intent, not internal DOM implementation.

## Prefer semantic variants

Good examples:

```tsx
<Button variant="destructive" size="sm" />
<Alert tone="warning" />
<Dialog onConfirm={deleteAccount}>...</Dialog>
```

Avoid large sets of unrelated booleans that create invalid combinations.

## Composition

When a component accumulates many optional regions or highly variable content, prefer composition/slots over dozens of props. Common compositional boundaries include trigger, header, body, actions, footer, and item rendering.

Do not abstract every repeated markup fragment into a component. Extraction should create a meaningful API or ownership boundary.

## Controlled/uncontrolled

Reusable leaf primitives can be uncontrolled when practical. Use controlled state when a parent/domain owner must coordinate the value. Support both only if the product/component-library convention justifies the added complexity.

Never switch controlledness during a component lifetime.

## State types

Use discriminated unions for mutually exclusive variants/states so invalid combinations cannot be expressed.

## Callbacks

Prefer `onArchiveInvoice(invoiceId)` or `onValueChange(value)` over passing raw setters or generic `onAction(type, payload)` unless a generic event API is genuinely the domain model.
