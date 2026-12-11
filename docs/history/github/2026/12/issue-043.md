---
kind: "issue"
number: 43
title: "Hold the run while a release waits for a fix ticket or a publish answer"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-10T07:42:59Z"
closed_at: "2026-12-11T02:38:29Z"
url: "https://github.com/tmathura/claude-runway/issues/43"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
---

# Issue #43: Hold the run while a release waits for a fix ticket or a publish answer

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-10T07:42:59Z, https://github.com/tmathura/claude-runway/issues/43

## Problem

The release run rules in `.claude/skills/workflow-common/REFERENCE.md` and the "Publish the release" row of `.claude/skills/workflow-auto/SKILL.md` leave three cases with no rule. The `code-review` rounds of #36 reported them; they were outside the scope of #36.

- **A fix ticket that cannot be created.** When a release run step fails, "Result" creates the fix ticket with `workflow-ticket`. When that fails, or a record still says `fix ticket: creating` with no number, the `workflow-auto` row neither lists the release under "For you" nor stops the backlog run. A later release can fail on the same defect.
- **"Not now" with `--ask-merge`.** The answer "Not now" to the publish question lists the release under "For you", but the backlog run goes on. A newer version can be published first. When the owner later publishes the older one with the "Publishing" command, it has no `--latest=false` (that rule is only in the `unsure` item of "Result"), so GitHub marks the older release as the latest.
- **A record while the publish answer is open.** When every step passed and the tag check allows publishing, "Result" can write only `failed`, `waits` or `published`. A session that resumes after a summary, before the owner answered, finds its own record with the result set, and the record cannot show that the run allowed publishing.

## Expected behaviour

Each of these cases has a rule: a release that waits for a fix ticket or for the owner's publish answer stops a backlog run, a later publish of an older version keeps the newer release as the latest, and the record shows when a run allows publishing so that a resumed session can go on.

## Solution requirements

- The `workflow-auto` row names a fix ticket that could not be created, and the answer "Not now", as cases where the release waits and the run stops early.
- "Publishing" adds `--latest=false` whenever a newer version already has a release, not only for an `unsure` run.
- The record can show that the run allows publishing, and "Before a run, read every record" says how a session reads it.
- Do not change the steps of the release run or what counts as a published release.

## Acceptance criteria

- [ ] The `workflow-auto` row stops the run for a fix ticket that could not be created and for "Not now".
- [ ] "Publishing" says when to add `--latest=false`.
- [ ] A record shows when a run allows publishing, and a resumed session knows what to do with it.
- [ ] `npm test` passes.


## Plan comparison

Plans: Claude, Codex (blind), Copilot (blind).

- **Agree:** all three add a fix ticket that could not be created (or a record that still says `fix ticket: creating` with no number) and the answer **Not now** to the "waits" list of the `workflow-auto` "Publish the release" row, so the release goes under "For you", the history export runs, and the backlog run stops early. All three move the `--latest=false` rule from the `unsure` item of "Result" to "Publishing" in `.claude/skills/workflow-common/REFERENCE.md`, for every publish when a higher version already has a release. All three add a new value of the record's result for a run that allows publishing while the publish answer is open; **Not now** changes it to `waits`, and the check after `gh release create` changes it to `published` or `waits`. A session that resumes with its own record in that state goes on at the publish step without Setup or the steps again; for any other session the record is not finished.
- **Differ:** the name of the new value (`ready to publish`, `ready`). Copilot also aligns the sentence about **Not now** in the "Step 9, the PR is ready" row of `workflow-auto`, and adds a pointer for `--latest=false` in `docs/development.md`. Copilot names a simpler option (a separate `Publishing: allowed` line) and rejects it, because two fields can disagree.
- **Taken:** the value `ready`. Both of Copilot's additions: the row sentence must not say less than the "Publish the release" row, and an owner who publishes by hand from `docs/development.md` needs the `--latest=false` rule too.

***

**Comment** by `tmathura`, 2026-12-10T21:15:07Z, https://github.com/tmathura/claude-runway/issues/43#issuecomment-7600672337

## Handoff: continue #43 on another PC (2026-12-10)

`workflow-auto --ask-band` stopped here at the owner's request. Run this ticket first.

### Where it stands

- Branch `feature/43-hold-run-for-release-waits`, pushed. Head `e880819` (`[#43] Address PR review round 1`).
- PR #51 is open and not a draft. It is in Step 8b, the PR review loop, round 1.
- Code review: 5 rounds, approved by all three at `983d6b2`.
- On `983d6b2`, Copilot found nothing. CodeRabbit had 1 finding: thread `PRRT_kwDOVtlgqM7CjwAE`, comment 4879134889, `.claude/skills/workflow-auto/SKILL.md` "Ready for the next ticket". It was confirmed and fixed in `e880819`. The thread is still open: **reply to it and resolve it**.
- The push of `e880819` starts new bot reviews.

### What `e880819` changed, and what is not checked yet

It rewrites the "Ready for the next ticket" bullet about a red CI run on `main`, and adds a "For you" item. The commit body lists each finding and its outcome.

The local check of the fix (PR review loop steps 4 and 5) is **not finished**. The last `code-review` pass found 5 points that are not checked yet:

1. (important) A release fix ticket covers one step only. When step 2 and step 4 both fail on the same defect, the ticket says `step 2`, so the red CI run gets a second ticket. Possible fix: count the record's step 4 = `fail` in the run table, not the step on the ticket line.
2. (important) The last sentence ("a backlog run that already stops early does the same") contradicts exception 1 (`fix ticket: creating`: make no ticket). Possible fix: add "unless exception 1 applies".
3. (nit) The "Publish the release" row still says that the release fix ticket "runs next". It does not say that a CI fix ticket goes first.
4. (nit) "Add a comment to the ticket with the link to each run" can post the same comment twice after a summary. Comment only when no comment links that run yet.
5. (nit) "The same jobs with the same error" does not say how to compare. Name the facts: the failed job names, and the first failing test or error line in each job's log.

Rejected so far, with reasons (also in the commit body; carry them into the PR body):

- SkillSpector EA2 warnings: the autonomous run is the design of the skill.
- The "step 4 already says so" wording at line 215: wording only, and it was there before this change.
- An export PR built on a red `main` cannot pass its own CI: it was there before this change, and it is outside #43.

### Next steps

1. Check the 5 points above. Fix the confirmed ones. Then run Codex, Copilot (`--scope working-tree`) and `code-review` on the fix until no confirmed finding is left.
2. Commit, push, and rewrite the PR body (`workflow-pr`). The body must keep every rejected finding.
3. Reply to the CodeRabbit thread and resolve it. Poll the bots on the new head.
4. Merge PR #51 (Step 9). Clean up, then pull `main`, then check CI on `main`.
5. Do the history export of #43. Then check "Ready for the next ticket".
6. Go on with the queue.

### Queue after #43

- #48, #49 and #50 now say `Depends on #43`. All three change the same text as PR #51.
- #14 is a rare edge case.
- These are held with the `question` label, or wait for a held ticket:
  - #16 is held. It waits for a Codex re-run of plan round 2. Its worktree with the untracked spec files exists on the first PC only.
  - #17, #18, #19, #20 and #21 wait for #16.
  - #13 is held.

### This run so far

- Merged #36 (PR #40, export #41), #39 (PR #44, export #45) and #42 (PR #46, export #47).
- New tickets #48, #49 and #50.
