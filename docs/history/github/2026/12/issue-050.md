---
kind: "issue"
number: 50
title: "Resume a history export after a summary of the conversation"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-10T12:12:49Z"
closed_at: "2026-12-22T09:08:25Z"
url: "https://github.com/tmathura/claude-runway/issues/50"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison","Plan","Constitution Check","Where the work is","Rejected plan-review findings (raise again only with new evidence)"]
---

# Issue #50: Resume a history export after a summary of the conversation

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-10T12:12:49Z, https://github.com/tmathura/claude-runway/issues/50

## Problem

Step 1 of "History export" in `.claude/skills/workflow-common/REFERENCE.md` says: when
`ls-remote --heads origin "export/<n>-history"` prints a line, "the branch belongs to another
run. Create nothing, delete nothing, report it, and leave the export for the next run." It says
the same when the folder or the local branch exists. A session whose conversation is summarized
after it pushed its own export branch cannot tell that branch from one of another run, so it
leaves its own export. The next run reads the same rule and leaves it too, so the export of that
ticket waits until the owner removes the branch by hand. The #43 plan review found this and left
it for its own ticket.

## Expected behaviour

A session that made the export branch can find it again after a summary and finish the export:
the review loop, the `--export-base origin/main` check and the merge. A branch of another run is
still never changed or deleted.

## Solution requirements

- Give a session a safe way to know that an export branch, worktree or open export PR is its
  own after a summary (for example a record that the export writes before it creates anything,
  as the release run record does).
- On a resume, go on from the step where the export stopped. Never delete or force-push a branch
  that is not provably this run's own.
- Keep every other rule of "History export".

## Acceptance criteria

- [ ] "History export" says how a session finds its own export after a summary and from which
      step it goes on.
- [ ] A branch, worktree or PR of another run is still left as it is and reported.
- [ ] `workflow-auto` "Ready for the next ticket" counts a resumed export like any other.
- [ ] `npm test` passes.


Depends on #43


## Plan comparison

Plans: Claude, Codex (blind), Copilot (blind).

- Agree: all three add a record that the export writes before it creates anything and updates
  after each step. On a resume they compare it with git and GitHub and go on. A branch, worktree
  or PR that does not match is left alone and reported. All three change "History export" in
  REFERENCE.md, `workflow-auto` ("For you", "Ready for the next ticket") and `workflow-manual`
  Step 9 point 8.
- Differ: where the record lives. Claude and Codex put a claim record in `$WT_ROOT`; Copilot puts
  it in the session's scratchpad, and Codex names that as the simpler option. Copilot records
  each commit SHA and proves that a remote branch or a PR is this run's by it. Codex also guards
  `workflow-pr` pushes.
- Taken: the scratchpad record with the commit SHAs (Copilot; Codex's simpler option). The git
  checks of step 1 already stop two runs from colliding, so a shared claim adds nothing. From
  Copilot's resume table, only the pushed states are kept (merged, an open PR, a pushed branch
  with no PR): the resume makes the worktree again from the pushed head. A state with nothing
  pushed starts again at step 1, which is the same, because steps 1 to 7 are local. The plan
  review found gap after gap in a resume from each half-done local state. Pushes do not change,
  so Codex's `workflow-pr` guard is not needed.


## Plan

Planning mode: Claude plan mode (only workflow files change; no file under `plugins/runway/`).
Not a release. Files: `.claude/skills/workflow-common/REFERENCE.md` ("History export"),
`.claude/skills/workflow-auto/SKILL.md`, `.claude/skills/workflow-manual/SKILL.md` (Step 9
point 8). The exact text is on the branch.

- **The export record.** Each export keeps a record in the session's scratchpad,
  `<scratchpad>/export-<n>.md`: the state (open or closed), `worktree: created` and `base:`, the
  SHA of each commit, the PR, the merge commit, and the outcome (`failed:`, `no export needed`,
  `restarted`). Step 1 writes it before `git worktree add`. A write puts the whole record in a
  new file and renames it over the old one.
- **This run's pieces.** The commit SHAs prove which remote branch and which PR are this run's.
  A branch, worktree or PR of another run is never changed or deleted, and is reported.
- **Resume after a summary.** The resume trusts only what was pushed: a merged PR goes on at
  step 12; a pushed branch gets a new worktree from the pushed head and goes on at step 8 or 9
  with the same PR; with nothing pushed, the local pieces are removed and the export starts
  again at step 1 (steps 1 to 7 are all local). A record with `failed:` or a hold file runs "A
  failed export" and tells the owner again.
- **Removing this run's pieces.** One rule for steps 4 and 12, a resume and "A failed export":
  leave the worktree, remove the worktree and branch in one Bash call, read the state again
  after a failed command, try once more, keep the record open when a piece is left.
- **A failed export.** Decides by the same SHA checks, closes only an `OPEN` PR of this run
  (with no `--delete-branch`, after its comment was posted), and deletes the remote branch only
  when it is this run's. Pushes do not change.
- **workflow-auto.** "For you" holds an "export in progress" line (ticket, PR, merge commit).
  After a summary, open export records are finished before the release run records and the next
  ticket; a record that stays open stops the run early; a secret follows the exit-4 row.
- **workflow-manual.** Step 9 point 8 says what to do with the ticket's record after a summary.

## Constitution Check

- I. Watch only: not relevant (no mod file).
- II. A missing reading never breaks the band: not relevant (no mod file).
- III. Small, own code, no dependencies: met (text only, no new tool; the record is a plain file).
- IV. Every surface, every system: met (only `git`, `gh` and the scratchpad, which every OS has).
- V. Tested, including failure paths: met (`npm test`; the resume names a rule for each failure
  path; no test reads these Markdown files).
- Development workflow: met (the export PR still holds only generated files; a branch of another
  run is never changed; no force-push beyond the create-only first push).

## Where the work is

Updated 2026-12-11. Branch `feature/50-resume-export-after-summary` is pushed, with 2 commits
(ed728f1, 458d85f). No PR yet. `npm test` passes. Next: `workflow-manual` resumes at Step 7.

- Blind plan: done (Codex and Copilot).
- Plan review: closed after 19 rounds. Copilot approved round 16 and its findings of rounds 17 to
  19 are applied. Codex reviewed up to round 18; its findings were applied or rejected (below).
  Codex then hit a usage limit and did not review the last text as a whole.
- Still to run: Step 7, the code review round (`code-review`, Codex and Copilot) on the branch.
  That round is where Codex checks the final text. Then the PR, the PR review loop (the bot
  reviewers), the merge and the history export, as usual.

## Rejected plan-review findings (raise again only with new evidence)

- Rounds 1 to 4 (both reviewers): many findings on resuming each half-done local state (a reset
  of the worktree, review progress and retry counts, the step 8 handoff, later pushes, the
  failure states of step 9). Round 5 removed that resume: it trusts only what was pushed.
- Codex (rounds 1, 2, 5): make each later push or the remote delete conditional on the exact
  remote SHA: a lease is a force option, which "Commit and push rules" allow only for the first,
  create-only push; a plain push only adds commits, and another run's step 1 never creates the
  branch while this run's branch exists.
- Codex (rounds 1 to 5): keep the review progress (poll results, retry counts) across a summary:
  poll-reviews.mjs counts a review or a check run on the head whenever the poll started; a paused
  CodeRabbit makes the poll time out once, and the loop triggers it again. That costs one
  timeout, not a wrong merge.
- Codex (round 2): a same-repo PR that someone else opened on this run's branch with this run's
  head: only a person with push rights to this solo repo can do that.
- Codex (rounds 3, 5): a replacement worktree or branch at the same path after this run removed
  its own: removal now clears `worktree: created` in the same Bash call, so a stale record cannot
  point at it.
- Codex (round 3): a fix-ticket status for a generator defect found in step 9: the defect shows
  again in the next export review, and "New tickets" searches for a duplicate first.
- Codex (round 3): a summary during step 12 can repeat the one CI rerun: a rerun changes no code
  and no record.
- Codex (rounds 4, 17, 18): `git worktree add -b` makes the branch before it checks the folder,
  so a failed add can leave a branch: that is how step 1 works before #50; the branch is
  reported, and nothing of another run is changed. Not in the scope of #50.
- Codex (round 4): Git Bash path forms: the rule names the worktree path as REFERENCE.md
  "Worktrees" says.
- Codex (rounds 16, 18): two runs make the same commit SHA: that needs the same parent, files,
  identity, message and timestamp to the second; step 1's `ls-remote` check runs before either
  commits.
- Codex (rounds 16, 18): a final record write that fails stops the run, or a kept progress line
  makes a second fix ticket: a scratchpad write does not fail in practice, and "New tickets"
  searches for a duplicate first.
- Codex (round 16): a pushed branch that disappeared before step 8: only the owner deletes it;
  the restart makes the export again, which loses nothing.
- Codex (round 18): a summary after exit 4 and before the `failed:` write: the export runs again
  and gives exit 4 again, which tells the owner.
- Codex (round 18): a `restarted` record whose new step 1 ended with no record, then a second
  summary: step 1 runs again and ends the same way; it changes nothing.

***

**Comment** by `tmathura`, 2026-12-11T13:26:06Z, https://github.com/tmathura/claude-runway/issues/50#issuecomment-7621929881

workflow-auto: waits for the owner

**Why it stopped.** Codex hit its usage limit during the plan review, and it can run again only on 2026-12-16 at 10:32 AM. Both local reviewers (Codex and Copilot) must run for each ticket, so the ticket stops here.

**Where it is.**
- Branch `feature/50-resume-export-after-summary` (local only, not pushed), worktree `.claude/worktrees/feature-50-resume-export-after-summary`, commits ed728f1 and 458d85f. `npm test` passes. No PR yet.
- The plan review ran 19 rounds. The resume trusts only what was pushed: a merged PR goes on at step 12, a pushed branch gets a new worktree from the pushed head and goes on at step 8 or 9 with the same PR, and with nothing pushed the export starts again at step 1.
- Copilot approved round 16, and gave small findings in rounds 17 to 19, which are applied. Codex reviewed up to round 18; its last findings that were not taken are rejected with reasons in the run's plan file. Codex has not reviewed rounds 17 to 19 as a whole.

**Decision needed.** When Codex can run again, choose one:
1. Run `/workflow-manual 50` (or a new `/workflow-auto`): one more Codex and Copilot plan round on the committed text, then the code review rounds, the PR and the merge. **Recommended.**
2. Go on without a final Codex plan round, because Copilot approved and the Codex findings left are edge cases.

To answer, write a comment that starts with `decision:`, then remove the `question` label. Only a comment from the repo owner counts.

***

**Comment** by `tmathura`, 2026-12-11T21:36:59Z, https://github.com/tmathura/claude-runway/issues/50#issuecomment-7635714220

workflow-auto: hold lifted

The owner chose in chat to go on with this ticket on another machine, so the `question` label is removed. The branch `feature/50-resume-export-after-summary` is pushed (ed728f1, 458d85f). The issue body now holds the plan, the Constitution Check, "Where the work is" and the rejected plan-review findings.

To go on: run `/workflow-manual 50` or `/workflow-auto 50`. It finds the pushed branch, adds a worktree, and resumes at Step 7: the code review round with `code-review`, Codex and Copilot, where Codex checks the final text. Then the PR, the bot reviewers, the merge and the history export. Codex must be able to run on that machine; if it is not ready, the run stops again.
