---
kind: "issue"
number: 73
title: "Stop workflow-pr from committing changes that no review round saw"
state: "closed"
state_reason: "completed"
labels: ["bug"]
author: "tmathura"
created_at: "2026-12-23T20:18:11Z"
closed_at: "2026-12-25T09:35:26Z"
url: "https://github.com/tmathura/claude-runway/issues/73"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
---

# Issue #73: Stop workflow-pr from committing changes that no review round saw

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-23T20:18:11Z, https://github.com/tmathura/claude-runway/issues/73

## Problem

Check 4 of `.claude/skills/workflow-pr/SKILL.md:20` says: "`git status --porcelain` is empty. If not, run `workflow-commit` first." The skill then pushes that commit. It comes after the last review round, so no reviewer and no test saw it, and the PR can merge with it. The check also fails on an untracked file that has nothing to do with the ticket, though a push sends only commits.

The open #189 of copilot-plugin-cc describes the same defect.

## Expected behaviour

`workflow-pr` never makes a commit. A change of the ticket that is not committed stops the push. An unrelated untracked file does not.

## Solution requirements

- Planning: Claude plan mode. No mod file changes, so this is not a release.
- Line numbers here are at commit `434fa2a`. Earlier tickets can move the text, so find it by its section.
- Check 4: a tracked change, or an untracked file that the ticket made, stops the push and is named. Under `workflow-auto` the ticket is Not done.
- An untracked file that is not the ticket's is listed, and the push goes on. Say how this fits with the rules on untracked files in `.claude/skills/workflow-manual/SKILL.md:31` and `.claude/skills/workflow-auto/SKILL.md:219`.
- Step 8 and the push step of the PR review loop: the caller commits such a change and runs a review round before it calls `workflow-pr`.
- The commit of the spec review page still needs no round. The export branch does not change.
- #60 changes how the skill finds the PR. Run it first. Its rule stands: a closed PR means that a new one is opened. When you do #60 or this ticket, also leave out PRs from forks and name the closed PR in the report.

## Acceptance criteria

- [ ] `workflow-pr` has no path that commits.
- [ ] An uncommitted change of the ticket stops the push, and the report names it.
- [ ] An unrelated untracked file does not stop the push.
- [ ] A page commit and an export branch still push.
- [ ] `npm run build`, `npm test` and `npm run check-version` pass.


## Plan comparison

- **Agree:** Codex, Copilot CLI and this plan name the same cause: check 4 treats every change alike and commits it after the last review. All three let the callers commit and review, stop on a change of the ticket, and only list an untracked file that is not the ticket's. When it is not clear whose a file is, the push stops.
- **Taken from Codex:** `--untracked-files=all`, so that each file in a new folder is named.
- **Differ, `resume.md`:** Codex and Copilot CLI add a rule for a worktree that has the lookup of #60 and the old check 4. This plan leaves it out, because no such worktree exists.
- **Differ, `REFERENCE.md`:** only this plan changes the page step, which could also commit Markdown that no review saw.
- **Differ, the test:** Codex also wants pushes in a sample repo. The rules are text that Claude follows, so a test can hold only the text.
- **Added by the plan review:** the page commit asks nothing about an untracked file that is not the ticket's, and `workflow-commit` holds that rule (Codex, Copilot CLI). A late change goes back to a step that runs the commands (Codex). Test rows for each rule (Copilot CLI). The full `npm test` (Codex).
  An untracked file in the planning folder counts as the ticket's, because the page builder reads it (Codex).
- **Rejected in the plan review:**
  - Codex: a note that a reviewer is not available also runs `workflow-pr`, which could push a local commit: the loop makes no commit while it waits, and the head that it waits for is the local `HEAD`.
  - Codex: a test change is "Not done" in `workflow-auto`: that row is about a test that would have to change its meaning. New rows are the tests of this ticket.
  - Codex: a push for each case in a sample repo: the rules are text that Claude follows, and a test can hold only the text.
  - Copilot CLI: a clean checkout can hold a commit that no review saw, when somebody commits by hand and runs `workflow-pr` alone: `main` does the same, and the issue is about the commit that the skill makes.
  - Copilot CLI: more than 3 hand-written files: `workflow-auto` goes on in this case, and the issue names most of these files.
  - Codex: a page step that was cut off with the page staged fails when it runs again in the same session: `main` does the same, it stops safely, and a resume clears the page.

Plan review: 3 rounds, Codex needs-attention, Copilot CLI approve; exit: no finding changed a requirement or a contract
