---
kind: "issue"
number: 64
title: "Add the after-compaction hook and the 400k compaction window to shared settings"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-23T20:17:45Z"
closed_at: "2026-12-24T12:02:12Z"
url: "https://github.com/tmathura/claude-runway/issues/64"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
---

# Issue #64: Add the after-compaction hook and the 400k compaction window to shared settings

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-23T20:17:45Z, https://github.com/tmathura/claude-runway/issues/64

## Problem

A summary of a long conversation (a compaction) can drop rules that live only in the skill files. Each skill says "Read it again after each summary" (`.claude/skills/workflow-manual/SKILL.md:9`), but a summary can drop that sentence too. A summary can also turn the output of a check into the word "clean", and a later step then records a check with no proof. Nothing tells the session to read the ticket's spec or bug notes again. The repo has no tracked `.claude/settings.json`.

copilot-plugin-cc added the hook in its #166. Its open #209 asks for the planning notes.

## Expected behaviour

After each compaction, a hook gives the session the rules to read again. A session on a ticket branch also reads that ticket's planning folder.

## Solution requirements

- Planning: Claude plan mode. No mod file changes, so this is not a release.
- Line numbers here are at commit `434fa2a`. Earlier tickets can move the text, so find it by its section.
- Add a tracked `.claude/settings.json` with `CLAUDE_CODE_AUTO_COMPACT_WINDOW` set to `400000`, and a `SessionStart` hook with the matcher `compact`. Check in the Claude Code docs that the window is capped at the model's own window.
- Keep the hook text inline (`cat <<'EOF'`). A script by path could run a worktree's copy.
- The hook text says:
  1. Do nothing when the session runs no workflow skill.
  2. Read again the reference, the skill whose step you are on, and each skill that called it. Under `workflow-auto`, always `workflow-auto` and `workflow-manual`.
  3. Read again the scratchpad files of the step: `workflow-auto-report.md` under `workflow-auto`, and an open export record, which goes on by "Resume after a summary" (`.claude/skills/workflow-common/REFERENCE.md:1139`).
  4. Read the ticket's planning folder: `spec.md` and `tasks.md`, or `assessment.md` and `fix.md`.
  5. A check counts only when it ran after the compaction, or when the summary quotes its output. For a release step, the release run record is the proof.
- `workflow-auto` answers the overwrite of `test.md` with yes for a run that the hook asks for too (`.claude/skills/workflow-auto/SKILL.md:222`).
- Add to `CLAUDE.md`, in a few lines: what the two settings do; read the ticket's planning folder at session start on a ticket branch; a spec describes a change, and the code is the truth for today.
- Add `tests/shared-settings.test.mjs`: the file parses, the hook names files that exist, and the text is inline.

## Acceptance criteria

- [ ] `.claude/settings.json` is tracked and holds the hook and the window.
- [ ] The hook command prints its text and exits 0 from the repo root and from a subfolder, in Git Bash on Windows (shown in the PR body).
- [ ] The hook text has the five points, and the test checks it.
- [ ] `CLAUDE.md` has the session-start rule.
- [ ] The PR body says whether a live `/compact` was tried.
- [ ] `npm run build`, `npm test` and `npm run check-version` pass.


## Plan comparison

Claude, Codex and Copilot each planned from the issue text alone (2026-12-24).

- All three plans agree: the inline `cat <<'EOF'` hook in a tracked `.claude/settings.json`, the
  wider `test.md` answer in `workflow-auto`, the lines in `CLAUDE.md`, the new test file, no script,
  no mod file and no release. Codex and Copilot also read in the Claude Code docs that the window is
  capped at the model's own window.
- Copilot asked for a test that runs the hook command from the root and from a subfolder. Claude
  had planned this by hand only. Taken: the test runs it with `sh`, and is skipped where there is
  no `sh`.
- Codex named the same files with no other option. Copilot named a separate script as easier to
  maintain, and rejected it, because the issue does.
- Claude added two sentences to the point about checks, so that it does not start work twice: a call
  that still runs in the background is waited for, and a review loop whose end is recorded stays
  ended. Claude also added the two files to `NOTICE`, because they follow the ones in
  copilot-plugin-cc.
- The plan review changed the hook text. It now points to the rules for a call that can still run,
  for a review loop that ended and for an export record, and does not restate them. It finds the
  planning folder by the last line of the issue, then by the issue number. The answer to the
  `test.md` question stays in `workflow-auto` only, so `workflow-manual` still asks. The shell test
  may not be skipped in CI. A real `/compact` is tried in a headless session.
- Rejected in the plan review: Codex: more than 3 hand-written files: `workflow-auto` lifts that
  limit. Codex: test that the managed `speckit-bug-test` skill reaches the question: it asks the same
  question on `main` today, and #64 does not change it. Codex and Copilot: tests for the failure
  branches of the shell test: a test of a test adds nothing.

Plan review: 2 rounds, Codex needs-attention, Copilot needs-attention; exit: no finding changed a requirement or a contract
