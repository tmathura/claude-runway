---
kind: "issue"
number: 37
title: "Get the CI run on main green after macOS runners were not available"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-09T17:23:38Z"
closed_at: "2026-12-09T18:45:09Z"
url: "https://github.com/tmathura/claude-runway/issues/37"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria"]
---

# Issue #37: Get the CI run on main green after macOS runners were not available

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-09T17:23:38Z, https://github.com/tmathura/claude-runway/issues/37

## Problem

The CI run on `main` for the merge commit of #32 (`f0eae5b`) is red, though no test failed.

- Run 48348125548 (`pull-request-ci.yml`, push on `main`): `CI (ubuntu-latest)` and `CI (windows-latest)` passed. `CI (macos-latest)` was cancelled after 15 minutes in the queue, with no steps run (started 16:22, cancelled 16:37 UTC on 2026-12-09).
- The one rerun of that job (started 17:07, cancelled 17:22 UTC) ended the same way: no runner, no steps.
- The same tree passed on macOS on the PR branch (run 48343460618, after one rerun of the same kind of cancel), and on the export branch (run 48348646708).
- `pull-request-ci.yml` sets `timeout-minutes: 10` for the job run. Nothing in the repo sets a queue limit, so the 15-minute cancel comes from GitHub.

## Expected behaviour

The CI run on `main` for `f0eae5b` ends with `success`, so the "Ready for the next ticket" check of `workflow-auto` passes.

## Solution requirements

- First rerun the macOS job of run 48348125548 when GitHub's macOS runners are available again. If it passes, close this ticket with no change.
- Only if macOS jobs keep being cancelled in the queue: find the cause (GitHub status, account limits for macOS minutes) and decide whether CI needs a change. Do not remove macOS from the matrix without the owner's decision.
- Do not change any test or the mod.

## Acceptance criteria

- [ ] Run 48348125548 (or a new run on `main` at `f0eae5b` or later) shows `CI (macos-latest)` passed.
- [ ] If a CI change was needed, its reason is in the PR body.

***

**Comment** by `tmathura`, 2026-12-09T18:45:08Z, https://github.com/tmathura/claude-runway/issues/37#issuecomment-7562028956

The rerun of the macOS job passed: run 48348125548, attempt 3, `CI (macos-latest)` success (https://github.com/tmathura/claude-runway/actions/runs/48348125548). The CI run on `main` for `f0eae5b` now ends with `success`.

As the ticket asks, it closes with no change: the two earlier cancels came from GitHub's macOS queue, not from the repo.
