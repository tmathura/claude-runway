---
kind: "issue"
number: 79
title: "Give the spec review and the assessment review their own focus text"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-23T20:18:29Z"
closed_at: "2026-12-25T21:16:25Z"
url: "https://github.com/tmathura/claude-runway/issues/79"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
---

# Issue #79: Give the spec review and the assessment review their own focus text

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-23T20:18:29Z, https://github.com/tmathura/claude-runway/issues/79

## Problem

One generic focus text serves a spec, a bug assessment and code (`.claude/skills/workflow-common/REFERENCE.md:337-338`). A spec review needs other checks than a code review. A spec folder is also reviewed before it is committed, and the review context can leave out a large untracked file. The largest spec file here is about 13 KB, so this has not happened yet, but nothing tells the reviewer to open the files.

The open #206 of copilot-plugin-cc asks for the same.

## Expected behaviour

Each kind of review has its own checks, and the reviewer reads each planning file directly, by its path.

## Solution requirements

- Planning: Claude plan mode. No mod file changes, so this is not a release.
- Line numbers here are at commit `434fa2a`. Earlier tickets can move the text, so find it by its section.
- Spec review: a requirement with no task, or a task with no requirement; files that contradict each other; an acceptance criterion that no test can prove; a contract change that the spec does not name; scope accepted only because the code works that way.
- Assessment review: the cause is shown in the code; the fix is the smallest one that removes it; the named tests would fail before the fix; the listed files are the ones that must change; the Constitution Check is honest.
- An assessment goes to the reviewers in a prompt file (`.claude/skills/workflow-manual/SKILL.md:125-127`), so its checks go there.
- The code review text does not change.
- Use the definition of a contract from #61.
- Fetch `origin/main` before a branch review, so that the base is not old.

## Acceptance criteria

- [ ] The review loop file has a spec text and an assessment text with these checks.
- [ ] Both name the folder's files by path and say to read them directly.
- [ ] The bug triage file points to the assessment text.
- [ ] `npm run build`, `npm test` and `npm run check-version` pass.

Run after #67, which moves the calls.


## Plan comparison

Codex and Copilot CLI each wrote a plan from the issue text alone.

- **All agree:** two ready texts in `REVIEW-LOOP.md`, one for a spec and one for an assessment, with the checks of the issue and the files by their path; the assessment text goes in the prompt file; the definition of a contract from #61; a fetch of `origin/main` before each branch review; a pointer in `BUG-TRIAGE.md`; no change to the text of a code review.
- **Different:** nothing in the approach.
- **Taken from both:** the text names every Markdown file that the planning folder has, also the ones in its subfolders. `workflow-manual` Step 1 points to the texts too.

Changed by the plan review:

- `origin/main` is fetched once at the start of the round, before any review starts, also when no local reviewer is ready. Two calls at the same time do not fetch (Codex, Copilot CLI).

Rejected:

- Codex: the assessment text must ask for a verdict, and both texts must name the real paths: the texts in the plan do so already.

Plan review: 1 round, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract
