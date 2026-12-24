---
kind: "issue"
number: 96
title: "Build the spec review page once, just before each push"
state: "open"
state_reason: null
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-23T22:02:24Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/96"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria"]
---

# Issue #96: Build the spec review page once, just before each push

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-23T22:02:24Z, https://github.com/tmathura/claude-runway/issues/96

## Problem

The spec review page is built again after every review round or commit that changes a Markdown file in the ticket's planning folder ("Spec review page" in `.claude/skills/workflow-common/REFERENCE.md:238-260`: "Once for each such round or commit, after its last commit and before the next round or the push"). The places that run it:

- `workflow-manual` Step 6, after the commit (`.claude/skills/workflow-manual/SKILL.md:197-198`);
- `workflow-manual` Step 7, after each round commit (`.claude/skills/workflow-manual/SKILL.md:216-217`);
- PR review loop step 6, before the push (`.claude/skills/workflow-common/REFERENCE.md:525-526`).

Each build has its own commit, and #68 makes each one a subagent run. Nobody reads a page in an unpushed commit. So when a local loop has several such rounds, only the last build before the push is ever read, and the others are wasted work.

tmathura/copilot-plugin-cc#258 and tmathura/antigravity-plugin-cc#30 plan the same change. Another repo with a similar workflow already uses this rule.

## Expected behaviour

- The page is built or refreshed once, just before each push, and only when the folder's Markdown changed since the last page.
- No push leaves a page older than the folder's Markdown.
- The PR review loop pushes after each round with a fix, so such a round still gets a fresh page when it changed the folder.
- "What moved" shows what changed since the last pushed page.
- A resume that stopped before the push still runs the page step.

## Solution requirements

- Planning: Claude plan mode. No mod file changes, so this is not a release.
- Line numbers here are at commit `d7e6e67`. Earlier tickets can move the text, so find it by its section.
- Run the page step in two places only: at the start of `workflow-manual` Step 8, before `workflow-pr`, and in step 6 of the PR review loop. Remove the builds in Step 6 and Step 7. A branch that is brought up to date with `main` goes through Step 8 again, so it needs no rule of its own.
- Change the trigger in "Spec review page" to: the folder has no page, or its Markdown changed since the last page. Read this from git, not from what the session remembers, so that a resume gets the same answer.
- Keep the other page rules: every change in the folder is committed first, the page has its own commit, a failed build asks **Retry** / **Abort**, a page written by hand is left alone, and so is the folder of a merged ticket. An export branch has no page step.
- The page commit gets no review round and does not open an ended loop again. Check this against the end rule of #61 and the skip rule of #63, if they have landed.
- The constitution says "A page built from the spec folder MUST be rebuilt in the same change" (`.specify/memory/constitution.md:144`), and "Spec review page" repeats it (`.claude/skills/workflow-common/REFERENCE.md:252-253`). The plan's Constitution Check says whether one build before each push meets this. If not, change the line and raise the version, as its Governance section says.
- Update `docs/development.md:442-444` ("Bug fixes") and `:463-464` ("Keeping the spec current").
- Read tmathura/copilot-plugin-cc#258 and tmathura/antigravity-plugin-cc#30 first, and their PRs once they have merged. Keep this repo's own page rules.
- The rule is the same if the page is built in a subagent (#68) or is `review.md` (#90). If #65 or #66 has landed, change the text in its new file. If this ticket lands first, #68 points to the page step from Step 8, not from Steps 6 and 7.

## Acceptance criteria

- [ ] A ticket with several local rounds builds the page once, just before the push.
- [ ] No push can leave a page older than the folder's Markdown.
- [ ] A push with no Markdown change in the folder since the last page builds nothing.
- [ ] A resume that stopped before the push runs the page step.
- [ ] `workflow-manual`, the reference, `docs/development.md` and the constitution give the same rule.
- [ ] `npm run build`, `npm test` and `npm run check-version` pass.
