---
kind: "issue"
number: 69
title: "Remove rules for rare cases from the workflow skills"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-23T20:17:59Z"
closed_at: "2026-12-24T17:34:19Z"
url: "https://github.com/tmathura/claude-runway/issues/69"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
---

# Issue #69: Remove rules for rare cases from the workflow skills

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-23T20:17:59Z, https://github.com/tmathura/claude-runway/issues/69

## Problem

The workflow skills and the review page skill hold 188,336 bytes of Markdown. Many rules cover rare cases, repeat a reason or tell a story. The main session reads much of this again after each summary.

| Base at `434fa2a`, before #61 | Bytes |
| --- | --- |
| All skill Markdown (`workflow-*` and `spec-review-page`) | 188,336 |
| Start of `/workflow-manual` | 127,136 |
| Start of `/workflow-auto` | 155,888 |

copilot-plugin-cc did this in its #199.

## Expected behaviour

A rule for a rare case is deleted. One sentence in each skill covers what is left: "A case not covered here: stop and ask". Recovery steps that must be exact are in files read only when the case comes up.

## Solution requirements

- Planning: Claude plan mode. No mod file changes, so this is not a release.
- Line numbers here are at commit `434fa2a`. Earlier tickets can move the text, so find it by its section.
- Delete, for example: the restart hint and the reason for the install (`.claude/skills/workflow-common/REFERENCE.md:55-57`, `.claude/skills/workflow-common/REFERENCE.md:106-110`), the reason for `exec` (`.claude/skills/workflow-common/REFERENCE.md:368-371`, keep the rule), the story of the page skill (`.claude/skills/spec-review-page/SKILL.md:23-26`), and rules that are written twice.
- Move to a file read when needed: a failed page build, a lost subagent report, and the block in `workflow-auto` on exports after a summary (`.claude/skills/workflow-auto/SKILL.md:88-145`). Its trigger stays.
- Move the rules of #22, #32, #36, #42, #43 and #50 whole. They are recent and deliberate. Do not delete them.
- Keep: the normal path; each rule for a merge, a push, a release, a tag or a cleanup; the sensitive-text rules; the band reading; and each string that a script or a later session reads (such as `rejected:`, `decision:`, `Release run vX.Y.Z`, `Merge commit:`, `workflow-auto: made draft`).
- In `workflow-auto`, "stop and ask" means Not done. The row "Any other choice" (`.claude/skills/workflow-auto/SKILL.md:228`) stays for a question that has a (Recommended) option.
- Shorten the `description` lines. They load in every session.
- Update the index of #65, and the hook of #64 if its list changes.

## Acceptance criteria

- [ ] All skill Markdown together, new files counted, is at least 10% smaller than just before this ticket.
- [ ] The PR gives that number, and compares it and both starts with the base above.
- [ ] The PR lists each passage that was removed or moved.
- [ ] Each workflow skill has the "stop and ask" sentence once, and a test checks it.
- [ ] No rule on a merge, a push, a release, a tag, a cleanup or sensitive text is gone.
- [ ] `npm run build`, `npm test` and `npm run check-version` pass.

Depends on #68


## Plan comparison

- **All three agree:** Claude plan mode, no release. Shorten the descriptions. Put the "stop and ask" sentence once in each workflow skill, and check it with a test. Delete reasons and double rules from `REFERENCE.md`, `REVIEW-LOOP.md` and the skills. Move the export block of `workflow-auto` behind its trigger. Keep the rules of #22, #32, #36, #42, #43 and #50. Prove the size with a byte count: 232,819 bytes at `aecf64f`, so 209,537 at most after the change.
- **Export block:** Codex puts it in `EXPORT-RECOVERY.md`; Copilot CLI makes a new file. Taken from Codex, because the block already sends the reader to that file for the same case.
- **Lost subagent report and failed page build:** both reviewers use a file for each. The plan uses one `RECOVERY.md`, as #199 of copilot-plugin-cc does.
- **Two existing tests change.** The owner approved it in a `decision:` comment: the lost report rules are looked for in `RECOVERY.md`, and "Wait and recover" once in `REVIEW-LOOP.md`. The rest of each test stays.
- **Hook of #64:** changed only when its list changes. It names no file that moves, so it stays.
- **Copilot CLI:** shortening only descriptions and obvious prose does not reach 10%. That was right: the plan also deletes rare-case rules and shortens rules that stay. In `RELEASE.md` and `EXPORT.md`, only text that comes from none of the six protected tickets gets shorter wording, and no rule there goes.
- **Added by the plan review:** the page build step and the lost report rule point to `RECOVERY.md`, and a test checks the failure rules there. The link check comes before a restore or a delete, also on a new try. These stay whole: "Ready for the next ticket", points 7 and 8 of Step 9, the lines of the report that say the mode, the copy, write and removal of an "export in progress" line, the early stop on **Not now**, and the merge gate in "Branch rules". Each place that starts a sensitive-text check stays. The turn-ending rule of `workflow-manual` also covers the questions of the step. The text that writes each record is checked next to the text or script that reads it. The PR says that the two start sizes compare like for like.
- **Rejected in the plan review:** Codex: an empty answer of a failed `git ls-tree` lets the page step delete the page: `main` does this today, and this issue does not ask for a change.

Plan review: 2 rounds, Codex needs-attention, Copilot CLI approve; exit: no finding changed a requirement or a contract

***

**Comment** by `tmathura`, 2026-12-24T16:53:35Z, https://github.com/tmathura/claude-runway/issues/69#issuecomment-8040160581

workflow-auto: waits for the owner

**Why:** the issue asks to move the rule for a lost subagent report out of `REFERENCE.md`, to a file that is read only when needed. The test "the subagent rules cover a question, a failure, and a wrong, late or lost report" in `tests/workflow-reference.test.mjs` needs that text in the section "Subagents" of `REFERENCE.md`. So the move needs a change of a test on `main`, and the issue does not name that test as changed on purpose. An automatic run does not decide this.

**Decision needed:**

1. **Change the test (recommended).** The rule moves to its own file, and the test looks for the same sentences there. No check is dropped.
2. **Keep the rule in `REFERENCE.md`.** The test stays as it is, and this move leaves the scope of the ticket.

**Where it stands:** the branch `feature/69-remove-rare-case-rules` has a worktree and no commit. The plan and round 1 of its review are in "Plan comparison" in the issue. The rest of the plan is not blocked.

To answer, write a comment that starts with `decision:` and then remove the `question` label. Only a comment of the owner counts.

***

**Comment** by `tmathura`, 2026-12-24T17:01:05Z, https://github.com/tmathura/claude-runway/issues/69#issuecomment-8040353494

decision: change the tests (option 1). The owner gave this answer in the Claude Code session, which posts it here.

- `tests/workflow-reference.test.mjs` may look for the lost report rules in `RECOVERY.md`, not in `REFERENCE.md`.
- `tests/reviewers.test.mjs` may look for the text of "Wait and recover" in `REVIEW-LOOP.md`, once, not in each local reviewer file.
- Each rule that these tests check today is still checked. The layout follows #199 of copilot-plugin-cc.
