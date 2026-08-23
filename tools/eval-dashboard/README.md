# Agent Skill Eval Dashboard

Local, dependency-free dashboard for the JSON results produced by `run-agent.mjs`.

## Features

- Reads every `*.json` under `.eval-results/` with mtime-based in-memory caching
- Human-readable result table, structured rubric criteria cards, and live log viewer
- **Deterministic Content-Addressable Fingerprints (`evalFingerprint`)**: drift-free tracking that hashes skill files (`skillHash`) and test case definitions (`caseHash`), preventing false cache invalidations when unrelated repo files are committed
- **Parallel Evaluation & Judging Execution**: run evaluations and LLM judging concurrently with configurable concurrency worker pools (`1`, `2`, `4`, `auto`) and system memory/CPU safety limits
- **Smart Skip (True Caching)**: skips already-passing runs on identical content fingerprints without re-running unchanged evals
- **Target Groups & Multi-Model Execution Matrix**: when multi-selecting runs across different models/agents/variants, automatically batches and runs them in parallel/sequential pools in their respective configurations
- **Variant Selector**: run evaluations in **With skills** mode or isolated **Baseline (no skills)** control arm directly from the UI
- **Task Drawer & Live Log Streaming**: header pulse indicator and slide-over drawer streaming live stdout/stderr logs from background runners and LLM judges
- **Process Group Isolation & Leak Prevention**: spawns runners in detached POSIX process groups with tree termination (`SIGTERM`/`SIGKILL`) to eliminate orphaned background MCP processes
- **Judgment Status & Execution Errors Filter**: filter by `all`, `errors` (crashed, non-zero exit, timeout), `judged`, `unjudged`, `passed`, or `failed` with two-way URL query parameter synchronization (`?q=`, `?agent=`, `?variant=`, `?version=`, `?model=`, `?case=`, `?judge=`, `?time=`, `?groupBy=`)
- **Interactive Metric Cards**: click the "Execution errors" summary metric card to instantly filter to crashed/failed processes
- **Bulk Retry & Replace**: select multiple failed runs or execution errors and retry them all in-place with parallel concurrency streaming
- Select one or many runs with bulk deletion, judgment, retry, export, and grouped execution
- Retry & replace failed runs in-place with live execution streaming
- Configure agent, model, timeout, and parallel workers for new runs (Claude, Codex, OpenCode, Antigravity/AGY) with automatic provider prefix normalization (e.g. `opencode/big-pickle`)
- Run an LLM judge (Claude, Codex, OpenCode, Antigravity/AGY) in parallel over selected results with real-time log streaming
- Preserves judge history in `result.judgments[]` with structured `must` and `mustNot` breakdown cards
- Shows score/pass status from the latest judge result with high-visibility badge indicators
- Edit eval case JSON directly in the UI
- Add notes/tags/model metadata to result files
- Raw JSON, stdout, stderr, exit code, signal, command, rubric and reason views
- Export selected results as JSON
- Dynamic auto-refresh with accelerated polling during active executions
- Summary metrics: run count, skill vs baseline ratio, cases, judged count, pass rate, failure rate, execution errors, agent count
- No npm install or frontend build step

## Install in your repository

Copy this directory to:

```text
tools/eval-dashboard/
```

The server assumes the repository root is one directory above `tools/eval-dashboard`.
If you place it elsewhere, set `EVAL_REPO_ROOT`.

Because this package is usually at `tools/eval-dashboard`, the most reliable invocation is:

```bash
node tools/eval-dashboard/server.mjs
```

OR

```bash
npm run eval:dashboard
```

Open:

```text
http://127.0.0.1:4317
```

## Your current runner

The dashboard searches these runner paths:

```text
evals/runners/run-agent.mjs
scripts/run-agent.mjs
evals/run-agent.mjs
run-agent.mjs
```

If yours is elsewhere:

```bash
EVAL_RUNNER=path/to/run-agent.mjs \
EVAL_REPO_ROOT="$PWD" \
node tools/eval-dashboard/server.mjs
```

## Strongly recommended runner patch

Your current `run-agent.mjs` supports `--model`, but does not persist it in the result JSON.

Add this field to `record`:

```js
const record = {
  id: testCase.id,
  skill: testCase.skill,
  agent: args.agent,
  model: args.model ?? null,
  startedAt,
  // ...
};
```

The dashboard will annotate runs launched from its UI when an explicit model was selected, but CLI-created historical runs cannot be reliably assigned to a model if the runner did not record it.

## Optional package.json scripts

```json
{
  "scripts": {
    "eval:dashboard": "node tools/eval-dashboard/server.mjs"
  }
}
```

Then:

```bash
EVAL_REPO_ROOT="$PWD" npm run eval:dashboard
```

## Configuration

```bash
PORT=4317
EVAL_REPO_ROOT=/absolute/path/to/repo
EVAL_RESULTS_DIR=.eval-results
EVAL_CASES_DIR=evals/cases
EVAL_RUNNER=scripts/evals/run-agent.mjs
```

## LLM judging

Select result rows → **Judge selected** → choose the judge agent/model.

The judge receives:

- eval id / skill
- agent / model
- exit code
- rubric
- eval reason
- stdout
- stderr

It must return structured JSON. The dashboard appends the outcome:

```json
{
  "judgments": [
    {
      "judgedAt": "...",
      "judgeAgent": "claude",
      "judgeModel": "...",
      "verdict": {
        "score": 5,
        "maxScore": 5,
        "pass": true
      }
    }
  ]
}
```

This preserves multiple judge runs instead of overwriting prior scoring.

### Judge containment

Graded stdout/stderr is untrusted text: an evaluated agent can emit content that tries to
instruct the judge (raise the score, ignore the rubric, read a file, call a URL). The judge
prompt therefore fences every untrusted region with `<<<UNTRUSTED_AGENT_OUTPUT>>>` markers and
instructs the judge to treat the fenced text as data only, and the judge process is launched
without tool access where the CLI supports it:

| Judge | Containment |
| --- | --- |
| `claude` | `--disallowed-tools` for Bash, Edit, Write, NotebookEdit, Read, Glob, Grep, WebFetch, WebSearch, Task |
| `codex` | `--sandbox read-only` |
| `opencode` | None available — `opencode run` has no flag to disable tools |

Prefer `claude` or `codex` when judging output from an agent or repository you do not control.
Prompt fencing is mitigation, not a guarantee; the tool restrictions are what actually bound
the blast radius.

## Deterministic Content-Addressable Versioning

Traditional benchmark harnesses track runs using the repository git commit (`git HEAD`). However, any unrelated repository change (such as editing docs, dashboard CSS, or CI scripts) changes `git HEAD`, fragmenting results and invalidating smart skip caching.

This dashboard and runner use **deterministic content-addressable fingerprints**:

- **`skillHash`**: SHA-256 hash of all files in `skills/<skill_name>/` (or `'baseline'` for control arm runs).
- **`caseHash`**: SHA-256 hash of canonical test case definitions (`prompt`, `rubric`, `intent`).
- **`evalFingerprint`**: SHA-256 composite fingerprint of `caseHash + skillHash + variant`.

### Benefits
- **Zero Drift**: Modifying files outside `skills/` and `evals/cases/` does not change the fingerprint.
- **Smart Skip (True Caching)**: `--skip-passed` verifies `evalFingerprint === currentCaseFingerprint` to skip already-passing runs on identical code.
- **Content Version Grouping**: Group results by `evalFingerprint` or `skillHash` in the dashboard to see historical benchmark evolution.

## Target Groups & Batch Execution Matrix

When multiple rows with different agents, variants, or models are selected:
1. Clicking **Run evals** automatically groups selections into clean cards by `[Agent · Variant · Model]`.
2. Each group displays its associated test cases with individual checkboxes and quick **All / None** selectors.
3. Clicking **Start run** dispatches the batches to `/api/run`, which runs them sequentially under real-time task tracking.
4. Users can optionally check **"Override with single uniform config"** to force all selected cases onto a single model/agent.

## Security

The server binds only to `127.0.0.1`.

It intentionally has write/execute endpoints, so do not expose it publicly. Paths are constrained to the configured eval/results directories and commands are executed with `spawn(..., { shell: false })`.

## Recommended next improvements

If this becomes a long-lived benchmark tool, the next useful additions are:

1. Result comparison view (same test case across agents/models)
2. Judge-consensus mode (2-3 judges, median/majority score)
3. Trend charts by commit / model / skill
4. Cost/token/latency fields from agent CLIs
5. Quarantine/flakiness tracking across repeated runs
6. Baseline-vs-candidate regression highlighting
7. Per-rubric-item aggregate failure heatmap
8. Import/export benchmark bundles
9. CI mode that emits a static HTML report artifact
