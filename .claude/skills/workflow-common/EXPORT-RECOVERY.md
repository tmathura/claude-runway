# workflow: export recovery

A "step" here is a step of the export in `EXPORT.md`: read that file too. The points and
the cases are in this file.

**Resume after a summary.** After a summary of the conversation, read this session's export
records. A record with `state: open` is this session's own export: finish it before anything
else (`workflow-auto`: in the order of the lines in its report). First leave the export worktree
with `ExitWorktree` (`keep`) when the session is in it: no case goes on in the old worktree. When the record's `failed:` names a secret or a private
detail, or `$WT_ROOT/history-hold.md` exists, tell the owner first from the local files (the
record, the `--finds` file, the hold file), as the third case below says, so that a query that
fails later cannot hold the notice back. Add the PR link and the review comment when point 1
finds them. When the record has `merged find:`, give the notice of the first case below at this
point instead, with the PR and the merge commit from the record, for the same reason. In the
fourth and fifth cases below, a record write that fails stops the resume: report it. In the
other cases, it is reported and the case goes on.

Then, when the record has `testing: yes` and no `failed:`, handle the report of the test subagent. When
`$WT_ROOT/history-hold.md` exists, only stop the subagent if it still runs. Otherwise wait for it while
it runs, do the state check in the export worktree, and take the line out when the report passes. When
the report is lost, shows a failure or does not pass its check, write `failed:` with that reason. When
one of these writes fails, stop the resume and report it.

When the record has neither `commits:` nor `pr:`, and it has `no export needed` or `failed:` or
`$WT_ROOT/history-hold.md` exists, nothing of this run was pushed: skip points 1 and 2, find
only the local pieces in point 3, and go on with the second or the third case, so that a
network error cannot block the local cleanup.

1. Run `git -C "$MAIN" fetch origin`. Read the remote branch with
   `git -C "$MAIN" ls-remote origin "refs/heads/export/<n>-history"`, and use only the line whose
   second column is exactly `refs/heads/export/<n>-history`. Read the PRs with
   `gh pr list --head "export/<n>-history" --state all --limit 100 --json number,state,headRefOid,isCrossRepository,mergeCommit`.
   Each command that fails is tried once more. A second failure stops the resume: change
   nothing, keep the record open, and report it. A list of 100 PRs may be cut off: it stops the
   resume in the same way. One exception, here and in "A failed export": when the failure is a
   secret or a private detail (`failed:` or this run says so, or `$WT_ROOT/history-hold.md`
   exists), a `git fetch` or an `ls-remote` that fails twice does not stop
   the close of the PR, because the read of the PR alone shows that it is this run's. A PR list
   that fails or is cut off does not stop it either when the record has `pr:`: read that PR with
   the `gh pr view` of point 3. Close it
   as "A failed export" says, leave the remote branch, and keep `state: open`.
2. Leave out each PR from a fork (`isCrossRepository` true): it is never this run's. Report
   each one.
3. Find this run's pieces. Decide all of them before you remove any. Compare full SHAs.
   - The worktree: the record has `worktree: created`, and
     `git -C "$MAIN" worktree list --porcelain` shows `$WT_ROOT/export-<n>-history` (on
     Windows, git prints `C:/...` where Git Bash has `/c/...`: the same folder) on the branch `export/<n>-history`, with a HEAD that is `base:` or in `commits:`.
   - The local branch: the record has `worktree: created` and the branch tip is `base:` or in
     `commits:`. Read the tip with
     `git -C "$MAIN" for-each-ref --format='%(objectname) %(refname)' "refs/heads/export/<n>-history"`,
     and use only the line whose second column is exactly `refs/heads/export/<n>-history`.
     Exit 0 with no such line means that the branch is gone.
   - A local `git` read that fails (here, or in point 4 of "Removing this run's pieces" in
     `EXPORT.md`) does not show that a piece is gone or is another run's. Try it once more. After a
     second failure, leave the local pieces, keep `worktree: created`, `base:` and `state: open`,
     and report it. Only the first and the third cases below, and "A failed export", then go on,
     with the PR and the remote branch. The other cases stop the resume.
   - The remote branch: its SHA is in `commits:`.
   - The PR: the record's `pr:`. When the list does not hold it, read it with
     `gh pr view <pr> --json number,state,headRefOid,isCrossRepository,mergeCommit`, with one
     retry as in point 1. With no `pr:`, it is the one PR whose `headRefOid` is in `commits:`:
     write it to `pr:`. More than one such PR stops the resume, as a failed query does. Either
     way, the PR is this run's only when it is not from a fork and its `headRefOid` is in
     `commits:`. Otherwise leave it as it is and report it.
   - When the PR and the remote branch are both this run's and the PR is `OPEN`, but its head is
     not the remote SHA (GitHub can show the old head for a moment after a push), read both once
     more. When they still differ, stop the resume, as a failed query does. Skip this point when
     the second or the third case below holds, and in "A failed export": then nothing goes on
     from the pushed branch, and a PR with a secret must not stay open.

   A worktree or branch that fails these checks is not this run's, even at the same path or
   name (the owner may have removed this run's pieces, and another run made new ones): leave it
   and report it. That also holds for this run's own commit whose SHA a summary kept out of
   `commits:`; the owner removes it.
4. Go on with the first case that fits:
   1. This run's PR is `MERGED`: the export did not fail, so `merge commit:` is its outcome. First read
      `gh pr view <pr> --json baseRefName --jq .baseRefName`. Go on only when it prints `main`. When it fails or
      prints nothing, try once more. After a second failure, or with another base, keep the record as it is, tell the
      owner the PR and what the read gave, give the owner notice of this case (below) for each secret or private detail
      that the record, the hold file or this run knows of, and stop.
      In one record write, write `merge commit:`, keep a `merged find:` that is there already,
      and otherwise replace `failed:`: by
      `merged find:` with the same text, when it names a secret or a private detail (so
      `secret (exit 4)` stays apart from a find of step 9); by
      `merged find: hold file`, when it names neither and `$WT_ROOT/history-hold.md` exists; by
      nothing for any other reason. When the record now has `merged find:` (also from an earlier
      resume), tell the owner at once, in chat and with a notification if the session can send
      one, with the PR, and with the kind and the place from the sources that
      the third case names (the `--finds` file, the review comment or the hold file). Never
      give the value, and post nothing about it on GitHub. For a find of step 9, say that
      the merged commit holds it. For the hold file alone, say that the merged commit may hold
      it, because another export may have found it. For exit 4, say that the secret is public on
      GitHub, and that the stopped export wrote no file; do not say that `main` is free of it,
      because a copy that was kept before can hold it. `workflow-auto` stops the run early after
      step 12. Then remove this run's local pieces with `--force` (a summary can fall in the
      middle of a step, so they are not trusted), and go on at step 12 in `EXPORT.md`.
   2. The record says `no export needed`: remove this run's local pieces and close the record;
      do not start again.
   3. The record has `failed:`, or `$WT_ROOT/history-hold.md` exists (then write
      `failed: secret (<kind from the hold file>)` when the record has no `failed:`, or
      `failed: secret (exit 4)` when the newest entry of the file says `exit 4`): "A failed
      export". For a secret or a private detail, tell the owner again, as "Sensitive text" in
      `SENSITIVE-TEXT.md` says. For exit 4, the kind and the place are in the `--finds` file; when
      it is missing, say that exit 4 found a secret and that its kind and place are in the export's
      output. For a find of step 9, give the PR link and the review comment. With no PR or no such
      comment: for a secret, give the date and the kind from the hold file; for a private detail,
      say that step 9 found one and added the word to the terms file.
   4. The remote branch is there and is this run's (point 3), and one of these two is also true:
      there is an `OPEN` PR of this run whose head is the remote SHA; or there is no PR of this
      run and no `OPEN` PR of another run. The export goes on from what was pushed. First remove this run's local pieces: a summary can fall in the middle of
      a step, so they are not trusted. If a piece is left, stop the resume. Remove
      `worktree: created` and `base:` from the record. Then make a new worktree from the remote
      SHA that point 1 read (the full SHA, not the ref, which a fetch in another checkout can
      move). In the same Bash call, write the record, as step 1 does, and then set the upstream
      (the plain push of step 11 needs it). The write comes first, so that the record still
      names the new pieces when the upstream fails:

      ```bash
      git -C "$MAIN" worktree add --no-track -b "export/<n>-history" "$WT_ROOT/export-<n>-history" <remote SHA> && <write worktree: created and base: <remote SHA>> && git -C "$WT_ROOT/export-<n>-history" branch --set-upstream-to="origin/export/<n>-history"
      ```

      If `git worktree add` fails (a folder or a branch that is not this run's, a commit that
      the fetch did not bring, or a disk error), stop the resume: keep the record open, leave
      the PR and the remote branch, and report what is in the way. If `git worktree add`
      worked but the write or the upstream fails, remove the worktree and the branch that the
      command just made, and stop the resume in the same way. Then do step 2, and go on at
      step 9 with an open PR, or at step 8 with none.
   5. There is no PR and no remote branch of this run, no remote branch at all, and no `OPEN`
      PR of another run: nothing was pushed. Remove this run's local pieces. If a piece is left,
      stop the resume. Write `restarted` and `state: closed` in the record, then start again at
      step 1, which writes a new record. Steps 1 to 7 are all local, so this is the same as
      going on.
   6. Any other case: "A failed export". A PR or a branch that is not this run's is not changed
      and is reported, as step 1 does for another run's branch.

**A failed export** (any step before the merge). Write `failed:` in the record, and leave the
export worktree with `ExitWorktree` (`keep`) when the session is in it. When the record has
`commits:` or `pr:`, read the remote branch and the PRs as points 1 to 3 of "Resume after a
summary" say, with the same rules for a query that fails. With neither, nothing was pushed:
skip those queries, so that a network error cannot block the local cleanup. When they show
that this run's PR is `MERGED` (a merge whose answer was lost), the export did not fail: go on
as the first case of the resume says, with its owner notice. Otherwise remove only this run's
pieces. The commit SHAs decide, not whether a push or `gh pr create` said it
succeeded, so a reply that was lost cannot leave this run's branch or PR behind:

- the worktree and the local branch: "Removing this run's pieces" in `EXPORT.md`;
- the PR, only an `OPEN` PR of this run: comment the reason, then `gh pr close <pr>`, with no
  `--delete-branch`. Check the text of the comment first ("Each outgoing text" in `SENSITIVE-TEXT.md`). Close
  it only after the comment was posted: when the comment fails twice,
  leave the PR open and keep `state: open`, so that a resume posts it. The comment starts
  with "The export is stopped.", and no other comment of the run starts so. Before each try, and
  after a try that failed, read the PR's comments: one from the logged-in account with that start
  counts as posted, so do not post it again. A read that fails counts as not posted. On exit 4
  (`failed: secret (exit 4)`), close the PR with no comment, also when the hold file exists:
  "On exit 4" in `SENSITIVE-TEXT.md` posts nothing on GitHub. Otherwise, when the failure is a
  secret or a private detail of step 9 (`failed:` says so, or `$WT_ROOT/history-hold.md` exists),
  the comment is only "The export is stopped. The owner is told why.", as step 9 says. What this run
  knows of the failure counts too, not only the record, because the write of `failed:` can fail. For
  such a find, close the PR also when the comment fails twice, and report that the comment is
  missing: a PR with a secret must not stay open;
- the remote branch, only when it is this run's and no `OPEN` PR of this repo is left on it,
  because GitHub closes a PR whose branch is deleted. Read both again right before the delete,
  because the steps above take time: `git push origin --delete "export/<n>-history"`. A branch that only another `OPEN` PR (not
  this run's) keeps is left and reported, and does not count as a piece left.

A failed command is handled as point 4 of "Removing this run's pieces" in `EXPORT.md` says. What is
not this run's is left alone and reported. Write `state: closed` when no piece of this run is left.
Report the failure and its reason
(`workflow-manual`: the Step 9 report; `workflow-auto`: "For you"). The ticket stays done, and
the next export makes the files again.

**The rare cases of the record.** One more line that the export record ("The export record" in
`EXPORT.md`) can hold:

- `merged find: <the text of failed:, or hold file>`, when the PR turned out to be merged
  although the export had found a secret or a private detail, or a hold file exists (the first
  case of the resume). It is a note next to `merge commit:`, never an outcome. Once written it
  is never changed, and it stays in the closed record;

A record that is lost or cannot be read leaves the export as it is: the next run sees another
run's branch, leaves it and reports it, and the owner removes it.

## The order in workflow-auto

"After a summary, the history export" in `workflow-auto` says when this runs. "The report", "For you",
"Ready for the next ticket" and the exit-4 row are in that skill.

When the report has no "Done" entry for the ticket (its report was replaced), add one from the
record. The ticket's merge commit is the one in its "export in progress" line. When that line has
none, it is the one of the ticket's newest merged PR on GitHub whose title starts with `[#<n>]`
and is not the export title. Look it up only after the try to finish the
record, whatever its result (closed, still open or no record), and after the owner notice for a
secret, a private detail or a `merged find:`, so that a failed lookup holds back neither. If it
fails twice or finds no PR, list the ticket under "For you" and stop the run early:

- First write an "export in progress" line for each open export record that has none (an
  earlier run whose report was replaced), so that the next point finds it after it closes. It
  has only the ticket number until the lookup gives the PR and the merge commit.
  Then give the owner notice at once for each line whose record names a secret.
  Then take the lines one at a time, in the order of the report: finish the record when it is
  open ("Resume after a summary" in `EXPORT-RECOVERY.md`), and do all the points below
  for it before the next line. A point that stops the run early also leaves the lines that are
  still to come: list them under "For you".
- For an "export in progress" line, read the ticket's record (`<scratchpad>/export-<n>.md`):
  - closed, and it does not say `restarted`: update the ticket's "Done" entry from the record
    (`merge commit:`, `failed:` or `no export needed`) and check "Ready for the next ticket".
    A failed export also goes under "For you", with its reason and what was removed or left. With
    `failed: push protection`, tell the owner and stop the run early;
  - no record (or one that cannot be read), or a record that says `restarted`: step 1 wrote no
    new record. Start the export at step 1 ("History export" in `EXPORT.md`), unless
    finishing the open record (the first point of this list) already started it again for this ticket. When the export ends, handle its
    new record by the point that fits it (closed or open). A step 1 that ends with no record
    (a hold, another run's branch, a fetch or a first record write that failed) is handled as
    a closed record with a failed export;
  - open (a resume that stopped on a query error, a cleanup that could not finish): update the
    ticket's "Done" entry with the export's state. Run the after-merge checks of "Ready for the
    next ticket" (the pull, the CI run on `main`, a fix ticket for a red run) for the ticket's
    merge commit, and for the record's `merge commit:` when it has one. Then list the export
    under "For you" with what is left, keep its line, and stop the run early.
- This point and the next concern only the records handled above (open at the summary, or
  named by an "export in progress" line), not the closed records of earlier tickets. A record
  whose failure is a secret (`failed:` says so, or `$WT_ROOT/history-hold.md` exists now,
  whatever the record says; not a step 1 that ended with no record, and not a record with
  `merged find:`, which has its own rule below), open or closed, follows the exit-4 row below:
  tell the owner, list it under "For you", and stop the run early. The kind and the place come from where the
  third case of "Resume after a summary" in `EXPORT-RECOVERY.md` says (the `--finds` file, the
  review comment or the hold file). A record with `failed: private detail`, open or closed: tell the
  owner the same way, and list it under "For you" with the note of "Sensitive text" in
  `SENSITIVE-TEXT.md` that the lasting fix is an edit on GitHub. A record with `merged find:`, open
  or closed: the export merged, so "Done" gives its merge commit. Tell the owner as the first case
  of "Resume after a summary" in `EXPORT-RECOVERY.md` says, list the find under "For you", and stop
  the run early. This holds with no summary too.
- When the record is closed (or step 1 ended with no record), remove the line last: after the
  report update, the check, and the owner notice for a secret or a private detail. When the
  export stops the run early, remove the line only in the last report write before the stop (or
  when the owner answers and the same run goes on). So a summary before the stop finds the line
  and stops again, and the next run does not. An open record keeps its line.
- A "Done" ticket whose entry gives no outcome of its export, and which has no line, was merged
  but is not finished. After the points above, and before a stop that its release run asks for,
  go on with it at the first of the points 4 to 8 of `workflow-manual` Step 9 (`pr-and-merge.md`) that is not done
  (the cleanup, the pull, the release run by "Record" in `RELEASE-RECORD.md`, the export).
