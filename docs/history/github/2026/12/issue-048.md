---
kind: "issue"
number: 48
title: "Create the release so that a tag on another commit cannot win"
state: "open"
state_reason: null
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-10T12:12:32Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/48"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria"]
---

# Issue #48: Create the release so that a tag on another commit cannot win

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-10T12:12:32Z, https://github.com/tmathura/claude-runway/issues/48

## Problem

"Publishing" in `.claude/skills/workflow-common/REFERENCE.md` does the tag check just before
`gh release create vX.Y.Z --target <merge commit>` (#42). Between that check and the command,
another writer can still push a tag `vX.Y.Z` on another commit. `gh release create` then uses
that tag and ignores `--target`, so the release goes out on the wrong commit. The check after
the command finds it, but only once the release is public. The #42 reviews found this race
(Codex, code-review) and left it for its own ticket, because #42 must not change the command.

## Expected behaviour

A release is created only on the merge commit. A tag `vX.Y.Z` that points elsewhere makes the
publish fail before any release exists, whenever that tag was pushed.

## Solution requirements

- Close the race in "Publishing" and in "Release" in `docs/development.md`, for every mode. Two
  ways are known: push the tag on the merge commit first and create the release with
  `--verify-tag`, so the command fails when the tag is not the one pushed; or a tag ruleset on
  the repo that stops anyone moving or creating `v*` tags. The plan picks one and says why.
- A push of the tag that fails, or a tag that already exists on another commit, does not publish
  and never moves the tag; the release waits for the owner, as the tag check does today.
- Keep the tag check before the command and the check after it.
- Change no other step of the release run.

## Acceptance criteria

- [ ] "Publishing" and `docs/development.md` create the release so that a tag on another commit
      makes the publish fail before a release exists.
- [ ] A failed tag push or a tag on another commit leaves the release waiting for the owner, with
      the tag not moved.
- [ ] The `workflow-auto` "Publish the release" row stops the run for that wait.
- [ ] `npm test` passes.


Depends on #43
