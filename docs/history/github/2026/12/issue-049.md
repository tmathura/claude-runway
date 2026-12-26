---
kind: "issue"
number: 49
title: "Read every release with the tag in Setup and at the start of a run, drafts too"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-10T12:12:42Z"
closed_at: "2026-12-25T12:16:51Z"
url: "https://github.com/tmathura/claude-runway/issues/49"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
---

# Issue #49: Read every release with the tag in Setup and at the start of a run, drafts too

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-10T12:12:42Z, https://github.com/tmathura/claude-runway/issues/49

## Problem

Two places read a release with `gh release view vX.Y.Z`: Setup step 1 of "Release run" in
`.claude/skills/workflow-common/REFERENCE.md` ("Run `gh release view vX.Y.Z`") and the start
check in `.claude/skills/workflow-auto/SKILL.md` (point 3, "Run `gh release view vX.Y.Z`"). A
draft release can carry the same tag name as a published one. `gh release view` then shows one
of them, so a draft can hide the published release, or a published release can hide a draft.
The #43 plan review (round 12, Codex) found this and left it for its own ticket, because #43
must not change Setup. #43 reads releases with a paged list instead, drafts too.

## Expected behaviour

Setup step 1 and the `workflow-auto` start check see every release with the tag `vX.Y.Z`,
drafts too, and decide by all of them: a release that is not a draft counts as published.

## Solution requirements

- Replace `gh release view vX.Y.Z` in those two places with the paged read that #43 uses
  (`gh api --paginate repos/tmathura/claude-runway/releases`, filtered by `tag_name`).
- Keep what each place does with the result: "no release", "a release exists" and a query that
  fails (tried once more, then stop and report).
- Change no other step of the release run.

## Acceptance criteria

- [ ] Setup step 1 and the `workflow-auto` start check read all releases with the tag, drafts
      too, by a paged list.
- [ ] A published release with a draft of the same tag counts as published in both places.
- [ ] A failed read is tried once more, then stops and reports, as today.
- [ ] `npm test` passes.


Depends on #43

**Scope change (2026-12-25):** the check of a finished release record that has no path ("Record" in `RELEASE-RECORD.md`) reads all releases with the tag too. The start of a run reads the records, and a draft could hide the published release there in the same way.

## Plan comparison

Blind plans by Codex and Copilot CLI, before they saw Claude's plan.

- **Agree:** use the paged command of #43 in Setup step 1 and in the start check of `workflow-auto`; no line means no release; a `false` line means a published release, also next to a draft; only drafts wait for the owner; a failed read is tried once more, and then the run stops and reports.
- **Differ:** Claude's first plan moved the command into a paragraph of its own. Codex points to the place where the command stands already. Copilot CLI copies it into both places.
- **Differ:** Claude also changes the check of a finished record that has no path. The start of a run reads the records too, and `gh release view` can hide the published release there. Codex and Copilot CLI leave it out.
- **Taken from them:** the command stays where it is, and the other places point to it (Codex). A test for both places (Copilot CLI).
- **From the plan review:** the check of a finished record is named as added scope, because it can block the start of a run in the same way (Codex). The test rows name a draft next to a published release and a read that fails after some output (Codex). Rejected: a new form for the report of a query error at the start (Codex). The report stays as it is on `main`.

Plan review: 1 round, Codex needs-attention, Copilot CLI approve; exit: no finding changed a requirement or a contract
