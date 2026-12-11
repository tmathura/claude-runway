---
kind: "issue"
number: 49
title: "Read every release with the tag in Setup and at the start of a run, drafts too"
state: "open"
state_reason: null
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-10T12:12:42Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/49"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria"]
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
