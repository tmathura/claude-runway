# workflow: PR review loop

## PR review loop

The online reviewers review a PR that is not a draft. They are in the second table of "Reviewers" in
`REFERENCE.md`. Treat every reviewer's findings the same way.

Each round:

1. **Request.** Get the head SHA (`git rev-parse HEAD`) and the PR number. For each online reviewer, read
   its file, and do what "Request" there says for this head.
2. **Wait for every online reviewer on the current head.** One poll waits for all of them, in the
   background (`run_in_background: true`). You are called again when it ends:

   ```bash
   node .claude/skills/workflow-common/poll-reviews.mjs <head sha> <pr number> [<a flag from a reviewer's file>]   # 60 tries, 30 s apart
   ```

   Exit 0: every reviewer is done. Exit 1: timed out; it prints which reviewer is still pending ("If
   the poll times out", below). Exit 2: bad arguments (it prints the usage line; the SHA must be the full
   40 characters) or `gh` failed (it prints "gh failed"). Any other exit code belongs to one reviewer:
   "Wait and retry" in its file says what to do. The poll is a Node script because the worktree guard
   blocks shell loops that call `gh`.

   Never push while a reviewer is still working, also between a poll that ended early and the next one:
   a push can cancel its review. Make fixes locally and push after the poll ends.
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
   "<file>"`) that says what happened to it.

4. **Check the findings** ("Checking review findings" in `REFERENCE.md`). Fix the confirmed ones, code
   in an `opus` subagent and text by hand ("Subagents" in `REFERENCE.md`, also for the fixes of steps 5
   and 6). Run the commands from "Commands" in `REFERENCE.md` in one `sonnet` subagent, here and in steps 5
   and 6. If nothing was changed (every finding was rejected, or there were none) and the PR body has no `not applied:` or `head moved:` line,
   skip steps 5 to 7: reply and resolve (step 8), update the PR body with
   `gh pr edit <n> --body-file "<file>"` (nothing to push; the body keeps every rejected finding and
   is checked for sensitive text first, as "PR body" in `REFERENCE.md` says), and check the loop's
   end rule below.
5. **Run local review rounds on the fixes** ("Local review loop" in `REVIEW-LOOP.md`): each ready local
   reviewer, with the working-tree call of its file and the findings as the focus. When
   `git status --porcelain` is empty, use the branch call. Check their findings too. If you fix any of
   them, run the commands from "Commands" in `REFERENCE.md` again. Go on until one of the end conditions
   of that loop holds.
6. **Review the diff:** Read "Code review round" in `REVIEW-LOOP.md` before this step. `code-review`
   on the working diff, with the list of rejected findings ("Code review round" in
   `REVIEW-LOOP.md`), then the docs check of `workflow-manual` Step 7. Both skip the spec review
   page ("The spec review page is not reviewed" in `REVIEW-LOOP.md`). Check the findings, fix the
   confirmed ones, run the commands from "Commands" in `REFERENCE.md` again, and repeat until no
   confirmed finding is left. Then **commit** with `workflow-commit` and the description
   `Address PR review round <k>` (`<k>` is the round of this loop). The body lists each finding and
   what happened to it. With no change to commit, pass `--allow-empty`, so that the record is kept.
7. **Push and rewrite the PR body.** Do the page step ("Spec review page" in "Checking review
   findings" in `REFERENCE.md`), then invoke `workflow-pr`.
8. **Reply to every thread and resolve it.** Say what was done, or why the finding was rejected. Write
   the reply to a file and pass it with `-F body=@<file>`, because backticks in a quoted string run as
   commands:

   ```bash
   gh api -X POST repos/tmathura/claude-runway/pulls/<pr>/comments/<comment databaseId>/replies -F body=@"<file>"
   gh api graphql -f query='mutation($id:ID!){ resolveReviewThread(input:{threadId:$id}){ thread{ isResolved } } }' -F id=<thread id>
   ```

9. If you pushed, the push starts new reviews: go back to step 1.

If the poll times out (exit 1), trigger each pending reviewer again once ("Request" in its file) and
poll again. If it still times out, ask: **Wait longer (Recommended)** / **Treat <reviewer> as
unavailable** / **Stop**. An unavailable reviewer counts as done for this head. Name it, as not
available, in the PR body's **Review rounds** right away (`workflow-pr`); the constitution
allows the merge only when the PR says so.

The loop ends only when every reviewer is done with the current head (the poll exits 0, or the reviewer
was marked not available for that head, by the user or by "Wait and retry" in its file), all its reviews
have been read, and one of these is true:

- No reviewer reported a new finding for that head, and no thread is open. "Nothing left" in each
  reviewer's file says what its clean review looks like.
- Every finding left for that head was rejected with its reason, in this round or an earlier one,
  each thread got a reply and is resolved, and nothing was pushed after that head.

Keep going without asking while every finding is confirmed and fixed, including rounds started by a
push the user asked for. Ask only for an unclear finding, for a question of the local review
loop in step 5, or when 20 rounds have run: **One more round (Recommended)** / **Reject the open
findings, each with its reason** / **Stop**. A finding is never left open ("Local review loop" in
`REVIEW-LOOP.md`).
