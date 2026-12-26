---
kind: "issue"
number: 93
title: "Pause the macOS job in CI"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-23T20:38:04Z"
closed_at: "2026-12-23T20:44:05Z"
url: "https://github.com/tmathura/claude-runway/issues/93"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria"]
---

# Issue #93: Pause the macOS job in CI

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-23T20:38:04Z, https://github.com/tmathura/claude-runway/issues/93

## Problem
GitHub often gives the job `CI (macos-latest)` no runner. The job then waits about 15 minutes and is cancelled with "The job was not acquired by Runner of type hosted even after multiple attempts". It is a required check on `main`, so it blocks PRs that have no fault. It happened on 2026-12-22 on #57 (run 51019368987): the Ubuntu and Windows jobs passed in a minute, and the macOS job was cancelled after 15 minutes.

## Expected behaviour
For now, CI runs on Ubuntu and Windows only, and a PR can merge without a macOS job.

## Solution requirements
- Take `macos-latest` out of the matrix in `.github/workflows/pull-request-ci.yml`.
- Take `CI (macos-latest)` out of the required checks of the ruleset on `main`. The other rules stay.
- Correct each text that says CI runs on macOS: the constitution, `docs/development.md` and `.claude/skills/workflow-common/REFERENCE.md`. History and merged spec folders stay as they are.
- The mod must still work on macOS (constitution, Principle IV). Code and tests for macOS stay.
- Say in `docs/development.md` how to turn the job on again, and in which order.

## Acceptance criteria
- [ ] A PR gets the jobs `CI (ubuntu-latest)` and `CI (windows-latest)`, and no macOS job.
- [ ] The ruleset requires these two jobs, and nothing else in it changed.
- [ ] No rule or current doc says that CI runs on macOS today.
- [ ] `docs/development.md` says how to turn the macOS job on again.
