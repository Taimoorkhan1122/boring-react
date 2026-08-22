# Frontend design review

Review for user-task clarity and system consistency, not personal taste.

## Order of evaluation

1. Can the user understand the page purpose and primary action?
2. Are interaction semantics and states correct?
3. Is the primary flow accessible by keyboard and assistive technology?
4. Does the layout survive narrow widths, zoom, long content, and error states?
5. Does it reuse the design system and tokens?
6. Is visual hierarchy intentional?
7. Is density appropriate for the task?
8. Is decorative styling/motion helping rather than competing?

## Avoid generic generated-UI patterns

Be suspicious of endless identical cards, gratuitous gradients/glass, decorative animations, every section having equal visual weight, and random icon use. Match the product's existing visual language unless redesign is explicitly in scope.

## Review format

- **Verdict:** pass / needs work / blocked.
- **Blockers:** inaccessible/broken core flows.
- **Major:** meaningful UX, responsive, consistency, or state problems.
- **Accessibility:** keyboard, focus, names, zoom/reflow, motion.
- **Responsive:** specific breakage/risk.
- **Design system:** reuse/token/primitive issues.
- **Minor:** polish that should not obscure higher-impact findings.
