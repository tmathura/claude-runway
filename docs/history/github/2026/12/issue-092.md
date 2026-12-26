---
kind: "issue"
number: 92
title: "Post each plan review round as a comment on the issue"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-23T20:19:06Z"
closed_at: "2026-12-26T04:52:02Z"
url: "https://github.com/tmathura/claude-runway/issues/92"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
---

# Issue #92: Post each plan review round as a comment on the issue

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-23T20:19:06Z, https://github.com/tmathura/claude-runway/issues/92

## Problem

The rounds of a plan review live only in the session's scratchpad until the first commit (`.claude/skills/workflow-manual/SKILL.md:125-128`). A new session, or a session on another computer, cannot see which findings were rejected and why, so the reviewers raise them again. The `Plan review:` line of #61 gives only the result.

The open #181 of copilot-plugin-cc asks for this as one part of a larger record file. This ticket takes that part only, and it is optional.

## Expected behaviour

Each plan review round is a comment on the issue. The history export then brings it into the repo.

## Solution requirements

- Planning: Claude plan mode. No mod file changes, so this is not a release.
- Line numbers here are at commit `434fa2a`. Earlier tickets can move the text, so find it by its section.
- One comment for each round, in the form of #78: the verdicts, and one line for each finding.
- Rounds that ran before the issue exists are posted together once it exists.
- A resumed plan review takes its round number and its rejected findings from the comments of the owner's login.
- Check each comment for sensitive text before it is posted (#72).
- A comment never starts with `decision:`.
- No `review-rounds.md` file. The issue and the PR body hold the record.

## Acceptance criteria

- [ ] Each plan review round has its comment.
- [ ] A resumed plan review goes on with the next number and passes on the rejected findings.
- [ ] A comment from another login is ignored.
- [ ] `npm run build`, `npm test` and `npm run check-version` pass.

Depends on #72 and #78


## Plan comparison

Copilot CLI wrote a plan from the issue text alone. The plan of Codex is missing: its account hit the usage limit on 2026-12-25.

- **Both agree:** one checked comment for each round, in the form of #78; only the comments of the owner's login count; a resume takes the round number and the rejected findings from them; rounds before the issue exists are posted once it exists; no comment starts with `decision:`; no `review-rounds.md`; the history script does not change.
- **Different:** Copilot CLI posts the rounds from before the issue in `workflow-ticket`, and copies all comments into the PR body. The plan posts them from `workflow-manual`, because only that session has the rounds and `workflow-ticket` only makes the issue. It does not copy the comments, because the export of the issue brings them into the repo.

Changed by the plan review (all from Copilot CLI):

- A comment that could not be posted is posted before the next one, and the `Plan review:` line waits for all of them.
- Rounds from before the issue are posted also when `workflow-ticket` stopped after it made the issue.
- A read of the comments that fails twice stops the ticket.
- The comments are read before each try, so that no round gets two comments.

Plan review: 1 round, Codex not available (usage limit), Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

***

**Comment** by `tmathura`, 2026-12-26T04:39:01Z, https://github.com/tmathura/claude-runway/issues/92#issuecomment-8084710561

Plan review round 1 (2026-12-25): Copilot CLI needs-attention, 4 findings. Codex: not available (usage limit).

fixed: Copilot CLI: a comment that could not be posted was lost. It is now posted before the next one, and the `Plan review:` line waits for all of them.
fixed: Copilot CLI: the rounds from before the issue were lost when `workflow-ticket` stopped after it made the issue. They are now posted in that case too.
fixed: Copilot CLI: a failed read of the comments looked like "no comments". A read that fails twice now stops the ticket.
fixed: Copilot CLI: a second try could post a round twice. The comments are now read before each try.

loop ended: no finding changed a requirement or a contract
