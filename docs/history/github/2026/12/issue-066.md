---
kind: "issue"
number: 66
title: "Split workflow-manual into step files read at the step that needs them"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-23T20:17:50Z"
closed_at: "2026-12-24T14:22:18Z"
url: "https://github.com/tmathura/claude-runway/issues/66"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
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


## Plan comparison

- **All three agree:** cut by section; move the text word for word; `resume.md` and `pr-and-merge.md`; no `plan.md`, because it saves about 1 KB at most and a new ticket reads that text at once; update the index, `workflow-auto`, `EXPORT.md` step 11, the hook with its test, and `docs/development.md`.
- **Codex** gave the sizes: the two moves take 10,615 bytes out of `SKILL.md` before the stubs. It asked for the case of a resume that enters directly at Step 8b or 9.
- **Codex and Copilot** use the inline text of the older `SKILL.md` when a checkout has no split files. Taken.
- **Codex and Copilot** extend the existing index test. Claude's plan puts the two files in a list of their own under the table, because they are in another folder, and adds new tests. The existing test stays as it is.
- **The plan review added:** no merge of `origin/main` for an older worktree, because the merge stops on uncommitted work that can resume today; its own `SKILL.md` still has the sections. The hook also names the step file while a release run or an export runs inside Step 9, and its point 3 uses the same file. The tests check the older-checkout text and the pointer in `EXPORT.md` step 11.
- **Rejected in the plan review:** the file limit of Step 4 (Codex): `workflow-auto` goes on past it, and the issue names these files. New pointers in the texts of `REFERENCE.md` and `REVIEW-LOOP.md` that only name Resume or Step 8 (Copilot): they explain a rule and send nobody there, and the stubs and the index name the file.
- **Round 2 added:** `resume.md` says at its top to read `pr-and-merge.md` first when the run goes on at Step 8, 8b or 9, so the draft check is not missed (Codex); the PR gives the word diff, not only its result (Codex).
- **Rejected in round 2:** the case of a worktree with no workflow skills at all (Codex): the hook on `main` has the same limit today, and Resume point 4 brings the files in. A stop for a checkout where only the split file is missing (Copilot): that is a deleted tracked file, which `git status` shows, and the index test fails on it.

Plan review: 2 rounds, Codex needs-attention, Copilot needs-attention; exit: no finding changed a requirement or a contract
