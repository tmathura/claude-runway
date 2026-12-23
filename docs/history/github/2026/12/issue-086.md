---
kind: "issue"
number: 86
title: "Let workflow-auto take an issue number with instructions from the owner"
state: "open"
state_reason: null
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-23T20:18:49Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/86"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria"]
---

# Issue #86: Let workflow-auto take an issue number with instructions from the owner

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-23T20:18:49Z, https://github.com/tmathura/claude-runway/issues/86

## Problem

`workflow-auto` stops on any argument that is not an issue number, `--ask-band` or `--ask-merge` (`.claude/skills/workflow-auto/SKILL.md:14-26`). The owner cannot say how to handle one ticket, for example "use bug triage" or "keep the fix in the view file". The ways today are to edit the issue, or to let the run hold and answer with a `decision:` comment.

The open #169 of copilot-plugin-cc asks for the same.

## Expected behaviour

`/workflow-auto 12 <instructions>` runs issue 12 and follows the instructions in every step.

## Solution requirements

- Planning: Claude plan mode. No mod file changes, so this is not a release.
- Line numbers here are at commit `434fa2a`. Earlier tickets can move the text, so find it by its section.
- Say how the two flags are told apart from the text, for example: flags only directly after the number or at the very end. Without a number there are no instructions, and the run stops as today.
- An instruction wins over a row of the table and over a default of a step skill.
- An instruction never changes: the constitution, the check of the owner's login, the readiness checks and `--match-head-commit`, the release run with its band reading and its rule for publishing, a change to a test that the issue does not name, and a hold.
- An instruction that asks for one of these, or that no step can follow, holds the ticket before a branch is made.
- Store them in an issue comment by the owner's login, in a form that differs from `decision:`. A resume and a backlog run read it again. The same form from another login is ignored and listed under "For you".
- Newer instructions add to the old ones and win where they differ. Say how the owner drops them.
- Check the text for sensitive text before it is posted.
- The first lines of the report give the instructions. "To verify" lists each one that was followed. Pass them on to subagents and reviewers.
- Left out: another base branch, stacked PRs, and instructions for a whole backlog run.
- Update the `description`, the `argument-hint` and `docs/development.md`.

## Acceptance criteria

- [ ] The form works with neither, one or both flags.
- [ ] The skill lists what an instruction never changes, the band reading included.
- [ ] The instructions are stored and read again on a resume. Another login's comment is ignored.
- [ ] A forbidden instruction holds the ticket before a branch is made.
- [ ] `npm run build`, `npm test` and `npm run check-version` pass.
