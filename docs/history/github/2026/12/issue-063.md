---
kind: "issue"
number: 63
title: "Keep the spec review page out of what the local reviewers read"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-23T20:17:42Z"
closed_at: "2026-12-24T09:42:29Z"
url: "https://github.com/tmathura/claude-runway/issues/63"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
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


## Plan comparison

Claude, Codex and Copilot each planned from the issue text alone. Claude also read the merged #184 of copilot-plugin-cc.

**Where they agree.** One rule in `REFERENCE.md`, with short pointers in `workflow-manual` Step 7, the PR review loop and `docs/development.md`. The test looks at each commit of the range, not at its two ends, so a change with its revert is not skipped. The marker is checked in every version on the branch. The bot reviewers and the sensitive-text check still read the page. No release.

**Where they differ.**

- Codex and Copilot add a helper script with tests. Both also name git commands in the text as the simpler option. Claude uses the git commands: two commands, each in one place, answer both questions. They are tried by hand in a throwaway repo.
- Codex makes an empty round commit to hold the skip lines. Not taken: a round that fixes nothing and has no new entry makes no commit today. The lines go in the report of the round, in the round commit when there is one, and in the PR body.

**What Claude took.** From both: the page's path is named once, so #90 changes one place. From Codex: the marker check also covers the version that the branch started from.

**What the plan review added or changed.**

- The marker check also covers the working tree, because the PR review loop reviews fixes that are not committed yet.
- That check also sees an ignored file.
- Rejected, Codex: a hand-written page with the marker line after character 4000 is skipped. The issue's condition is that the page carries the marker, and this page does.
- Rejected, Codex: a rewrite of the PR body can drop the skip lines. They are the result of the two reviewers, and the "last result" line of the body holds that.
- Rejected, Codex: a page whose marker is indented is reviewed. The build writes the marker at the start of a line, so such a page was edited by hand.

Plan review: 2 rounds, Codex needs-attention, Copilot approve; exit: no finding changed a requirement or a contract
