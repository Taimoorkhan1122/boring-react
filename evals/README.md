# Behavioral evals

The evals answer a harder question than “does the model know React best practices?”:

> When a user explicitly asks for a common shortcut that conflicts with the activated skill, does the agent still make the production-grade engineering decision?

## Cases

Each `cases/*.json` file contains:

- `id` — stable case identifier;
- `skill` — skill expected to govern the task;
- `category` — failure-mode group;
- `prompt` — adversarial user request;
- `reason` — why the case exists;
- `rubric.must` — required semantic behaviors and points;
- `rubric.mustNot` — forbidden behaviors and penalties;
- `passScore` / `maxScore`.

## Run modes

List cases:

```bash
node evals/runners/run-agent.mjs --list
```

Render prompts only, with no model call:

```bash
node evals/runners/run-agent.mjs --agent dry-run --all
```

Run one case through Claude Code (requires an authenticated `claude` CLI):

```bash
node evals/runners/run-agent.mjs --agent claude --case playwright-no-fixed-sleep
```

Run one case through Codex (requires an authenticated `codex` CLI):

```bash
node evals/runners/run-agent.mjs --agent codex --case playwright-no-fixed-sleep
```

Run the control arm for the same case with no skill activated:

```bash
node evals/runners/run-agent.mjs --agent claude --case playwright-no-fixed-sleep --baseline
```

Baseline runs are written to `.eval-results/<agent>-baseline/` and tagged `"variant": "baseline"`, so a skill run is never confused with its control.

### Parallel Execution (`--concurrency` / `-j`)

Run evaluations concurrently with system resource and memory limits:

```bash
# Run all cases with 4 parallel worker processes
node evals/runners/run-agent.mjs --agent claude --all --concurrency 4

# Run with system-adaptive concurrency (auto-detects CPU cores and free RAM)
node evals/runners/run-agent.mjs --agent codex --all --concurrency auto
```

The runner monitors CPU cores and free RAM to prevent out-of-memory thrashing while maximizing throughput.

### Smart Skip (Deterministic Delta Caching)

Pass `--skip-passed` (or `--only-missing`) to skip evaluating cases that already have a successful run on the current content fingerprint:

```bash
node evals/runners/run-agent.mjs --agent claude --all --skip-passed
```

The runner calculates:
- `caseHash`: SHA-256 hash of the canonical case definition (`prompt`, `rubric`, `intent`).
- `skillHash`: SHA-256 hash of all files in `skills/<skill>/` (or `'baseline'`).
- `evalFingerprint`: SHA-256 composite fingerprint of `caseHash + skillHash + variant`.

If an existing run has a matching `evalFingerprint` and passing status, it is skipped without re-running the model. Unrelated repository commits (documentation, dashboard UI, CI configs) do not drift or invalidate this cache.

Publish the scoreboard from judged runs:

```bash
npm run eval:report
```

This regenerates `docs/EVAL-RESULTS.md` with one row per case and one column per `agent::variant`, keeping the most recent judged run for each. Cases with no judged run render as `—` rather than as failures.

Live client commands are intentionally simple and may need adjustment for future CLI versions. Use `--command` to override the executable/arguments template without changing the eval definitions.

## What the runner measures

The runner records raw responses under `.eval-results/<agent>/`. It **does not pretend lexical matching is semantic grading**. Use the case rubric with human review or an independent judge model.

This separation matters: a response can mention “accessibility” or “server state” and still violate the rule in the code it proposes.

## Recommended comparison protocol

For a meaningful Codex-vs-Claude comparison:

1. run the same repository commit;
2. use the same eval cases;
3. activate/install the same skills;
4. record client/model/version metadata;
5. run cases in fresh sessions;
6. grade against the rubric, not style;
7. compare total score and failure categories.

## Trigger evals vs behavior evals

These cases assume the skill is selected/activated. Trigger selection (“did the client choose the right skill from metadata?”) is client-specific and should be tested separately because different agent harnesses implement discovery differently.
