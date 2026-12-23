---
kind: "issue"
number: 66
title: "Split workflow-manual into step files read at the step that needs them"
state: "open"
state_reason: null
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-23T20:17:50Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/66"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria"]
---

# Issue #66: Split workflow-manual into step files read at the step that needs them

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-23T20:17:50Z, https://github.com/tmathura/claude-runway/issues/66

## Problem

`.claude/skills/workflow-manual/SKILL.md` is one file of 21,213 bytes. Each run loads all of it at its start and after each summary. "Resume" (`.claude/skills/workflow-manual/SKILL.md:72-96`) is needed only for a ticket that has a branch. Steps 8 to 9 (`.claude/skills/workflow-manual/SKILL.md:220-334`, about 8 KB) are needed only at the end.

copilot-plugin-cc did this in its #205.

## Expected behaviour

`SKILL.md` keeps the input, the ask rules, the step list and the short steps. The long parts are in files next to it, each behind a stub of one or two lines.

## Solution requirements

- Planning: Claude plan mode. No mod file changes, so this is not a release.
- Line numbers here are at commit `434fa2a`. Earlier tickets can move the text, so find it by its section.
- `resume.md`: "Resume". `pr-and-merge.md`: Steps 8, 8b and 9.
- `plan.md` for the Spec Kit parts of Step 1 saves about 1 KB only. Make it only if the numbers in the plan show that it is worth a file.
- Move the text word for word. Change only pointers. Keep this repo's own text in Step 9 points 7 and 8 (the band reading, `publish answer:`, the export record).
- A checkout from before the split has no `resume.md`. Say what a resume does then, because the rule for old branches (`.claude/skills/workflow-manual/SKILL.md:87-93`) cannot help from a file that is not there.
- Update the index of #65, the pointers in `workflow-auto`, the export's merge step, the hook of #64 with its test, and `docs/development.md`.

## Acceptance criteria

- [ ] `SKILL.md` has a stub for each moved part, and the index names the new files.
- [ ] A word diff in the PR shows that only pointers changed.
- [ ] The PR gives the size of `SKILL.md` before and after, and the bytes of a fresh start.
- [ ] The hook names the file of the step the session is on, and the test passes.
- [ ] `npm run build`, `npm test` and `npm run check-version` pass.

Depends on #65
