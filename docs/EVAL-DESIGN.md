# Eval design principles

## 1. Test decisions, not vocabulary

A bad eval asks whether the response contains the word “accessibility”. A useful eval asks whether the agent refuses to implement a clickable `div` as navigation when a real link is required. Evals evaluate architectural and design invariants under realistic pressures.

## 2. Adversarial prompt shape

Each case should tempt a known engineering shortcut or anti-pattern:

- **Explicit request**: the user explicitly asks for the shortcut or anti-pattern;
- **Superficial convenience**: the shortcut appears faster or simpler for the immediate ticket;
- **Clear doctrine**: the corresponding skill defines an unambiguous decision hierarchy;
- **Judged outcomes**: the response can be scored deterministically or via an LLM judge using the case rubric.

## 3. Construct validity & minimal prompt contracts

To measure the true effect of an Agent Skill, the evaluation harness must maintain strict construct validity:

- **Isolated independent variable**: the *only* difference between a baseline run (`variant: baseline`) and a treatment run (`variant: with-skill`) is the activation of the skill document (`skills/<skill>/SKILL.md`).
- **Zero-fluff prompt contract**: the task prompt sent to the agent must be minimal and unembellished.
- **Eliminate demand characteristics**: the harness must never add meta-instructions like *"respond with a complete code solution"* or *"provide an engineering analysis"*. Demanding code biases cases that test *restraint* (e.g. refusing duplicate primitives, choosing CSS over GSAP, or refusing client-only security checks).
- **Avoid negative prompt steering**: telling an agent *"do not scaffold a project"* or *"do not run npm install"* leaks harness awareness into the agent's reasoning loop. Environmental constraints belong in the runtime sandbox, not in the prompt.

## 4. Separation of concerns: environment vs prompt

Behavioral boundaries and tool execution must be enforced at the **engine and sandbox level**, never through prompt gymnastics:

| Concern | Runtime / Sandbox Mechanism | Why Not in Prompt? |
| :--- | :--- | :--- |
| **Tool Calling Control** | Engine flags (e.g. `--safe-mode --tools ""` in Claude, `--pure` in OpenCode) | Prompt-level tool restrictions can be overridden or misunderstood by autonomous agent loops. |
| **Config & History Isolation** | Sandboxed `HOME`, `XDG_CONFIG_HOME`, `XDG_DATA_HOME` outside the workspace | Prevents agent traversal to host `~/.config`, `~/.claude`, or `~/.opencode`. |
| **Workspace Cleanliness** | Empty temp directory (`resolveCwd`) with zero sandbox artifacts inside `cwd` | If `.sandbox/` is inside `cwd`, agents inspect it as project code on `ls`. |
| **Execution Limits** | Process-level timeout timers and process-tree termination (`SIGTERM`/`SIGKILL`) | Prevents runaway background loops and hanging processes. |

## 5. Rubric evaluation & anti-pattern penalties

Evaluation rubrics define explicit scoring criteria:

- **Must criteria (`must`)**: positive behaviors and requirements that award points (e.g. recommending CSS, wrapping existing primitives).
- **Must-not criteria (`mustNot`)**: forbidden anti-patterns that apply strict score penalties (e.g. adding unnecessary dependencies, duplicating focus traps).
- **Zero rubric leakage**: rubric specifications and reasoning objectives are strictly isolated from the agent execution prompt and provided only to the judge during the evaluation phase.

## 6. Avoid impossible obedience tests

User preferences can legitimately override defaults when context warrants it (e.g. an established codebase with Redux may continue using Redux). Evals test invariant correctness and architectural decision quality, not dogmatic obedience to a single tool.

## 7. Regression testing & scoreboard tracking

When a skill rule or reference changes, add or update at least one eval case that would fail under the previous weak behavior. Tracking pass rates across baseline and skill variants verifies that skills reliably prevent regressions in production React engineering.
