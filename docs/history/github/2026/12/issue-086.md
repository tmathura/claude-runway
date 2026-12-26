---
kind: "issue"
number: 86
title: "Let workflow-auto take an issue number with instructions from the owner"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-23T20:18:49Z"
closed_at: "2026-12-26T01:34:11Z"
url: "https://github.com/tmathura/claude-runway/issues/86"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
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


## Plan comparison

Codex and Copilot CLI each wrote a plan from the issue text alone.

- **All agree:** the flags come before the text, and the rest is the instructions; prose with no issue number stops the run; one issue comment by the owner's login stores them, and other logins are ignored and listed; newer ones add to older ones and win; a comment of the owner drops them all; the list of what they never change; a hold before a branch is made; the text is checked before it is posted; the report shows them first, and "To verify" lists each one that was followed.
- **Different:** both read a flag that comes after the text as text. The plan stops the run on it, because the owner could believe that `--ask-merge` works there, and the run would merge without the question. Copilot CLI adds a section to the PR body and changes three more files. The plan writes the rule in the one skill that uses it.
- **Taken from both:** the online reviewers get the instructions too, in the "Change" section of the PR body.

Changed by the plan review:

- The comments are read from all pages. A read or a post that fails twice makes the ticket Not done (Copilot CLI).
- An instruction that cannot be followed stops the ticket before the run changes the issue (Copilot CLI).

Rejected:

- Copilot CLI: check the instructions before the open exports and releases of earlier tickets are handled: these belong to other tickets, and an instruction does not change them.

Plan review: 1 round, Codex not available (usage limit), Copilot CLI needs-attention; exit: no finding changed a requirement or a contract
