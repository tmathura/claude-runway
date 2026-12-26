# workflow: manual, resume

"Input" and the steps that this file names are in `SKILL.md`, next to it. When the run goes on at Step 8, 8b or 9,
first read these three steps in full, because the draft check of Step 8 holds then too. Read them also when a merge of
`origin/main` is not committed yet (row 1 of "Where the run goes on"). They are in the `pr-and-merge.md` of the
ticket's worktree or, when that worktree is from before the split, in its own `SKILL.md`. A worktree that is older
than the rules of point 3 (below) uses the file of `$MAIN` instead: look at that before you read.

## Resume

First check the issue against "Tickets" and fix it, as for a ticket id with no branch (see "Input").
Keep the text of its scope lines and its folder line; only move them if needed, so that the folder
line is the last line and the scope lines are above it. A fix does not rename the branch or the
planning folder.

1. Find the branch: `git -C "$MAIN" branch --list "feature/<n>-*" "bugfix/<n>-*"`,
   `git -C "$MAIN" ls-remote --heads origin "feature/<n>-*" "bugfix/<n>-*"` (a branch pushed from
   another checkout is only there) and
   `git -C "$MAIN" worktree list --porcelain`.
   Leave out the branch of a merged PR. The same name here and on `origin` is one branch. When more than one
   branch is left, stop and ask which one to resume, and change none of them. After the answer to go on with an
   open PR ("The state of the ticket" in `SKILL.md`), the branch of that PR is the one.
2. Enter its worktree (see "Worktrees" in REFERENCE.md), then do "Catch up" in
   `$MAIN/.claude/skills/workflow-branch/SKILL.md` before anything else, because the worktree can be older than
   that section. If it has no worktree, invoke `workflow-branch` to add one: it does the same. Then, when `git
   rev-parse -q --verify MERGE_HEAD` prints a commit that `git merge-base --is-ancestor MERGE_HEAD origin/main` finds
   on `main`, a merge of `origin/main` is not committed: go to row 1 of "Where the run goes on" now, because the next
   points need a clean tree.
3. Find where the run stopped from `git status`, `git log origin/main..HEAD` and the PR of the branch ("Find the PR"
   in `workflow-pr`, with `reviewDecision` added to the fields). When the `workflow-pr` of the worktree has no such
   section, or its `SENSITIVE-TEXT.md` has no "Each outgoing text", the worktree is older than these rules. Then use
   every workflow file and script of `$MAIN` (`$MAIN/.claude/skills/workflow-*`) in place of its own, here and at each
   later step of the run, also where a file names another one, and `node "$MAIN/scripts/history.mjs" scan` for each
   scan. Go on with an open PR. With no open PR and a merged one, the PR merged after the check in "Input": do "The
   state of the ticket" there again, which asks when the issue is open. A closed PR counts as no PR: name it in the
   report. Having no PR is fine. Do not open an ended review loop again ("Resume" under "No requirement or contract
   change" in `REVIEW-LOOP.md`, read after point 4 when the worktree does not have that file). When `git status` lists
   the planning folder's `review.md`, or its old `review.html`, and it was not written by hand ("Spec review page" in
   REFERENCE.md), a page step was cut off. Put each of these files back first:
   `git restore --staged --worktree -- <file>` when `HEAD` has it, or else
   `git rm -qf --cached --ignore-unmatch -- <file>` and `rm -f -- <file>`.
4. If the worktree has no `.claude/skills/workflow-common/REFERENCE.md` (its branch was made
   before the workflow skills were in the repo under these names), or has no `REVIEW-LOOP.md` next
   to it (its branch was made before the split), bring them in before anything else:
   - `git status --porcelain` must be empty. If not, stop and ask.
   - Run `git fetch origin`, then `git merge origin/main`. If the merge stops on a conflict, run
     `git merge --abort`, then stop and report.
   - Check that both files now exist. If not, stop and report.
5. Take the first row that fits in "Where the run goes on" (below). Say in one line the row and the step, for example
   "Resuming #12 at Step 7 (row 11): 2 commits, no PR yet." Then go on from that step. After the work of a row
   from 5 to 8, read the table again from the top. When no row fits, stop and ask, with the state that you found.

### Where the run goes on

Read `git status`, `git log origin/main..HEAD`, the planning folder, the issue body and the PR first. A merged ticket
never gets here ("The state of the ticket" in `SKILL.md`). In a spec ticket, first write `.specify/feature.json`
(`{"feature_directory": ".specify/specs/NNN-<name>"}`), because a new worktree has none. "The work" below is a commit
with changes of the ticket other than its planning folder. A planning file that still holds the placeholders of its
template counts as not there. When `fix.md` is there and `test.md` is not, run `/speckit-bug-test` before the next
commit, push or merge, whatever the row.

| Row | State | Go on at |
| --- | --- | --- |
| 1 | A merge of `origin/main` is not committed (point 2 of "Resume") | "Bring the branch up to date" (`pr-and-merge.md`), after the merge command of its point 3: solve the conflicts that are left, then point 4 |
| 2 | The open PR is a draft that the owner made (the draft check of Step 8) | Stop, as Step 8 says |
| 3 | A changed or new file that nobody can place | Stop and ask |
| 4 | The ticket has changes outside its planning folder, committed or not, and one of these holds: they touch the mod and there is no planning folder; or `spec.md` is there, and `plan.md` or `tasks.md` is not | Stop and ask (REFERENCE.md "Planning mode") |
| 5 | No commit has the work, `spec.md` is there, and `plan.md` or `tasks.md` is not | The next skill of the order in REFERENCE.md "Spec Kit". Never `/speckit-specify` again: it writes over the spec |
| 6 | A spec with `tasks.md`, and no `Analyze:` line in the issue | "The analyze passes" (REFERENCE.md) |
| 7 | `assessment.md` says `Mode: spec flow`, or it has no `Mode:` line and there is no `fix.md` | `BUG-TRIAGE.md`: first the stops of "Results" for its verdict, then "Constitution Check" or "Mode: spec flow" |
| 8 | No commit has the work, and the issue has no `## Plan comparison` or no `Plan review:` line in it | The part of the planning that is missing (the start of Step 4), also the plan review when the planning files are committed. Keep the planning files that are there |
| 9 | Changes of the ticket are not committed | When the loop of Step 7 has ended and the PR is open and no draft: "Resume" in `REVIEW-LOOP.md`, its part for the PR review loop. Otherwise Step 4: compare them with the plan, finish them, then Step 5 |
| 10 | No commit has the work, or the loop of Step 7 has not ended and a part of the work is missing: an open task in `tasks.md`, no `fix.md`, no `test.md`, or another part of the plan | Step 4, or Step 5 when only `test.md` is missing |
| 11 | The review loop of Step 7 has not ended ("Resume" in `REVIEW-LOOP.md`) | Step 7 |
| 12 | There is no open PR, or it is a draft, or the newest `Address review round` commit is not on `origin`, or point 3 of "Resume" put a `review.md` back | Step 8, with its page step and its draft check. Commits that are not pushed get no new review |
| 13 | An open PR | "Resume" in `REVIEW-LOOP.md`, its part for the PR review loop: it says whether to push first. When that loop has ended for the head of the branch: Step 9 |

## A merged ticket

"The state of the ticket" in `SKILL.md` sends you here, with the merged PR and its merge commit. Read
`pr-and-merge.md` of the main checkout first. Make no branch for the ticket. Do points 4 to 9 of "To merge" in
Step 9 for this PR. A run that ended early can have done some of them, so:

- **Point 4:** only when the session is in a worktree.
- **Point 5:** only the worktree and the local branch with the `headRefName` of the PR, when they are there.
  When the worktree has a change, or `git -C "$MAIN" merge-base --is-ancestor "<branch>" <headRefOid>` does not
  end with exit 0 (after a `git fetch origin refs/pull/<pr>/head`), stop and ask: that work never merged.
  A branch that is still on the remote is reported and not deleted: GitHub deletes it at the merge, so somebody
  can have pushed to it since.
- **An export that merged already** (`export/<n>-history` is `MERGED` in the list): remove its worktree and its
  local branch when they are still there and pass the same two checks. Pieces that do not pass belong to a later
  export: leave them, report them, and go on. Also check the CI run on `main` for its merge commit ("Step 4, the
  CI run" in `RELEASE-RECORD.md`) and report its result, because the run can have ended before that check. Leave
  out the rerun of that step: the earlier session can have used it.
- **An export that did not merge** (an open PR, or only a branch or a worktree), also next to one that
  merged: point 8 leaves it alone, as the pieces of another run. Report the PR, the branch and the worktree.
  When no other session works on them, the owner closes the PR and deletes them, and a new run then makes the
  export. The next export of any ticket holds this history too.
- **Point 7:** the PR raised the mod version when `package.json` has another version at the merge commit than at
  its first parent (`git show <merge commit>^:package.json`). "Record" and "Setup step 1" in
  `RELEASE-RECORD.md` say whether a run is still due, so that it never runs twice.
- **Point 8:** as it is written. A new session has no export record, so the export starts at step 1, also
  when an export merged already: step 4 of `EXPORT.md` finds "no export needed" when nothing changed since.
