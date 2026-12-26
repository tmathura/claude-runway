---
kind: "issue"
number: 76
title: "Limit the CI wait before a merge, and rerun an unrelated failed job once"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-23T20:18:21Z"
closed_at: "2026-12-25T19:54:17Z"
url: "https://github.com/tmathura/claude-runway/issues/76"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
---

# Issue #76: Limit the CI wait before a merge, and rerun an unrelated failed job once

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-23T20:18:21Z, https://github.com/tmathura/claude-runway/issues/76

## Problem

- Step 9 waits with `gh pr checks <n> --watch` and no time limit (`.claude/skills/workflow-manual/SKILL.md:252-253`). A check that never ends blocks the run, and under `workflow-auto` nobody sees it.
- In a manual run, a failed check always goes to **Fix first** (`.claude/skills/workflow-manual/SKILL.md:280-282`), also when the PR did not cause it. Only `workflow-auto` reruns such a job once (`.claude/skills/workflow-auto/SKILL.md:259-261`). That happened with the macOS runners (#37).
- Nothing checks that the PR's base is `main`.

The open #194 of copilot-plugin-cc asks for the first two.

## Expected behaviour

The wait ends after a fixed time with a known result. In both modes, a failed job is sorted before anything is changed.

## Solution requirements

- Planning: Claude plan mode. No mod file changes, so this is not a release.
- Line numbers here are at commit `434fa2a`. Earlier tickets can move the text, so find it by its section.
- Run the watch in the background with an `exec sleep 1800` timer, as step 4 of the release run does. When the timer ends first, the PR is not ready: `workflow-manual` asks, `workflow-auto` marks the ticket Not done.
- Sort each failed check: caused by the branch, fix it. Not caused by it, cancelled, or no runner: rerun that job once with `gh run rerun --job <id>`. A second failure is real.
- Move the rerun rule from `workflow-auto` to Step 9, and leave a pointer.
- The export merge uses the same checks. A timeout there is a failed export.
- Add `baseRefName` to the readiness check, and to the check after the merge.
- #58 is another cause in the same place: the CodeQL scan never starts, and all listed checks are green. Name it, but do not solve it here.

## Acceptance criteria

- [ ] The CI wait has a time limit and a stated result when it runs out, for a ticket PR and an export PR.
- [ ] A manual run reruns an unrelated failed job once before it asks.
- [ ] A PR whose base is not `main` is not merged.
- [ ] The rerun rule is written in one place.
- [ ] `npm run build`, `npm test` and `npm run check-version` pass.


## Plan comparison

Codex and Copilot CLI each wrote a plan from the issue text alone.

- **All agree:** Step 9 holds the one rule for the wait, the sorting of a failed check and the one rerun. `workflow-auto` and the export point to it. The base is read before and after the merge. A check that never starts for CodeQL is another case (#58).
- **Different:** Codex gives the rerun only the rest of the first 30 minutes. The plan gives each wait its own 30 minutes, because a rerun late in the first wait would fail for no reason. There is one rerun only, so the whole wait still has an end.
- **Taken from Codex:** the limit of one rerun also holds for the readiness check just before the merge.

Changed by the plan review:

- The jobs are rerun with `gh run rerun <run id> --failed` and not with `--job`. The `attempt` number of the run then shows on GitHub that the one rerun is used, also after a resume. A run with one failure that the PR caused gets no rerun, because the fix starts a new run (Codex, Copilot CLI).
- The rules read how each job ended, because a job with no runner has no log (Codex).
- The base is read once more just before the merge command (Codex).
- A time-out or a wrong base just before the merge has the same result as in the first check (Codex).

Rejected:

- Codex: a check that ends in the same moment as the timer still counts as a time-out: the last read shows that all checks passed, so the PR is ready.
- Copilot CLI: a job that still waits for a runner after 30 minutes is rerun: the issue says that a wait that runs out makes the PR not ready, and GitHub does not rerun a job of a run that has not ended.

Plan review: 1 round, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract
