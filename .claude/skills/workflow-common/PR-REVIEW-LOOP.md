# workflow: PR review loop

## PR review loop

The online reviewers review a PR that is not a draft. They are in the second table of "Reviewers" in
`REFERENCE.md`.

Each round:

1. **Request.** Get the head SHA (`git rev-parse HEAD`) and the PR number. When the head is an empty commit that
   counts as reviewed ("A missing CodeQL scan" in `REFERENCE.md`), go on at step 3 with what is there. For
   each online reviewer, read its file, and do what "Request" there says for this head.
2. **Wait for every online reviewer on the current head.** Read "Wait and retry" in the file of each one
   first: it can skip that reviewer for this head and give flags for the poll. One poll waits for all the
   others, in the background (`run_in_background: true`). You are called again when it ends:

   ```bash
   node .claude/skills/workflow-common/poll-reviews.mjs <head sha> <pr number> [<flags>]   # 60 tries, 30 s apart
   ```

   Exit 0: every reviewer that it waited for is done. Exit 1: timed out; it prints which reviewer is still pending ("If
   the poll times out", below). Exit 2: bad arguments (the SHA must be the full 40 characters), or `gh`
   failed for 10 minutes or until the last try; it prints the last error. That is no timeout of a reviewer.
   After a `gh` failure, run the same poll once more. When it ends with exit 2 again, stop and report. Any
   other exit code belongs to one reviewer: "Wait and retry" in its file says what to do.

   While the poll runs, look for the CodeQL scan of the head ("A missing CodeQL scan" in `REFERENCE.md`).

   Never push while a reviewer is still working, also between a poll that ended early and the next one:
   a push can cancel its review.
3. **Read everything.** For each online reviewer, "Read its review" in its file says where its findings
   live. Read the whole body of every online review since the last round, on any commit, not only the
   head SHA, because a body can hold findings with no thread. Read each reviewer's summary comment too.
   Then read every thread, resolved or not:

   ```bash
   gh api graphql -F owner=tmathura -F repo=claude-runway -F n=<pr> -f query='
     query($owner:String!,$repo:String!,$n:Int!){ repository(owner:$owner,name:$repo){ pullRequest(number:$n){
       reviews(last:100){ nodes{ author{login} commit{oid} state body } }
       reviewThreads(last:100){ nodes{ id isResolved isOutdated path line
         comments(first:100){ nodes{ databaseId author{login} body } } } } } } }'
   gh api --paginate repos/tmathura/claude-runway/issues/<pr>/comments --jq '.[] | select(.user.type == "Bot")'
   ```

   The query reads the last 100 reviews, the last 100 threads and the first 100 comments of each
   thread. When a list comes back with 100 entries, read the earlier ones too (`before:` with
   `pageInfo { startCursor }`, or `after:` for comments) before the end check.

   A finding that lives only in a review body gets one PR comment (`gh pr comment <pr> --body-file
   "<file>"`) that says what happened to it. Check its text first ("Each outgoing text" in `SENSITIVE-TEXT.md`).

4. **Check the findings** ("Checking review findings" in `REFERENCE.md`). Fix the confirmed ones, code in an `opus`
   subagent and text by hand. With bug triage, follow "A later fix" in `BUG-TRIAGE.md`, with its new run of the bug
   test. Run the commands from "Commands" in `REFERENCE.md` in one `sonnet` subagent. When the
   fixes changed the spec folder, do "The analyze passes" (`REFERENCE.md`) before these commands. All of this holds in
   steps 5 and 6 too. If nothing was changed (every finding was rejected, or there were none) and the PR body has no
   `not applied:` or `head moved:` line, skip steps 5 to 7: reply and resolve (step 8), update the PR body with
   `gh pr edit <n> --body-file "<file>"` (nothing to push and no commit, because a push starts every review again; the
   body keeps the record of this round with every rejected finding, and is checked for sensitive text first, as "PR
   body" in `REFERENCE.md` says), start a missing CodeQL scan (step 9), and check the loop's end rule below. A stop in
   the middle of a round first writes the record of that round in the PR body.
5. **Run local review rounds on the fixes** ("Local review loop" in `REVIEW-LOOP.md`): each ready local
   reviewer, with the working-tree call of its file and the findings as the focus. When
   `git status --porcelain` is empty, use the branch call. Check their findings too. If you fix any of
   them, run the commands again. Go on until one of the end conditions of that loop holds.
6. **Review the diff:** Read "Code review round" in `REVIEW-LOOP.md` before this step. `code-review` on the working
   diff, with its list of rejected findings, then the docs check of `workflow-manual` Step 7. Both skip the spec
   review page ("The spec review page is not reviewed" in `REVIEW-LOOP.md`). When the round changed the spec folder,
   also do the passes of "The analyze passes" (`REFERENCE.md`). Check the findings, fix the confirmed ones, run the
   commands again, and repeat until no confirmed finding is left. Then **commit** with `workflow-commit` and the
   description `Address PR review round <k>` (`<k>` is the round of this loop), and the list of the files that the
   round changed, new ones too. The body has the form of "The record" in `REVIEW-LOOP.md`, and starts with
   `PR review round <k> (...)`. With no change to commit, make no commit. First look for a change of this ticket that
   is not committed, as step 7 says. Then put the record in the PR body as step 4 says, take out each `head moved:`
   and `not applied:` line that this round settled, and do step 7 only when a commit of the branch is not pushed yet.
7. **Push and rewrite the PR body.** Not on an export branch: first look for a change of this ticket that is
   not committed, as `workflow-manual` Step 8 does, with its stop for an unclear file. When there is one, go
   back to step 4 with it. It counts as a change there, so steps 5 to 7 run. Then do the page step ("Spec review page" in "Checking review
   findings" in `REFERENCE.md`), and invoke `workflow-pr`.
8. **Reply to every thread and resolve it.** Say what was done, or why the finding was rejected. Write
   the reply to a file, check it ("Each outgoing text" in `SENSITIVE-TEXT.md`), and pass it with
   `-F body=@<file>`:

   ```bash
   gh api -X POST repos/tmathura/claude-runway/pulls/<pr>/comments/<comment databaseId>/replies -F body=@"<file>"
   gh api graphql -f query='mutation($id:ID!){ resolveReviewThread(input:{threadId:$id}){ thread{ isResolved } } }' -F id=<thread id>
   ```

9. If you pushed, the push starts new reviews: go back to step 1. When nothing was pushed and the CodeQL scan is
   missing, start it now ("A missing CodeQL scan" in `REFERENCE.md`). That push alone starts no new round.

If the poll times out (exit 1), first read "Wait and retry" in the file of each pending reviewer. Then
trigger each one that is still pending again once ("Request" in its file, which can give a flag for the poll)
and poll again. If it still times out, ask: **Wait longer (Recommended)** / **Treat <reviewer> as
unavailable** / **Stop**. An unavailable reviewer counts as done for this head. Name it, as not
available, in the PR body's **Review rounds** right away (`workflow-pr`); the constitution
allows the merge only when the PR says so. Each time a reviewer becomes not available, read "Wait and retry"
of each reviewer that was skipped for this head again, because the skip can depend on the other one.
A reviewer that the user marked unavailable stays so.

The loop ends only when each reviewer is done with the current head, or with the head before an empty commit
that only started the CodeQL scan ("A missing CodeQL scan" in `REFERENCE.md`) (a poll that waited for it exits 0, or
exits 1 and does not name it as pending) or is marked not available for that head (by the user or by "Wait
and retry" in its file), all its reviews have been read, and one of these is true:

- No reviewer reported a new finding for that head, and no thread is open. "Nothing left" in each
  reviewer's file says what its clean review looks like.
- Every finding left for that head was rejected with its reason, in this round or an earlier one,
  each thread got a reply and is resolved, and nothing was pushed after that head, except an empty commit that
  only started the CodeQL scan.

Keep going without asking while every finding is confirmed and fixed. Ask only for an unclear finding, for a finding
that changes the scope, for a question of the local review loop in step 5, or when 20 rounds have run: **One more
round (Recommended)** / **Reject the open findings, each with its reason** / **Stop**. A finding is never left open
("Local review loop" in `REVIEW-LOOP.md`).
