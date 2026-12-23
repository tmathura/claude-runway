---
kind: "issue"
number: 69
title: "Remove rules for rare cases from the workflow skills"
state: "open"
state_reason: null
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-23T20:17:59Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/69"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria"]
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
