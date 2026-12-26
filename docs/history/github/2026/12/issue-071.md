---
kind: "issue"
number: 71
title: "Close the gaps in what the history export reads and checks"
state: "closed"
state_reason: "completed"
labels: ["bug"]
author: "tmathura"
created_at: "2026-12-23T20:18:04Z"
closed_at: "2026-12-25T03:25:18Z"
url: "https://github.com/tmathura/claude-runway/issues/71"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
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
- An existing raw copy that cannot be read (for example, no permission) ends the export with an uncaught error and exit 1, not with exit 2. `writeAll` reads the file for its comparison with no error handling.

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

Scope change, 2026-12-25: the raw copy that cannot be read was added. CodeRabbit found it in the PR review of #70 (PR #120), and it was on `main` before that PR.

## Plan comparison

- **All plans agree:** check drafts and export PRs but write no copy; the repo and the base count for an export PR; page the threads and their comments; list the PRs before the fetch; one time limit in the present `run` helper; exit 2 for a copy that cannot be read; the Testing line only after step 10; the exact title before the merge; tests of the workflow text.
- **From Codex:** when step 10 has to run again, the old result comes out of the PR body first.
- **From Claude:** the paging that `gh` has itself, not an own loop; a secret in a draft release is reported but does not stop the export, because it is not public.
- **Added by the plan review** (Codex, Copilot CLI): the read error in `readCopy`; a stopped `git show` is not "no such file" (Codex); no version read for an export PR (Codex); the failure cases of steps 10 and 11, and more test cases; the title check before step 10 too (Codex); the file names that the export reads (Copilot CLI, Codex).
- **Rejected in the plan review:** old `draft: true` copies in the record (Codex): there are none, and none can come. A read error in `check` after the writes (Codex): the same run has just read each raw copy, and `main` does this. Reading the PR body again after an edit that failed (Codex, Copilot CLI): the result is written only after the check passed, so a lost answer leaves a true line, and a failed edit stops the merge.
- **Dropped:** deleting the copy of a release that became a draft again (Copilot CLI): such a copy stays with `gone: true`, as for each release that GitHub no longer shows, because the history keeps what was public. A bug folder for this ticket (Copilot CLI): the issue names Claude plan mode. A child process that is started async and stopped with its whole process tree: more code than the git low-speed limit, with no case that needs it.

Plan review: 4 rounds, Codex needs-attention, Copilot CLI approve; exit: no finding changed a requirement or a contract
