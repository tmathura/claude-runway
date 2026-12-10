---
kind: "issue"
number: 42
title: "Check the release tag again just before each publish"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-10T07:42:51Z"
closed_at: "2026-12-10T12:07:38Z"
url: "https://github.com/tmathura/claude-runway/issues/42"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
---

# Issue #42: Check the release tag again just before each publish

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-10T07:42:51Z, https://github.com/tmathura/claude-runway/issues/42

## Problem

The release run does the tag check ("Tag check" in "Release run", `.claude/skills/workflow-common/REFERENCE.md`) before the run allows publishing, in "Result". The publish command in "Publishing" in the same file and in "Release" in `docs/development.md` does not do the check again just before `gh release create`.

- An owner who publishes by hand from `docs/development.md` does no tag check before the command.
- `workflow-manual` Step 9 point 7 asks the owner "Publish / Not now" after the run. Time can pass before the answer, and a tag `vX.Y.Z` can appear on another commit in that time.
- When the tag exists, `gh release create --target <merge commit>` uses the tag that exists and ignores `--target`. The release then goes out on the wrong commit. The check after `gh release create` finds this, but only when the release is already public.

The Codex and `code-review` rounds of #36 reported this; it was outside the scope of #36.

## Expected behaviour

Just before each `gh release create`, by the workflow or by the owner, the tag check runs again. The command runs only when the check shows no tag or a tag on the merge commit.

## Solution requirements

- "Publishing" in `REFERENCE.md` does the tag check just before the publish command, with the outcomes of "Result": a failed check or a tag that is not on the merge commit stops the publish, never moves the tag, and the release waits for the owner.
- "Release" in `docs/development.md` points to that check before its publish command.
- Do not change the tag check itself, the check after `gh release create`, or `gh release create`.

## Acceptance criteria

- [ ] "Publishing" says to do the tag check just before `gh release create`, and what each outcome gives.
- [ ] `docs/development.md` points to that check before its command.
- [ ] `npm test` passes.


## Plan comparison

Plans: Claude, Codex (blind), Copilot (blind).

- **Agree:** all three do the tag check of "Release run" again in "Publishing" in `.claude/skills/workflow-common/REFERENCE.md`, just before `gh release create` and after the preview and the owner's answer, with the outcomes of "Result": no tag or a tag on the merge commit runs the command; a failed check, or a tag that is not on the merge commit, does not publish, never moves the tag, and the release waits for the owner. All three add a pointer to that check in `docs/development.md` before its command. The tag check, the check after `gh release create` and the command stay as they are.
- **Differ:** Copilot splits the command block in "Publishing", so the summary and the preview come first and the check sits between them and `gh release create`. Copilot also names "Publishing" in the wait list of the `workflow-auto` "Publish the release" row, so a check that stops the publish there also stops a backlog run.
- **Taken:** both of Copilot's points. The split makes the order plain, and the `workflow-auto` row must stop the run for this wait too, as #36 did for the checks in "Result".
