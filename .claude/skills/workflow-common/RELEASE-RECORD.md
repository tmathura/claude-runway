# workflow: release run record

Steps 1 to 3 of the release run, and Setup steps 2 and 3, are in `RELEASE.md`. Read that file
to do or go on with a release run, or when a case below sends you there.

**Tag check.** Every check of where the tag `vX.Y.Z` points is this one check:

1. Run `git -C "$MAIN" ls-remote origin "refs/tags/vX.Y.Z" "refs/tags/vX.Y.Z^{}"`. If the command
   fails, the check fails. A failed check is never a pass and never "no tag": each place that does
   the check says what follows.
2. `ls-remote` also matches a name at a slash inside a longer one (`refs/tags/x/refs/tags/vX.Y.Z`),
   so use only the lines whose second column is exactly `refs/tags/vX.Y.Z` or
   `refs/tags/vX.Y.Z^{}`. With no such line, there is no tag.
3. The tag's commit is the SHA on the `refs/tags/vX.Y.Z^{}` line (an annotated tag; the
   `refs/tags/vX.Y.Z` line is the tag object). With no `^{}` line, it is the SHA on the
   `refs/tags/vX.Y.Z` line (a lightweight tag).
4. Compare that SHA with the full merge commit, in lower case. The tag is on the merge commit, or
   it is not (it points to another commit, or to an object that is not a commit).

**Record.** Keep a record in `$WT_ROOT/release-run-X.Y.Z.md`. The record and the path of the
release worktree are under `$WT_ROOT`, not in a session's scratchpad, so a new session can find
them. The record is the version's claim and its history, so it is never deleted. Each check
here and in `RELEASE.md` that compares two SHAs compares them in lower case. It holds:

- the PR and its ticket, the version and the merge commit;
- the path, marked `created` once this run made it, or `existed before` when Setup found it there;
- each step's result as it ends;
- for step 3, the line `Test session: asked for`, written just before the script that opens the
  test session runs;
- whether the table is posted;
- the cleanup state: `open`, `manual` or `closed`;
- the result, set by "Result" and "Publishing" in `RELEASE.md`, and "Before a run, read every
  record" (below): `failed`, `waits`, `ready` or `published`. `ready` means that the run allows
  publishing and the publish has not ended. A record with no path gets
  the result `waits` when it is written ("Where" in `RELEASE.md`, or the hold in Setup step 1);
- the line `publish answer: publish`, written when the owner answers **Publish** (or, in
  `workflow-auto` with `--ask-band` and no `--ask-merge`, when the run goes on to publish with no
  question), before "Publishing" in `RELEASE.md` starts;
- the fix ticket's number, for a `failed` result;
- the time of the last update.

A record is finished when it has no `hold:` line (the owner removes it), its cleanup state is
`closed`, its table is posted (a record with no path needs none), and one of these is true:

- its result is `published`;
- its result is `failed` and it names a fix ticket. When the failed version was itself a release
  fix (its ticket has a `Release fix:` line), it also needs the line `checked by owner`;
- it has the line `checked by owner`. The owner adds it when nothing more is to be done, for
  example for a version the owner decides not to publish;
- it has no path and the result `waits`, none of the cases above applies, and the run table on
  its PR is the proof that the run passed ("Table as proof" in Setup step 1). Such a record was
  made where no run happened: by "Where" in `RELEASE.md`, or as the hold that Setup step 1 writes.
  Use the PR and the merge commit that the record names; a record that does not name both is not
  finished. Check these facts directly, and do not run the "A release exists" case for it, because
  that case asks whether the record is finished:
  1. `gh pr view <pr> --json state,mergeCommit` shows `MERGED` and a merge commit that equals
     the one in the record. A short SHA in the record (7 or more hex characters) matches when
     the full SHA starts with it. Use the full
     SHA below.
  2. The command in "Before a run, read every record" (below) prints a `false` line (a published
     release, also next to a draft), and the tag check shows its tag on that merge commit. Do not use
     the output of a read that failed, also when it printed a `false` line: run it once more.
  3. The table is the proof, by the steps of "Table as proof".

  Check this each time you read the record, and leave the record as it is. A PR number that is
  not a pull request (`gh pr view` prints `Could not resolve to a PullRequest`), a PR that is not
  merged or that has another merge commit, a release that is not found, only drafts, no tag, a tag that
  is not on the merge commit, or a table that is no proof makes the record not finished: the owner
  fixes it as for any record that is not finished. A query to GitHub that fails twice for another
  reason (also the tag check) makes the record not finished for this read only. Report the query
  error as the cause, not as a task for the owner: the next read checks the record again.

The result `ready` alone does not make a record finished.

A record with no path (no run happened: "Where" in `RELEASE.md`, or a release found by Setup step 1)
has the cleanup state `closed` from the start and needs no table.

Claude never writes `checked by owner`, never sets a `manual` record to `closed`, and never sets
`published` on a record whose run it did not do: those are the owner's.

Before a run, read every record:

- This session's own record (after a summary, the summary or the `workflow-auto` report names the
  version) whose result is not set and whose cleanup state is not `manual`: wait until its
  background calls have ended, then go on with the run ("Release run" in `RELEASE.md`) from the
  record, without running Setup again.
- This session's own record whose result is `ready`, when it is not finished (the rules above
  come first: a record with `checked by owner` is finished, and nothing resumes it), has no
  `hold:` line and no `checked by owner`, its cleanup state is `closed` and its table is posted:
  the publish has not ended. Do not run Setup or the steps again. Read every release with this
  tag, drafts too (the tag endpoint does not show drafts, and `gh release view` can print
  "release not found" for a failed query):

  ```bash
  gh api --paginate repos/tmathura/claude-runway/releases --jq '.[] | select(.tag_name == "vX.Y.Z") | .draft'
  ```

  - The command worked and printed nothing (no release with this tag): go back to the workflow's
    publish step. With the line `publish answer: publish` in the record: "Publishing" in
    `RELEASE.md`, with no question. Without it, look for an answer of the owner that the record does
    not hold yet (the summary or the `workflow-auto` report keeps it). Use such an answer only when
    it names this version and its merge commit, so an answer for an earlier release is never
    taken. **Publish** writes `publish answer: publish` and goes on as above; **Not now** sets
    `waits`, and the workflow goes on with the history export. When no such answer is found, or the
    match is not clear, the question is still open: `workflow-manual`, and `workflow-auto` with
    `--ask-merge`, show the summary and the notes preview and ask **Publish** / **Not now** again;
    `workflow-auto` with `--ask-band` and no `--ask-merge` writes `publish answer: publish` and
    publishes with no question.
  - The command worked and printed one or more lines (GitHub can keep a draft next to a
    published release): when a line is `false` (not a draft), do "After publishing" in
    "Publishing" in `RELEASE.md` with that release, without a second read; its checks set
    `published` or `waits`. When all are drafts, set `waits`: the release waits for the owner.
  - The command fails (also after it printed some pages): try once more, and the second try
    decides by the two cases above. When it fails again, set `waits`, with the query error as the
    note: the release waits for the owner.

  After each of these, go on with the rest of the workflow (the history export, the report).
- Any record with a path (a run happened) whose table is not posted, whose PR is known, and whose
  run has ended (cleanup state `closed` or `manual`, or a last update more than 2 hours old): post
  its table as "Table" in `RELEASE.md` says, with unfinished steps as `unsure`. A run that may still
  be going posts its own.
- Any other record that is not finished, this session's own too: do not touch it otherwise. Report
  it to the owner (`workflow-auto`: "For you"; `workflow-manual`: the Step 9 report), and say
  whether its last update is less than 2 hours old: then it may be a live run in another session.
  `workflow-auto` stops before the queue. A record that is not finished only because a query to
  GitHub failed (the last case of the finished records) asks nothing of the owner: report the
  query error, and the next read checks it again. For any other, the owner first checks that the
  run is not live (its last update), then finishes it by hand: deletes only the path this run
  created (a path that was there before the run is resolved by hand, not deleted), posts the
  table, creates the fix ticket or publishes, and updates the record.

**Setup step 1.**

1. Read every release with this tag, drafts too, by the command in "Before a run, read every
   record" (above). `gh release view` shows only one of them. No line means no release, one or more
   lines mean that a release exists, and a `false` line means that one is published, also next to a
   draft:
   - The read fails, also after it printed some lines: do not use its output, and run it once more. If
     it fails again, stop and report the version to the owner (`workflow-auto`: "For you", and it stops
     the run early). A query error is no fault in the release, so write no record and no `hold:`
     line: the next run asks again.
   - A release exists: there is nothing to run when a line is `false`, the tag check shows its tag
     on the merge commit, and one of these is true:
     - the record for vX.Y.Z is finished by one of the first three cases in "Record", with the
       result `published` or the line `checked by owner`. A finished `failed` record without
       `checked by owner` does not count: a failed version gets no release. (The last case in
       "Record" is not asked here: this case checks the table itself, once.)
     - the run table on the PR is the proof ("Table as proof", below).

     A query to GitHub in this case (a `gh` call, or the tag check) that fails: run it once
     more. If it fails again, stop and report it, as for the read above: write no record
     and no `hold:` line. In every other case, the release waits for the owner.
   - No release exists: claim the version by creating the record, in a way that fails when it
     exists: `mkdir -p "$WT_ROOT"`, then `(set -o noclobber; : > "$WT_ROOT/release-run-X.Y.Z.md")`.
     Only one run can claim a version. If the create fails, touch no path and no record, and
     report it to the owner: the version was claimed before (its record says how that run ended),
     or the file could not be made. The release run ends there, with no "Result" in `RELEASE.md`
     (`workflow-auto`: "For you", and it stops the run early).

   When a release exists and waits for the owner, report it, and keep the hold for later runs.
   The release run ends here, with no "Result" in `RELEASE.md`. This step makes no query of its own:
   it uses what this Setup found.
   - no record: create one with the `noclobber` command above. It names the PR and the merge
     commit (the full SHA), and has the result `waits` and no path;
   - a record with no path, the result `waits` and no `hold:` line, that none of the first three
     cases in "Record" makes finished: when it names this PR and this merge commit (the same
     test as the last case in "Record", so a short SHA counts), only report it, whatever made the
     release wait, so a later fix still clears it. In every other case (it names another PR or
     merge commit, or does not name both), append the line `hold: <what is wrong>` to it, so that
     a version set twice keeps its hold. The owner who fixes such a record removes that line too;
   - any other finished record: append the line `hold: <what is wrong>` to it;
   - any other record that is not finished: it already blocks later runs, so only report it.

   The owner clears the hold by completing the record by hand until it is finished, for example
   with `checked by owner`. The last case in "Record" also makes a record with no path finished
   with no change by the owner, once the table on its PR is the proof.

   **Table as proof.** The record is not in git, so a checkout that did not do the run has no
   record of it. The run table on the merged PR is then the proof that the run passed. This
   applies only where no run happened in this checkout: it has no record for vX.Y.Z, or one with
   no path, the result `waits` and no `hold:` line, that names this PR and this merge commit (the
   same test as the last case in "Record"). A record of a run that happened here keeps its
   meaning.

   1. Find the comment with "The comment query" (below). The owner's login there is the repo owner,
      `gh repo view --json owner --jq .owner.login`. If there are several, use the newest (the last
      id). No such comment is no proof.
   2. Read its body with `gh api repos/tmathura/claude-runway/issues/comments/<id> --jq .body`.
      Its whole first line, without a `\r` at its end, must still be `Release run vX.Y.Z`, because
      the comment can be edited between the two calls.
   3. The body has exactly one line that starts with `Merge commit: `. Read it without a `\r` at
      its end. The SHA is the first word after `Merge commit: `: it has 7 or more hex
      characters, and the full merge commit starts with it (compare in lower case). No such
      line, more than one, or another SHA is no proof: a run on another commit does not count,
      even when the mod files are the same.
   4. The table is the proof when it has one row for each of the 4 steps of the release run (1 to
      4), and the result of each row is `pass`. A row counts by its result, not by its note. A
      `fail` or `unsure` row, a missing step, or a table that cannot be read is no proof.

   No proof: the release waits for the owner. A query that fails follows the rule above: once
   more, then stop and report it, with no record and no `hold:` line. That stop is for Setup;
   when "Record" makes this check for a record that it reads, a query that fails twice has the
   result that "Record" gives.

   When the table is the proof, there is nothing to run: the release run ends here, with no "Result"
   in `RELEASE.md` and no question to publish. Write no record, change no record, and add no `hold:`
   line.

**The comment query.** To find the run table on a PR, look for a comment by the owner's login
that starts with the line
`Release run vX.Y.Z`, in all pages:
`gh api --paginate repos/tmathura/claude-runway/issues/<pr>/comments --jq '.[] | select(.user.login == "<owner login>" and ((.body | split("\n")[0] | rtrimstr("\r")) == "Release run vX.Y.Z")) | .id'`
(the whole first line must match, so `v1.2.3` does not find `v1.2.30`)
(the `id` is the number the edit needs). If there are several, use the newest (the last id).

**Step 4, the CI run.**

| Step | Pass when |
| --- | --- |
| 4 The CI run on the merge commit ("CI" in "Repo" in `REFERENCE.md`) | Find the push run: `gh run list --workflow pull-request-ci.yml --branch main --event push --commit <merge commit> --json databaseId,status,conclusion,url` (the full 40-character SHA). If none is listed yet, wait with a background `exec sleep 30` (`run_in_background`) and look again, up to 20 times. Wait for the run with a background `exec gh run watch <run id> --exit-status`, with a background `exec sleep 1800` timer that is stopped when the watch ends. A watch that still runs when its timer ends is stopped (`TaskStop`). Then read `gh run view <run id> --json status,conclusion`, because the exit code does not say why the watch ended. `success`: pass. Any other conclusion: note the `attempt` from `gh run view <run id> --json attempt`, rerun it once with `gh run rerun <run id> --failed`, wait until `attempt` is higher (as for a missing run), then watch and read it again. After the rerun, `success` is pass and `failure` is `fail` (a red CI run). Anything else (no run, a run that did not finish, another conclusion, a `gh` error) is `unsure`. The note gives the run link |
