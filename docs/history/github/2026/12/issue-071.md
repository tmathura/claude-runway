---
kind: "issue"
number: 71
title: "Close the gaps in what the history export reads and checks"
state: "open"
state_reason: null
labels: ["bug"]
author: "tmathura"
created_at: "2026-12-23T20:18:04Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/71"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria"]
---

# Issue #71: Close the gaps in what the history export reads and checks

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-23T20:18:04Z, https://github.com/tmathura/claude-runway/issues/71

## Problem

A comparison of `scripts/history.mjs` with the version in copilot-plugin-cc shows these gaps. They come from reading the code, so confirm each one with a test first.
- Draft releases are read and written to the public record (`scripts/history.mjs:598-611`).
- The text of an export PR is never checked for sensitive text (`:520-527`).
- The test for an export PR ignores the head repo and the base, so a PR from a fork can stay out of the record (`:433-440`).
- A PR with more than 100 review threads stops every export (`:547-550`).
- `gh` and `git` calls have no time limit, so a run can hang.
- `git fetch` runs before the PR list, so a PR merged in between breaks the read of its version.

Two rules of the export steps are weak too. The export PR body claims that the last check "ended with exit 0 and changed nothing" when the PR is opened, before that check runs (`.claude/skills/workflow-common/REFERENCE.md:1433-1434`). Nothing checks the exact title before the merge, and the export knows its own PRs by that title.

## Expected behaviour

The export writes only what is public, checks all the text it reads, does not hang, and its PR says only what was done.

## Solution requirements

- Planning: Claude plan mode. No mod file changes, so this is not a release.
- Line numbers here are at commit `434fa2a`. Earlier tickets can move the text, so find it by its section.
- Fix each confirmed gap, with a test that uses the fake `gh`. Drop a gap that a test disproves, and say so in the PR.
- Draft releases are checked but never written.
- Write the Testing line only after step 10 ran. Check the exact title before the merge.
- Keep the export record, its resume and the removal by commit SHA (#50).
- Reading only changed items (copilot-plugin-cc #177) is left out on purpose. The updated time that it needs would break the last check of the export.

## Acceptance criteria

- [ ] Each gap has a test, or a line in the PR that says why it is none.
- [ ] A draft release does not reach `docs/history/`.
- [ ] A `gh` call that hangs ends with an error.
- [ ] The export PR's Testing line and title follow the new rules.
- [ ] `npm run build`, `npm test` and `npm run check-version` pass.
