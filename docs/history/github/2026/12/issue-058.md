---
kind: "issue"
number: 58
title: "Start the CodeQL scan of a PR when GitHub does not start it"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-22T10:04:19Z"
closed_at: "2026-12-25T19:24:57Z"
url: "https://github.com/tmathura/claude-runway/issues/58"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
---

# Issue #58: Start the CodeQL scan of a PR when GitHub does not start it

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-22T10:04:19Z, https://github.com/tmathura/claude-runway/issues/58

## Problem

The ruleset on `main` merges a PR only when CodeQL has a result for its head. On 2026-12-22 GitHub
did not start the CodeQL scan when PR #56 and PR #57 were opened. PR #56 had every check green and
no open thread, and `mergeStateStatus` stayed `BLOCKED`. Closing and reopening it started CI again,
but not CodeQL. A push of an empty commit started the scan both times. On 2026-12-10 and
2026-12-11 the scan had started by itself for PRs #44 to #52.

The workflow skills do not name this case. "Step 9, the PR is not ready" in `workflow-auto` says
Not done when the cause is not in the PR, so a run can hold a finished ticket for a missing scan.
A late empty commit also starts all bot reviews again, and CodeRabbit gives one review per hour.

## Expected behaviour

A run sees a missing CodeQL scan soon after the PR is opened, starts it in a known way, and does
not lose a round of bot reviews or hold the ticket for it.

## Solution requirements

- Say in `.claude/skills/workflow-common/REFERENCE.md` how to see that no CodeQL run exists for the
  head of a PR, and when to look (right after the PR is opened or pushed).
- Say how to start it. Find out first why GitHub no longer starts it when a PR is opened, and prefer
  a repo setting or a workflow file over an empty commit if one works. A change of a repo setting
  needs the owner.
- Say how the review loops count a head that differs from the reviewed one only by an empty commit.
- Never merge around the ruleset.

## Acceptance criteria

- [ ] The skills say how a missing CodeQL scan is found and started, for a ticket PR and an export PR.
- [ ] `workflow-auto` does not mark a ticket as Not done only because the scan did not start.
- [ ] `npm test` passes.


## Plan comparison

Codex and Copilot CLI each wrote a plan from the issue text alone.

- **All agree:** one shared check for a CodeQL run on the exact head, right after a push and again before the merge, for ticket and export PRs; `workflow-auto` starts the scan before it holds a ticket; a head that differs only by an empty commit keeps its reviews; the ruleset is never bypassed.
- **Why GitHub did not start the scan:** a fault at GitHub, which GitHub reported and repaired on 2026-12-22 (https://www.githubstatus.com/incidents/m2td10j57zfm). Each ticket and export PR after #57 got its scan by itself.
- **Different:** Codex and Copilot CLI prefer a CodeQL workflow file in the repo. Not taken: the cause was not in the repo, and a workflow file would need the owner to turn the default setup off.
- **Taken from them:** no push while a reviewer still works on the present head (Codex); the reviewed head must be the only parent of the empty commit, with the same content (Codex, Copilot CLI).
- **From the plan review:** the report of GitHub about the fault; one more look just before the empty commit; the reviews and comments are read again before the merge (Codex); a resume does not start a new round for the empty commit (Codex, Copilot CLI); `workflow-commit` allows this empty commit (Copilot CLI); a second try after 30 minutes, before the run gives up. Rejected: a ticket whose scan never starts is never Not done (Codex): without a scan GitHub refuses the merge, so the run must end somewhere, and it says that the fault is at GitHub.

Plan review: 1 round, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract
