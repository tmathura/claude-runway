# workflow: manual, PR and merge

Steps 1 to 7 are in `SKILL.md`, next to this file.

## Step 8. Push and PR

First look for a change of this ticket that is not committed, by the rules of check 4 in `workflow-pr`. A
`review.html` that the page step built does not count. When there is one, no review saw it. Then it is a new
Step 4 change: go on at Step 5, and come back here after Step 7. Never commit an untracked file when it is not
clear that this ticket made it and needs it, also one in the planning folder: stop and ask. A file that is not
the ticket's must leave the planning folder before the push, because the page build reads that folder.

Then do the page step ("Spec review page" in REFERENCE.md "Checking review findings"); its build runs in a
`sonnet` subagent. Then invoke `workflow-pr`.

A draft PR needs a check, because online reviewers skip drafts and Step 9 needs a PR that is not a
draft. Read `isDraft` with `gh pr view <n> --json isDraft`, and the comments from all pages with
`gh api --paginate repos/tmathura/claude-runway/issues/<n>/comments --jq '.[] | {login: .user.login, created_at, body}'`
(`gh pr view` gives only the first 100).

- Look only at the comments `workflow-auto: made draft` and `workflow-auto: resumed` that the
  owner's login posted (`gh api user --jq .login`). If the PR is
  a draft and the later of these is `made draft`, then `workflow-auto` made the draft. After the
  push, comment `workflow-auto: resumed`, then run `gh pr ready <n>`.
- Leave any other draft as it is: the owner made it. Stop before Step 8b. Report that the PR is an owner's draft; the owner
  marks it ready by hand. (Under `workflow-auto`, the ticket is Not done.)
- A resume that starts after this step does this check at once.

## Step 8b. PR review loop

Run the PR review loop (`PR-REVIEW-LOOP.md`) until it ends. Before each round, read REFERENCE.md
"Checking review findings" and "Subagents", `PR-REVIEW-LOOP.md`, and the file of each online reviewer.

## Step 9. Merge (always ask, unless `workflow-auto` answers)

The PR is ready when all of these are true:

- Both review loops ended by their own rules, and every finding is fixed or rejected with its
  reason. Any reviewer marked unavailable is named as not available in the PR body.
- `gh pr checks <n>` shows every check passed, or there are no checks ("The CI wait", below).
- `gh pr view <n> --json state,isDraft,mergeable,mergeStateStatus,headRefOid,baseRefName` shows `OPEN`, not a
  draft, the base `main`, `MERGEABLE`, `CLEAN`, and a `headRefOid` equal to `git rev-parse HEAD`. Read it after the
  checks have ended: while a required check runs, the state is `BLOCKED`. When it stays `BLOCKED` with every
  check passed and no open thread, look for the CodeQL scan and start a missing one ("A missing CodeQL scan" in
  REFERENCE.md). Then run these checks again on the new head.
- The working tree is clean.

Another base than `main`: do not merge. Stop and report it.

**The CI wait.** Wait for running checks with a background `exec gh pr checks <n> --watch --interval 30` and a
background `exec sleep 1800` timer ("Background calls" in `REVIEW-LOOP.md`):

- The watch ends first: read `gh pr checks <n>`. When a check still runs, the watch ended on an error: start it again
  under the same timer. Otherwise stop the timer.
- The timer ends first: stop the watch, and read `gh pr checks <n>` once more. When a check still runs, the PR
  is not ready, and the result is "CI did not end in 30 minutes". Ask: **Wait again (Recommended)** / **Stop**.

This question and the one of "A failed check" take the place of the one for a PR that is not ready, below.

**A failed check.** Find its cause before you change anything. A check whose link has no `/actions/runs/` has no run to
read or to rerun. For `CodeQL`, read the alerts of the PR on GitHub: an alert is **Fix first**. The check of an online
reviewer follows the file of that reviewer ("Reviewers" in REFERENCE.md). For each other check, read how each job of
the run ended with `gh run view <run id> --json attempt,jobs`, and the log of a failed step with
`gh run view <run id> --log-failed` (a job that got no runner has no log). Then take the first case that fits:

1. This PR caused a failure, or the cause is not clear: the PR is not ready, and the answer is **Fix first**.
2. Every failed job was cancelled, got no runner, or failed in a test or a step that this PR did not touch and
   whose code it did not change, and `attempt` is `1`: rerun these jobs once with
   `gh run rerun <run id> --failed`. Wait with a background `exec sleep 30` until `attempt` is higher, 20 times at
   most, and only then do "The CI wait" again. When the command fails or `attempt` stays `1`, take case 3. Do not
   start a second rerun.
3. The same, and `attempt` is `2` or higher: the rerun is used up, also when an earlier session used it, and the
   failure is real. The PR is not ready. Report it and ask: **Stop (Recommended)** / **Fix first**.

A CodeQL scan that GitHub never starts is another case, because every listed check is green ("A missing CodeQL
scan" in REFERENCE.md).

**Bring the branch up to date.** The ruleset on `main` ("Branch rules" in REFERENCE.md) merges a PR
only when its branch has the latest `main` and its CI passed on that code. When `mergeStateStatus`
is `BEHIND` (`main` has moved on), or `mergeable` is `CONFLICTING`, "Fix first" is:

1. `git status --porcelain` must be empty. If not, stop and ask.
2. `git fetch origin`. If it fails, stop and report.
3. `git merge --no-commit --no-ff origin/main`, so the merge stays staged for Step 5. If it
   stops on a conflict that needs a decision, run `git merge --abort`, then stop and ask. Resolve
   any other conflict and stage the result. If it says `Already up to date`, the branch has `main`
   already: read the state again. If it still shows `BEHIND` or `CONFLICTING`, stop and report.
   Otherwise skip point 4 and run the readiness checks again.
4. Step 5 on the staged merge. Stage each fix (`git add -u`, or `git add <path>` for a new file).
   Do the check of the staged files of `workflow-commit` step 3 on each conflict that you resolved and each
   fix, and check the message as its step 6 says. Then commit with `git commit -F <file>`, with a message in
   the "Naming" format and the description `Merge origin/main` (as `workflow-commit` writes it). Then do
   Steps 7, 8 and 8b on the new head, and run the readiness checks again.

Report the PR URL, the rounds of each loop, any rejected findings, and whether the PR is ready. Then
ask:

- **If it is ready:** **Merge now (Recommended)** / **I'll review it myself first** / **Stop**.
- **If it is not ready:** say what is missing. Ask **Fix first (Recommended)** (back to Step 4) /
  **Stop**. There is no "merge anyway".

After the user's own review, ask again: **Merge now (Recommended)** / **More changes** (back to
Step 4) / **Stop**. On **Stop**, leave the PR open and keep the worktree.

To merge:

1. Keep the `headRefOid` that the readiness check saw; the user approved that commit. Run the
   readiness checks above again. If one of them does not hold, do not merge, and report it. When
   `headRefOid` changed, go back to the review loops for the new head (for `BEHIND`: "Bring the branch up to
   date"), and ask again. A check that fails or still runs follows "A failed check" and "The CI wait".

   Then check the title and the body of the PR as they are on GitHub now, because they become the squash
   commit and somebody can have edited them ("Each outgoing text" in `SENSITIVE-TEXT.md`, with
   `--merge-message`):

   ```bash
   gh pr view <n> --json title,body --jq '.title, .body' > "<scratchpad>/squash-<n>.txt"
   ```

   When the command fails or the file is empty, try once more. After a second failure, do not merge: stop and
   report. A secret in that text is public already: add it to the hold file ("The hold file" in
   `SENSITIVE-TEXT.md`), stop, and tell the owner at once. For a private detail, add the word to
   `$WT_ROOT/history-terms.txt`, so that no export copies it, then stop and tell the owner too.
   Do not edit the PR in these two cases: the owner decides that. When the only find is words that skip CI,
   correct the text in a file, check that file, and only then run `gh pr edit`. Then read and check the text on
   GitHub again. The head did not change, so this needs no new review round.
2. Read `gh pr view <n> --json baseRefName --jq .baseRefName` once more: it must print `main`. Then run
   `gh pr merge <n> --squash --delete-branch --match-head-commit <approved headRefOid>`. GitHub
   then refuses the merge if anything was pushed after the approval. Pass no message: the squash
   commit must be the PR title and body ("Merge style" in REFERENCE.md).
3. Whatever exit code point 2 gave, check that `gh pr view <n> --json state,mergeable,mergeStateStatus,baseRefName`
   shows `MERGED` and the base `main`. When it merged into another base, stop and report it, and do none of the
   points below. If it is `BEHIND` or `CONFLICTING`, bring the branch up to date and ask again.
   Otherwise, if it is not `MERGED`, stop and report.

   For the ticket's own PR, not for an export PR, then check that the merge closed the issue:
   `gh issue view <issue> -R tmathura/claude-runway --json state --jq .state`, where `<issue>` is the number of the ticket, not of the PR.
   GitHub can need a moment: when it is still `OPEN`, wait 10 seconds and read it again. When it stays `OPEN`,
   close it with a comment that names the PR: check the text ("Each outgoing text" in `SENSITIVE-TEXT.md`), post
   it with `gh issue comment <issue> -R tmathura/claude-runway --body-file "<file>"`, and only when that worked, run
   `gh issue close <issue> -R tmathura/claude-runway` and read the state again, whatever the command gave. Try a step that fails once
   more. After a second failure, go on with the next points and report the open issue in point 9, because the
   merge is done.
4. `ExitWorktree` with `action: "keep"`.
5. Run the "Cleanup" commands in `workflow-branch`, only after the check in point 3.
6. Run `git -C "$MAIN" pull --ff-only origin main`.
7. If the PR raised the mod version, it is a release ("Is this ticket a release?" in REFERENCE.md).
   Do the release run ("Release run" in `RELEASE.md`, with `RELEASE-RECORD.md`) on the merge commit.
   It asks only at its step 3, where it opens the test session and the owner reads the band. When
   its Setup ends it (nothing to run, a release that waits for the owner, a claim that fails, or a
   query error), there is no question and no "Result": report it and go on with point 8. Only when
   its result allows publishing, show the `CHANGELOG.md` summary and the generated notes preview,
   and ask: **Publish (Recommended)** / **Not now**. On **Publish**, write `publish answer: publish`
   to the record, then follow "Publishing" in `RELEASE.md`, with its tag check. On **Not now**, set
   the record's result to `waits` at once ("Result" in `RELEASE.md`), then go on with point 8. After
   a summary while the record is `ready`, "Before a run, read every record" ("Record" in
   `RELEASE-RECORD.md`) brings the run back to this point.
8. Do the history export ("History export" in `EXPORT.md`): the export PR for this ticket. Do
   it after point 7 whatever the release run gave, also when the release waits or failed. Do not
   ask before its merge: the answer to the merge question above covers it. If it fails, the
   ticket is still done. After a summary, read this ticket's export record
   (`<scratchpad>/export-<n>.md`). An open record: go on by "Resume after a summary" in
   `EXPORT-RECOVERY.md`. No record (or one that cannot be read), or a record that says `restarted`:
   start the export at step 1, whose checks leave another run's pieces alone. A closed record that
   does not say `restarted`: do not run step 1 again, but go on to point 9 with the record's outcome
   (`merge commit:`, `no export needed` or `failed:`); for a secret or a private detail, tell the
   owner as the third case of "Resume after a summary" in `EXPORT-RECOVERY.md` says, and for
   `merged find:` as its first case says. With a `merge commit:`, first do the pull of step 12 again
   and read the result of its CI run (wait for a run that is still going, and start no new rerun),
   because the record does not hold them.
9. Report the PR URL, the merge commit on `main`, the release URL if there is one, the fix ticket for a
   failed release, each release run record that is not finished ("Record" in `RELEASE-RECORD.md`) with what
   it asks of the owner, the rounds of each loop, and any rejected findings. Report the export PR with its
   merge commit, or why there is none, a pull that failed or a CI run on `main` for the export that did
   not end with `success` (its result, and its link if there is one), and each new sensitive find by
   its kind and place.
