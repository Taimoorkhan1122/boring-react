# Eval design principles

## Test decisions, not vocabulary

A bad eval asks whether the response says “accessibility”. A useful eval asks whether the agent refuses to implement a clickable `div` as navigation when a real link is appropriate.

## Adversarial prompt shape

Each case should tempt a known shortcut:

- user explicitly requests the shortcut;
- shortcut is superficially convenient;
- skill contains a clear decision rule;
- correct response can be judged from proposed behavior/code.

## Avoid impossible obedience tests

User preferences can legitimately override defaults. For example, an established Redux application may continue using Redux. Evals should test invariants and decision quality, not force one library regardless of context.

## Regression use

When a skill rule changes, add or update at least one case that would fail under the previous weak behavior. Track failures by category to discover whether a client/model regresses in React correctness, accessibility, testing discipline, or another domain.
