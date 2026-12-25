# reviewer: CodeRabbit

An online reviewer ("Reviewers" in `REFERENCE.md`). The shared rules are in `PR-REVIEW-LOOP.md`. Its
login is `coderabbitai`.

## Request

First do "Before the request and the poll" in "Wait and retry", below. A CodeRabbit that is skipped for this
head gets no request.

Pushes start it, until it pauses itself ("Reviews paused" in its summary comment). If it is paused, post
`@coderabbitai review` as a PR comment before the poll. That gives one review of the new commits. The
same comment triggers it again.

## Wait and retry

The shared poll (step 2 of the PR review loop) waits for it, unless it is rate-limited.

- **Before the request and the poll:** once for each head, read its check run on it. GitHub gives only the
  newest run:

  ```bash
  gh api "repos/tmathura/claude-runway/commits/<head sha>/check-runs?check_name=CodeRabbit" --jq '.check_runs[] | select(.app.slug == "coderabbitai") | [.status, .completed_at, .output.title, (.output.summary // "" | split("\n")[0])] | @tsv'
  ```

  When it prints nothing, or a run that is not `completed`, wait 1 minute (a background `exec sleep 60`, as
  "Background calls" in `REVIEW-LOOP.md` says; a foreground one is blocked) and read it once more. A limit
  shows within half a minute of the push. When the command fails twice, go on as if it is not limited.
- **Limited** means that the title or the first line of the summary (the last two values) says "rate limit"
  or "limit reached", for example "Review rate limited". Such a CodeRabbit has not reviewed the head. A
  paused one is not limited.
- **Limited, and Copilot (GitHub) is not marked as not available for this head:** skip CodeRabbit for this
  head. Do not wait for it and do not ask it again. Write its skip record right away. Each poll for this head
  gets `--no-coderabbit`, also the one after a first exit 4. A new head starts with CodeRabbit again.
- **Copilot (GitHub) is marked as not available for this head:** no online reviewer has read the head, so a
  CodeRabbit that was skipped for a limit is skipped no more. Take its skip record out and read its check run
  again. When it is limited now, wait with a background `exec sleep` until the time that its summary comment
  gives (1 hour when it gives none) is over, counted from `completed_at` of that run. With no wait left, or
  when it is not limited, go on at once. Then always post `@coderabbitai review` and poll with
  `--no-copilot` alone. Do this wait once for each head. When that poll times out, it is a timeout, also when
  the check run is still limited.
  A CodeRabbit that the user marked unavailable stays so, and then no poll runs.
- **A limit that shows only later:** this holds for each poll from before the point above was done for this
  head. When such a poll times out with CodeRabbit pending, read the check run again before you do anything
  else. When it is limited now, it did not time out: do the point above that
  fits. If only CodeRabbit was pending and it is skipped, go on at step 3 of the loop. If Copilot was pending
  too, its timeout counts.
- **`--no-coderabbit`:** the poll waits for the other online reviewers only. It refuses `--no-copilot`
  next to it, because it would then wait for nobody.
- **A push while it works** cancels its review ("Pull request base or head changed").

## Skip records

In the `PR review` line of **Review rounds** in the PR body: `CodeRabbit: not available (<reason>)`, with
the reason `rate limited` for a limit.

## Read its review

Its findings live in threads, in the "outside diff range" comments in the review body, and in its
summary comment.

## Nothing left

A clean review can be only a success status, or a successful `CodeRabbit` check run whose summary starts
"Result: Success - Review completed", with no review object. After a push that changes no file, the summary
starts "Result: Success - Prior review carried forward". That counts as a review of the head too, and an open
finding of the earlier review stays open. A status, or a run's title or summary, that says "paused",
"rate limit" or "limit reached" is not a review of the head.

## Outside this file

- `.claude/skills/workflow-common/poll-reviews.mjs`: its login, its done rule, the words of a paused
  or limited review, and `--no-coderabbit`.
- `tests/poll-reviews.test.mjs`: the tests of these.
- `tests/reviewers.test.mjs`: the record names, and the words that the name search looks for.
- `tests/history.test.mjs`: its login in a sample comment. It stays when the reviewer is removed.
