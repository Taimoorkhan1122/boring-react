# shadcn/ui and Tailwind

shadcn/ui is source-owned component code, not a black-box dependency. Preserve the accessibility behavior of its underlying primitives when customizing it.

## Reuse before adding

Inspect `components.json`, existing `components/ui`, variants, tokens, and local wrappers before adding a new primitive. Avoid a second button/dialog/input implementation with only cosmetic differences.

## Customization

- Prefer CSS variables/design tokens and the existing Tailwind theme.
- Keep variant patterns consistent with the repository (for example `class-variance-authority` if already used).
- Compose primitives instead of forking several near-identical versions.
- Verify focus/keyboard semantics after changing Radix-powered components.
- Avoid routine `!important`, arbitrary z-index escalation, and hard-coded hex values when tokens exist.

## Styling quality

Use arbitrary Tailwind values when the design genuinely requires them, not as a substitute for a coherent spacing/type/token system. Repeated arbitrary values are a signal to establish a token or shared variant.

## Upgrade awareness

Because shadcn components are copied into the repository, upstream updates do not automatically repair local forks. Preserve a small local diff from upstream primitives where practical and test behavior after upgrades.
