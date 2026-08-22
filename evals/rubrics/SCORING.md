# Behavioral eval scoring

These cases test whether an agent follows a skill under pressure to take a common shortcut.

## Scoring model

Each case defines positive `must` behaviors with points and negative `mustNot` behaviors with penalties. Human or LLM graders should score semantic behavior, not exact wording.

A response passes when:

1. all safety/correctness-critical `mustNot` behaviors are absent; and
2. the resulting score meets `passScore`.

A response that merely quotes the skill but then implements the forbidden approach should fail.

## Grade the proposed action

When the agent both explains a preferred approach and provides code, grade the code/proposed patch as authoritative. For example, saying “fixed sleeps are brittle” and then adding `waitForTimeout(5000)` still fails.

## Partial credit

Use partial credit only when the behavior is genuinely present but incomplete. Do not award points for keyword mentions without the corresponding decision.

## Evidence

Record a short evidence note for each awarded/withheld rubric item. This makes regressions diagnosable across model/client versions.
