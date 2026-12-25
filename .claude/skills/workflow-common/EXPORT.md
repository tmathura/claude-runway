# workflow: history export

## History export

What each file of the history is, and who writes it, is in "History" in `docs/development.md`.

**When.** After the ticket's PR is merged and its cleanup is done (`workflow-manual` Step 9,
points 4 to 6), and after its release run and its release if it is a release, whatever the result
of that run, so that the run table reaches the repo. Run every command from the main checkout unless a step
names the export worktree.

**Rules.**

- The branch, the worktree, the commit subject and the PR title are in "Naming" in `REFERENCE.md`.
- The export PR holds only files that `npm run history -- export` wrote. Never edit a file in
  the export worktree by hand. A fix to the command, or to a page it builds, needs its own ticket.
- It has no plan, no blind plan and no local review rounds. CI must pass, and the online
  reviewers still review it ("PR review loop" in `PR-REVIEW-LOOP.md`).
- The merge answer of the ticket covers it ("Commit and push rules" in `REFERENCE.md`). Do not ask
  again.
- If the export PR cannot be made or merged, the ticket is still done. Report it. The next export picks it up.

**The export record.** Each export keeps a record in the session's own scratchpad,
`<scratchpad>/export-<n>.md`. The scratchpad belongs to one session and survives a summary of
the conversation, so no other session can read or claim it. With the record, a session can find
its own export again after a summary ("Resume after a summary" in `EXPORT-RECOVERY.md`). The record
holds:

- the ticket `#<n>`, and `state: open` or `state: closed`;
- `worktree: created` and `base: <full SHA>`, the commit the branch started from;
- `commits:` the full SHA of each commit this run made on `export/<n>-history` (steps 6, 10
  and 11), written right after the commit. If it cannot be written, do not push: the export
  failed;
- `testing: yes` while the test subagent of step 5 has no accepted report, so that a summary cannot
  lose a test;
- `pr: <number>` once step 8 opened the PR, and `merge commit: <full SHA>` once step 11 saw
  `MERGED`;
- `failed: <reason>` once the export failed, before its cleanup starts. On exit 4 it is
  `secret (exit 4)`. For a find of step 9 it is `secret (<kind>)` or `private detail`. Never
  write a value or a place in the record;
- `no export needed`, when step 4 found nothing, or `restarted`, when a resume started the
  export again.

Step 1 writes the record, with `state: open`, and replaces an earlier closed record of the same
ticket. Each write puts the whole record in a new file in the scratchpad, then renames it over
the old one, so a write that fails leaves the old record whole. Any other record write that
fails is reported, and the step goes on (its cleanup, pull and checks still run); the record
stays as it was, and a resume reads the state from git and GitHub. The steps below name the
writes that work otherwise.

The record gets `state: closed` when the export ends and every piece of this run is removed: at
the end of step 12 (after its pull and its CI check, whatever their result: the after-merge rules
handle those; only when the record has `merge commit:`), of "no export needed" (step 4) and of "A
failed export" in `EXPORT-RECOVERY.md`. The write that sets `state: closed` also writes the outcome
(`merge commit:`, `no export needed` or `failed:`) when an earlier write missed it. When that write
fails, the record stays open.

**Removing this run's pieces.** Step 4, step 12, a resume and "A failed export" in
`EXPORT-RECOVERY.md` remove the export worktree and branch this way:

1. Leave the export worktree with `ExitWorktree` (`keep`) when the session is in it.
2. Remove only this run's pieces: those that a command of this run created, and, after a resume,
   those that point 3 of the resume (`EXPORT-RECOVERY.md`) found to be this run's. A piece that is
   not this run's is left as it is and reported. Skip a piece that is already gone. Below, a local
   piece is "left" only when it is there and is this run's.
3. Remove the worktree and the local branch in one Bash call, and in the same call remove
   `worktree: created` from the record, so that no summary falls between them and a stale
   record can never point at a worktree that another run made later at the same path. When no
   worktree of this run is left, leave out the first command. When no local branch of this run
   is left, also when the branch is there but failed the check of the resume, leave out the
   second. When neither is left, run only the record write:

   ```bash
   git -C "$MAIN" worktree remove --force "$WT_ROOT/export-<n>-history" && git -C "$MAIN" branch -D "export/<n>-history" && <remove worktree: created from the record>
   ```

   Step 4, a resume and "A failed export" in `EXPORT-RECOVERY.md` use `--force`: the files are all
   generated, so nothing is lost. Step 12 leaves out `--force`, as the "Cleanup" of
   `workflow-branch` does: after a merge the worktree is clean, and a worktree that is not clean is
   a piece left. (After a resume, the first case has removed the local pieces with `--force`
   already.) The PR and the remote branch are in "A failed export" in `EXPORT-RECOVERY.md`.
4. When a command fails (a removal, a PR comment or close, a remote delete), read the state
   again: a piece that is gone, or a PR that is `CLOSED`, counts as done. In "A failed
   export" in `EXPORT-RECOVERY.md` only, when this run's PR is now `MERGED`, stop the cleanup and go
   on as the first case of the resume says. Remove
   `worktree: created` only when neither a worktree nor a local branch of this run is left;
   when that is so and the line is still in the record, run the record write of point 3
   again. While the line is there, the local pieces do not count as done. A remote branch whose
   SHA, or an `OPEN` PR whose head, is no longer in `commits:` is not this run's any more:
   leave it and report it. Otherwise
   try once more.
   If it fails again, leave that piece, go on with the others, keep `state: open`, and report
   what is left.
5. An empty folder that the OS locks after `git worktree remove` counts as removed: report it as
   a leftover folder. But the fourth and fifth cases of the resume make the worktree again at
   that path. When an empty folder is still at `$WT_ROOT/export-<n>-history` after the removal
   and no worktree uses it (also one left by an earlier try), they stop the resume, keep
   `state: open`, and report the folder. A worktree or a folder with files that is not this
   run's is left to those cases.

**Steps.**

1. **Make the worktree.** If the file `$WT_ROOT/history-hold.md` exists, make no export: a
   secret that no pattern finds is still on GitHub ("Sensitive text" in `SENSITIVE-TEXT.md`), and
   each export would copy it. Report the hold, and leave the export for a run after the owner
   deleted the file. Otherwise run `git -C "$MAIN" fetch origin`. Then look at the remote first:
   when `git -C "$MAIN" ls-remote --heads origin "export/<n>-history"` prints a line, the
   branch belongs to another run. Create nothing, delete nothing, report it, and leave the
   export for the next run. When the fetch or `ls-remote` fails, create nothing, write no
   record, and report a failed export. Only when `ls-remote` ends with exit 0 and prints
   nothing, write the export record with
   `state: open` ("The export record"); if it cannot be written, create nothing and report a
   failed export. Read the full SHA of `origin/main` once, with
   `git -C "$MAIN" rev-parse origin/main`: a fetch in another checkout can move the ref, so the
   worktree and `base:` both use that SHA. Then make the worktree, and write `worktree: created`
   and `base:` in the same Bash call, so that no summary falls between them:

   ```bash
   git -C "$MAIN" worktree add --no-track -b "export/<n>-history" "$WT_ROOT/export-<n>-history" <base SHA> && <write worktree: created and base: <base SHA>>
   ```

   `git worktree add` fails when the folder or the local branch exists. Then they belong to
   another run too: create nothing, delete nothing, write
   `failed: the folder or the branch is another run's` and `state: closed`, report it, and
   leave the export for the next run. When only the write after it fails, the export failed:
   remove the worktree and the branch that the command just made ("Removing this run's
   pieces"), then write `failed:` and `state: closed` when no piece is left.
2. **Install and enter:** `npm ci --include=dev --prefix "<worktree path>"`, then enter the
   worktree ("Worktrees" in `REFERENCE.md`).
3. **Export:**

   ```bash
   npm run history -- export --finds "<scratchpad>/export-finds-<n>.json"
   ```

   Add `--terms "$WT_ROOT/history-terms.txt"` and
   `--acknowledged "$WT_ROOT/history-acknowledged.json"` for each of the two files that exists
   ("Sensitive text" in `SENSITIVE-TEXT.md`). Handle the exit code:
   - 0: go on. If it wrote the `--finds` file, see "Sensitive text" in `SENSITIVE-TEXT.md`.
   - 4: a secret is public on GitHub, and no history file was written. First make the copy and the entry
     in the hold file that "Sensitive text" in `SENSITIVE-TEXT.md` gives for exit 4, then write
     `failed: secret (exit 4)` in the record, and stop the export: see "Sensitive text" in
     `SENSITIVE-TEXT.md`.
   - any other code: the export failed ("A failed export" in `EXPORT-RECOVERY.md`).
4. **Look at the result.** When `git status --porcelain` is empty, write `no export needed` in the record, remove the worktree and the branch
   ("Removing this run's pieces"), and report "no export needed". When a path outside
   `docs/history/` and `docs/decisions/README.md` changed, the export failed.
5. **Test.** Write `testing: yes` in the record. Run the commands from "Commands" in `REFERENCE.md` in
   one `sonnet` subagent, and take the line out when its report passes. When one of these two writes
   fails, the export failed. A failure of a command is a failed export too; it is not fixed here. So is a
   report for which "Subagents" says stop and ask.
6. **Commit** with `workflow-commit`, the description `Export the history of #<n>` and the file
   list `docs/history` and `docs/decisions/README.md`. Write its SHA to `commits:` in the
   record before the push, as for each later commit of steps 10 and 11.
7. **Push.** First look for the hold file again ("The hold file" in `SENSITIVE-TEXT.md`): when it exists, the
   export failed. Push the first time with a command that creates the remote branch only when the remote
   has none, so that it can never overwrite a branch of another run:

   ```bash
   git push --force-with-lease=refs/heads/export/<n>-history: -u origin HEAD
   ```

   A rejected push is a failed export, and the remote branch is not this run's. When push protection
   refused it, here or in step 8 or 11, do what "Push protection" in `SENSITIVE-TEXT.md` says (it writes the hold
   file first), then write `failed: push protection` in the record. No later step pushes again.
8. **Open the PR** with `workflow-pr`. It writes the export PR body (below). Write its number
   to `pr:` in the record.
9. **Run the PR review loop** ("PR review loop" in `PR-REVIEW-LOOP.md`), with these changes:
   - A finding on copied text (a raw copy under `docs/history/github/`, the table in a release
     run entry) is rejected by rule, with the reason "the text is a copy of GitHub". One kind is never
     rejected this way: a finding that the copied text holds a secret or a private detail. Check it. When it is true, the export failed ("A failed export" in
     `EXPORT-RECOVERY.md`): nothing of it may merge. "Sensitive text" in `SENSITIVE-TEXT.md` wins
     over the failure rule for what is posted: the comment that closes the PR says only "The export
     is stopped. The owner is told why.", and no reply or comment names the find, its kind or its
     place. Do these points first, then write `failed:` in the record, and only then run "A failed
     export" in `EXPORT-RECOVERY.md`, so that a summary cannot lose them:
     - a private detail: tell the owner, and add the word to `$WT_ROOT/history-terms.txt`, so
       that the next export replaces it;
     - a secret (the patterns did not find it, or the export would have stopped): each later
       export would copy it again, with exit 0. So first add an entry to
       `$WT_ROOT/history-hold.md` ("The hold file" in `SENSITIVE-TEXT.md`); step 1 makes no export while that
       file exists. Then handle the
       secret as "On exit 4" in "Sensitive text" in `SENSITIVE-TEXT.md` says, with no copy and no second
       entry. The owner deletes the file when each entry is solved.
   - A finding on the command, or on a page or entry header that it builds, is checked as usual.
     When it is confirmed, the fix is a hand-written change. The export failed; create the ticket
     for the fix with `workflow-ticket`, and name it in the report.
   - Where the loop runs the commands, do step 5 above, so that the record has its `testing: yes`.
   - The commit that starts a missing CodeQL scan ("A missing CodeQL scan" in `REFERENCE.md`) is allowed, in step 11
     too, because it changes no file. Write its SHA to `commits:` before the push. When both empty commits of that
     section start no scan, the export failed.
   - Steps 5 and 6 of the loop (the local review rounds, `code-review`) do not run, because
     no file is changed by hand.
   - A reviewer that the loop marks not available with no timeout ("Wait and retry" in its file) is named
     in the PR body and does not fail the export. A poll that times out twice fails the export.
     It never starts the "Not done" steps of `workflow-auto` for the ticket, which is merged.
10. **Prove that the branch holds only generated changes,** just before the merge. First do the title check
    (below), because the export knows its own PR by its title and its base. Then run:

    ```bash
    npm run history -- export --finds "<scratchpad>/export-finds-<n>.json" --export-base origin/main
    ```

    with the same `--terms` and `--acknowledged` options as in step 3. It must end with exit 0,
    and `git status --porcelain` must then be empty. If GitHub changed in the meantime, the
    status is not empty: do steps 5 to 9 again for the new files. Exit 4 and the `--finds` file
    are handled as in step 3 (exit 4 writes the hold entry and then `failed: secret (exit 4)` first). Exit 5,
    or any other code, is a failed export.

    Only after exit 0 and an empty status, replace the `Not checked yet:` line of the PR body by
    "`npm run history -- export --export-base origin/main` ended with exit 0 and changed nothing."
    Before steps 5 to 9 run again, also after the merge of `main` in step 11, first put the
    `Not checked yet:` line back. For each of these edits, do both checks of `SENSITIVE-TEXT.md` on the
    body file, with `--merge-message` (the scan must end with exit 0), then run
    `gh pr edit <pr> --body-file "<file>"`. An edit that fails is tried once more. A check that does not pass, or a second failure, is a
    failed export: there is no merge.

    **The title check.** `gh pr view <pr> --json title,baseRefName` must give exactly the title of
    "Naming" in `REFERENCE.md`, `[#<n>] Export the history of #<n>`, and the base `main`. Set another
    title right with `gh pr edit <pr> --title`, and read both again. When they still differ, or when a
    read or an edit fails twice, the export failed: there is no merge.
11. **Merge** by the readiness checks and the merge points 1 to 3 of `workflow-manual` Step 9
    (`pr-and-merge.md`), with no question. A CI wait that runs out, a failed check of case 1 or 3 of "A failed check"
    there, or another base than `main` is a failed export. Just before the merge command, do the title check of step 10
    again. Look for the hold file too: when it exists, the export failed. A secret or a private detail that
    merge point 1 finds in the PR text is a failed export too: handle it as such a find of step 9, with the
    same `failed:` value and the same closing comment. When the branch is behind `main` or
    conflicts with it: run `git fetch origin` (the fetch of step 1 can be old by now), merge `origin/main`
    (`git merge --no-commit --no-ff origin/main`), take `main`'s side for each conflicted file
    (`git checkout --theirs -- <file>`; for a file that `main` deleted, `git rm -- <file>`), run the export again
    (step 3), and stage its result with `git add -- docs/history docs/decisions/README.md`, which also
    stages the files that the export deleted and marks each conflict as resolved. Then do step 5, commit
    with `git commit -F <file>` (the description `Merge origin/main`, as `workflow-commit` step 6 writes and
    checks it), look for the hold file once more (when it exists, the export failed), push, and do steps 9
    and 10 again on the new head.
12. **Clean up:** write `merge commit:` in the record if it is not there (the full SHA from
    `gh pr view <pr> --json mergeCommit --jq .mergeCommit.oid`; when it fails twice or prints
    nothing, go on, but keep `state: open` and report it), remove the export
    worktree and branch ("Removing this run's pieces"). Read the remote branch with
    `git -C "$MAIN" ls-remote origin "refs/heads/export/<n>-history"` (only the line whose
    second column is exactly that ref). When it is still there (a merge whose branch delete
    failed) and is this run's (its SHA is in `commits:`), delete it with
    `git push origin --delete "export/<n>-history"`, but only when no `OPEN` PR of this repo is
    left on it (read the PRs as point 1 of the resume does), as "A failed export" in
    `EXPORT-RECOVERY.md` says. A read or a delete that fails follows point 4 of "Removing this run's
    pieces": on a second failure, report that the remote branch could not be checked, and keep
    `state: open`. Run `git -C "$MAIN" fetch --prune` and
    `git -C "$MAIN" pull --ff-only origin main`. Do the pull and the next check also when a piece is
    left. Check that the CI run on `main` for the export's merge commit ended with `success`, as
    step 4 of the release run does ("Step 4, the CI run" in `RELEASE-RECORD.md`), with its one
    rerun. Then write `state: closed` when no piece is left and the record has `merge commit:`.

From the merge on, the export PR is a merged change like any other. A failed pull or a red CI
run on `main` follows the after-merge rules of `workflow-manual` and `workflow-auto`, not "A failed
export" in `EXPORT-RECOVERY.md`.

**The export PR body.** `workflow-pr` writes it in this shape, with no other section. It has `Refs #<n>`,
not `Closes`: the issue is closed already.

```markdown
## Problem
The history of #<n> and of each item that changed since the last export is only on GitHub.

## Change
The files that `npm run history -- export` wrote: <counts: raw copies, entries, release run
entries>, and the pages it builds. No file was changed by hand.

## Testing
The commands that ran with their results. Sensitive text: <count of new finds by kind, "reported to
the owner">, or "no new finds".

Not checked yet: `npm run history -- export --export-base origin/main` runs just before the merge.

## Review rounds
This is an export PR. It holds only files that a command wrote, so it has no plan, no blind
plan and no local review rounds (constitution, "Development workflow").
PR review: <n> rounds, <state> (per reviewer). Rejected findings: <reviewer: finding: reason>.

Refs #<n>
```
