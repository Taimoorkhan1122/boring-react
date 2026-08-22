# Recommended `run-agent.mjs` additions

The dashboard works with your existing runner. These small changes make the data much more useful.

## 1. Persist model

Add `model` to each result:

```js
const record = {
  id: testCase.id,
  skill: testCase.skill,
  agent: args.agent,
  model: args.model ?? null,
  startedAt,
  command: displayCommand(args.agent, command),
  exitCode: result.status,
  signal: result.signal,
  stdout: result.stdout ?? '',
  stderr: result.stderr ?? '',
  rubric: testCase.rubric,
  reason: testCase.reason
};
```

## 2. Classify execution failures separately from eval failures

```js
status:
  result.error || result.status !== 0
    ? 'execution-error'
    : 'completed',
```

An OpenCode/Claude/Codex infrastructure failure should not count as a rubric failure.

## 3. Record duration

Before spawn:

```js
const startedMs = Date.now();
```

After spawn:

```js
durationMs: Date.now() - startedMs,
```

## 4. Record git identity

Useful fields:

```js
git: {
  commit: '<git rev-parse HEAD>',
  branch: '<git branch --show-current>',
  dirty: true
}
```

Prefer collecting these in the runner once rather than asking agents.

## 5. Prevent eval leakage

Your earlier OpenCode run read:

```text
evals/cases/derived-state-no-effect.json
```

That exposes the rubric to the agent.

For reliable behavioral evals, execute the agent in a prepared workspace containing the skill + fixture/source files but not:

```text
evals/cases/
.eval-results/
```

or otherwise deny those paths to the evaluated agent.
