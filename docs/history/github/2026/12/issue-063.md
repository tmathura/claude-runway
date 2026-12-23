---
kind: "issue"
number: 63
title: "Keep the spec review page out of what the local reviewers read"
state: "open"
state_reason: null
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-23T20:17:42Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/63"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria"]
---

# Issue #63: Keep the spec review page out of what the local reviewers read

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-23T20:17:42Z, https://github.com/tmathura/claude-runway/issues/63

## Problem

Each round commits a new `review.html` (`.claude/skills/workflow-common/REFERENCE.md:238-260`). The next round then reviews it: Codex and Copilot read the whole branch, and `code-review` reads the commits since the last round. The page is a generated copy of the folder's files. The two pages in the repo are 46 KB and 48 KB. The focus text does not say to skip them (`.claude/skills/workflow-common/REFERENCE.md:337-338`). A round with only a page commit is not skipped, because `git diff --quiet` sees the page (`.claude/skills/workflow-common/REFERENCE.md:445-447`).

copilot-plugin-cc did this in its #184.

## Expected behaviour

No local reviewer reviews the page, and a range that holds only page commits gets no `code-review` and no docs check.

## Solution requirements

- Planning: Claude plan mode. No mod file changes, so this is not a release.
- Line numbers here are at commit `434fa2a`. Earlier tickets can move the text, so find it by its section.
- Each focus text and each prompt file names the page by its real path, and says to skip it and to report no finding on it. `code-review` and the docs check get the same text, also in the PR review loop.
- This holds only for a page that carries the skill's marker in every version on the branch. A page written by hand is reviewed.
- Replace the `git diff --quiet` test: list the commits of the range that touch anything but the page. When there are none, skip `code-review` and the docs check. A round on the whole branch never skips.
- Record a skip as `code-review: skipped, every commit exempt` and `docs check: skipped, every commit exempt`. It counts as `approve`.
- The bot reviewers and the sensitive-text check still read the page. Do not change that.
- Update step 7 of "Ticket workflow" in `docs/development.md`.
- #90 changes the page's name later. Write the rule so that only the name changes.

## Acceptance criteria

- [ ] The focus texts, the prompt files, `code-review` and the docs check are told to skip the page.
- [ ] A range of page commits only skips `code-review` and the docs check, and the skip is recorded.
- [ ] A change that a later commit undoes is not skipped.
- [ ] A page with no marker is reviewed.
- [ ] `npm run build`, `npm test` and `npm run check-version` pass.
