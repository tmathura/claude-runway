---
kind: "issue"
number: 36
title: "Check the release tag with one tag check, also after the release is created"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-09T17:07:08Z"
closed_at: "2026-12-10T01:14:27Z"
url: "https://github.com/tmathura/claude-runway/issues/36"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
---

# Issue #36: Check the release tag with one tag check, also after the release is created

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-09T17:07:08Z, https://github.com/tmathura/claude-runway/issues/36

## Problem

The release run checks where a release tag points in two different ways.

- `.claude/skills/workflow-common/REFERENCE.md`, "Result" (about line 822): before publishing, the tag is checked with `git -C "$MAIN" ls-remote origin "refs/tags/vX.Y.Z" "refs/tags/vX.Y.Z^{}"`, and an annotated tag is read from its `^{}` line. #32 made Setup step 1 and the fourth case of "Record" use this same command.
- The same section, the last item of "Result" (about line 850): after `gh release create`, the release "counts as published only when it is not a draft and its tag points to the merge commit", checked with `gh release view vX.Y.Z`. That command does not show the commit of the tag, so this check cannot be done as written. A run can mark a release `published` without knowing where its tag points.
- The rule for the tag check is written out once in "Result" and pointed to from three other places. A reader must find it inside a long item about publishing.

The `code-review` round of #32 reported the second point; it was outside the scope of #32.

## Expected behaviour

Every check of where a release tag points uses one tag check: `git ls-remote` with full ref names, the commit from the `^{}` line for an annotated tag, a compare in lower case, and the same rule when the command fails. The check after `gh release create` uses it too.

## Solution requirements

- Write the tag check once in "Release run", as its own short paragraph, and make "Result", Setup step 1, the fourth case of "Record" and the check after `gh release create` point to it.
- After `gh release create`, a release counts as published only when `gh release view` shows it is not a draft and the tag check shows the merge commit.
- A tag check that fails (the command fails) never counts as a pass: the release waits for the owner, as "Result" says now.
- Do not change what counts as a published release in any other way, and do not change `gh release create` itself.

## Acceptance criteria

- [ ] "Release run" has one paragraph for the tag check, and every place that checks a tag points to it.
- [ ] The check after `gh release create` uses the tag check, not only `gh release view`.
- [ ] A dry run with the real commands for v0.1.2 shows the tag on `bec4a35` with the tag check.
- [ ] `npm test` passes.


## Plan comparison

Plans: Claude, Codex (blind), Copilot (blind).

- **Agree:** all three change only `.claude/skills/workflow-common/REFERENCE.md`. All three add one **Tag check** paragraph in "Release run" with the existing `git ls-remote` command (full ref names), take the `^{}` line for an annotated tag and the one line for a lightweight tag, compare in lower case, read empty output as no tag, and point the fourth case of "Record", Setup step 1 and both checks in "Result" to it. Each place keeps its own outcome for a failed command. After `gh release create`, the release counts as published only when `gh release view` shows no draft and the tag check shows the merge commit.
- **Differ:** Claude put the paragraph after **Record.**; Codex and Copilot put it before, so "Record" (which uses it) comes after it. Copilot also said in so many words that a failed command is never read as "no tag".
- **Taken:** the paragraph goes before **Record.**, and it says that a failed command is neither a pass nor "no tag". The dry run for v0.1.2 (all three plans) shows a lightweight tag on `bec4a35`.
