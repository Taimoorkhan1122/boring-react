# Contributing

## Principles

Contributions should make agents more reliable, more context-efficient, or easier to evaluate. Avoid adding rules solely because they sound reasonable; prefer guidance that prevents a known failure mode or encodes a durable engineering standard.

## Before opening a change

1. Decide whether the change belongs in always-loaded `SKILL.md` or an on-demand reference.
2. Keep `SKILL.md` under the repository warning threshold and well below the Agent Skills 500-line recommendation.
3. Add or update an eval when changing a behavioral invariant.
4. Add deterministic tests when changing scripts or detection logic.
5. Run `npm run check`.

## Commit messages

Commit subjects follow [Conventional Commits](https://www.conventionalcommits.org/). They are
parsed to build `CHANGELOG.md`, so an unparseable subject drops the change out of the release
notes.

```text
<type>[optional scope][!]: <description>

types: feat fix perf refactor revert docs test build ci chore
```

`feat`, `fix`, `perf`, `refactor`, `revert` and `docs` appear in the changelog; the rest are
hidden. A `!` (or a `BREAKING CHANGE:` footer) marks a breaking change and drives a major bump.

Install the local check once per clone:

```bash
npm run hooks:install
```

This points `core.hooksPath` at `.githooks/`, which rejects non-conventional subjects and
subjects over 72 characters. Bypass a single commit with `git commit --no-verify`.

Pull request titles are validated by the same rules in CI, because a squash merge turns the
title into the commit subject.

## Releasing

Releases are automated with
[release-please](https://github.com/googleapis/release-please-action). On every push to `main`
it maintains a `chore(main): release x.y.z` pull request holding the version bump and the
generated `CHANGELOG.md` entry. Merging that pull request tags the version and publishes the
GitHub Release. Nothing is released by hand, and `CHANGELOG.md` is not edited by hand.

Section mapping lives in `release-please-config.json`; the current released version lives in
`.release-please-manifest.json`.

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
