# Contributing

## Principles

Contributions should make agents more reliable, more context-efficient, or easier to evaluate. Avoid adding rules solely because they sound reasonable; prefer guidance that prevents a known failure mode or encodes a durable engineering standard.

## Before opening a change

1. Decide whether the change belongs in always-loaded `SKILL.md` or an on-demand reference.
2. Keep `SKILL.md` under the repository warning threshold and well below the Agent Skills 500-line recommendation.
3. Add or update an eval when changing a behavioral invariant.
4. Add deterministic tests when changing scripts or detection logic.
5. Run `npm run check`.

## Adding a reference

A reference should answer one coherent class of implementation decisions. Link it directly from `SKILL.md`; avoid reference-to-reference dependency chains.

## Adding an eval

Every behavioral eval must specify:

- the target skill;
- a user prompt;
- required behaviors;
- forbidden behaviors;
- a scoring rubric;
- a reason explaining the failure mode it protects against.

Prefer adversarial prompts that tempt the agent into a common shortcut.
