---
kind: "issue"
number: 73
title: "Stop workflow-pr from committing changes that no review round saw"
state: "open"
state_reason: null
labels: ["bug"]
author: "tmathura"
created_at: "2026-12-23T20:18:11Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/73"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria"]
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
