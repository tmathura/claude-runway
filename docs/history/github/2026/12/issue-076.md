---
kind: "issue"
number: 76
title: "Limit the CI wait before a merge, and rerun an unrelated failed job once"
state: "open"
state_reason: null
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-23T20:18:21Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/76"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria"]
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
