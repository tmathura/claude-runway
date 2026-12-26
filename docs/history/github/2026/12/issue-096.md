---
kind: "issue"
number: 96
title: "Build the spec review page once, just before each push"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-23T22:02:24Z"
closed_at: "2026-12-24T10:56:22Z"
url: "https://github.com/tmathura/claude-runway/issues/96"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Constitution Check","Plan comparison"]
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

## Constitution Check

- Principles I, II, IV (the band) and V (mod tests): not relevant, because no mod file changes. The new commands are plain `git` and `sed` in bash, which run on each system.
- Principle III: met. No dependency and no new script. The rule comes from the owner's two sister repos.
- "A page built from the spec folder MUST be rebuilt in the same change": the word "change" can mean the ticket or the commit, so one build before each push does not clearly meet it. The line changes to say that the page must match the folder's Markdown at each push. This is wording, so the version goes from 1.2.1 to 1.2.2.

## Plan comparison

Codex, Copilot and Claude each wrote a plan.

- **All three agree:** run the page step at the start of `workflow-manual` Step 8 and in PR review loop step 6, remove the builds in Steps 6 and 7, decide from the snapshot that the page records and a `git diff` of the folder's Markdown, start "What moved" at the last pushed page, change the constitution line (1.2.2), and keep the skip rule of #63 and the end rule of #61.
- **Check in `workflow-pr` (Codex, Claude):** taken. It only checks that the page step has nothing left to do, and stops the push if it has. Copilot has no such check, but without it a direct call of `workflow-pr` could push a stale page.
- **A new option in `build.py` for the start of "What moved" (Codex), or a new input of the page skill (Copilot):** not taken. The step puts the last pushed page back in the folder before it builds, and the skill then finds it as its previous page.
- **A page build that was cut off (Claude):** an uncommitted page with the skill's marker is built again, from the last pushed page as for each other build.
- **Tests:** none of the plans adds a test on the workflow text. The git commands of the step are tried in a scratch repo.
- **Plan review, taken:** "What moved" also starts at the pushed page when the local page was deleted; `workflow-pr` does not commit a page that a cut-off page step left; a failed fetch stops the step; `npm test` runs too.
- **Plan review, rejected:**
  - Copilot: the constitution change needs a MAJOR version. MAJOR is for a principle that is removed or changes meaning. This line is a rule under Governance, not a principle, and the page still has to match the spec in the same ticket.
  - Copilot: a new test is needed. The rule is text that Claude follows, and it adds no code to run. #61 and #63 changed the same rules with no test.
  - Codex: a marked page that is not committed can be work of the owner. The page says "do not edit by hand", and the build overwrites a generated page today too.
  - Codex: a leftover `.tmp` file of a cut-off build blocks the step. An untracked file that the ticket did not create stops the run today too.
  - Codex: an update of the PR body through `workflow-pr` while a bot still reviews can push. The pushed head always has a current page, so such a call has nothing to push.
  - Codex: a snapshot such as `HEAD` makes a stale page look current. The skill always writes a commit hash.
- **Plan review round 2, taken:** the page is deleted only when git shows that no page was pushed, and a restore that fails stops the step (Codex); the last pushed page is put back also after a cut-off build (Copilot).
- **Plan review round 2, rejected (all Codex):**
  - A page that the old rule built can compare with a page that was never pushed. No open branch has such a page.
  - The pushed page can have an unknown snapshot. The skill writes the hash of a commit of the branch, and the branch is never force-pushed.
  - A hand-written page that was pushed and then removed comes back. The page skill then stops and asks, and nothing is lost.
  - The snapshot is read before the page skill checks for links. The command prints only the value of one meta tag.

Plan review: 2 rounds, Codex needs-attention, Copilot needs-attention; exit: no finding changed a requirement or a contract
