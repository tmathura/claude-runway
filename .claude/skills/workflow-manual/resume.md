# workflow: manual, resume

"Input" and the steps that this file names are in `SKILL.md`, next to it. When the run goes on at
Step 8, 8b or 9, first read these three steps in full, because the draft check of Step 8 holds then
too. Read them also when a merge of `origin/main` is not committed yet (`git status` says so): go on
with it by "Bring the branch up to date" in Step 9. They are in the `pr-and-merge.md` of the ticket's worktree or, when that worktree is from before
the split, in its own `SKILL.md`. A worktree that is older than the rules of point 3 (below) uses the file of
`$MAIN` instead: look at that before you read.

## Resume

First check the issue against "Tickets" and fix it, as for a ticket id with no branch (see "Input").
Keep the text of its scope lines and its folder line; only move them if needed, so that the folder
line is the last line and the scope lines are above it. A fix does not rename the branch or the
planning folder.

1. Find the branch: `git -C "$MAIN" branch --list "feature/<n>-*" "bugfix/<n>-*"`,
   `git -C "$MAIN" ls-remote --heads origin "feature/<n>-*" "bugfix/<n>-*"` (a branch pushed from
   another checkout is only there) and
   `git -C "$MAIN" worktree list --porcelain`.
2. Enter its worktree (see "Worktrees" in REFERENCE.md). If it has no worktree, invoke
   `workflow-branch` to add one.
3. Find where the run stopped from `git status`, `git log origin/main..HEAD` and the PR of the branch
   ("Find the PR" in `workflow-pr`, with `reviewDecision` added to the fields). When the `workflow-pr` of
   the worktree has no such section, or its `SENSITIVE-TEXT.md` has no "Each outgoing text", the worktree is
   older than these rules. Then use every workflow file and script of `$MAIN`
   (`$MAIN/.claude/skills/workflow-*`) in place of its own, here and at each later step of the run, also where
   a file names another one, and `node "$MAIN/scripts/history.mjs" scan` for each scan. Go on with an open PR.
   With no open PR and a merged one, stop and report it. A closed PR counts as no PR: name it in the report.
   Having no PR is fine. Do not open an ended review loop again ("Resume" under "No requirement or contract
   change" in `REVIEW-LOOP.md`, read after point 4 when the worktree does not have that file). When
   `git status` lists the planning folder's `review.html`, and it was not written by hand ("Spec review page"
   in REFERENCE.md), a page step was cut off. Put the page back first:
   `git restore --staged --worktree -- <file>` when `HEAD` has it, or else
   `git rm -qf --cached --ignore-unmatch -- <file>` and `rm -f -- <file>`.
4. If the worktree has no `.claude/skills/workflow-common/REFERENCE.md` (its branch was made
   before the workflow skills were in the repo under these names), or has no `REVIEW-LOOP.md` next
   to it (its branch was made before the split), bring them in before anything else:
   - `git status --porcelain` must be empty. If not, stop and ask.
   - Run `git fetch origin`, then `git merge origin/main`. If the merge stops on a conflict, run
     `git merge --abort`, then stop and report.
   - Check that both files now exist. If not, stop and report.
5. Say in one line where you resume, for example "Resuming #12 at Step 7: 2 commits, no PR yet."
   Then go on from that step. If the work touches the mod and has no planning notes, stop and ask
   (REFERENCE.md "Planning mode").
