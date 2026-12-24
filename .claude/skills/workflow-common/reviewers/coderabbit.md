# reviewer: CodeRabbit

An online reviewer ("Reviewers" in `REFERENCE.md`). The shared rules are in `PR-REVIEW-LOOP.md`. Its
login is `coderabbitai`.

## Request

Pushes start it, until it pauses itself ("Reviews paused" in its summary comment). If it is paused, post
`@coderabbitai review` as a PR comment before the poll. That gives one review of the new commits. The
same comment triggers it again.

## Wait and retry

The shared poll (step 2 of the PR review loop) waits for it.

- **Rate limit:** a rate-limited CodeRabbit (status "Review rate limited") has not reviewed the head.
  Wait the time that its summary comment gives (a background `exec sleep`, as "Background calls" in
  `REVIEW-LOOP.md` says; a foreground one is blocked), then post `@coderabbitai review`.
- **A push while it works** cancels its review ("Pull request base or head changed").

Exit 1 with `coderabbit` pending is a timeout: the shared rule at the end of the PR review loop.

## Skip records

In the `PR review` line of **Review rounds** in the PR body: `CodeRabbit: not available (<reason>)`.

## Read its review

Its findings live in threads, in the "outside diff range" comments in the review body, and in its
summary comment.

## Nothing left

A clean review can be only a success status, or a successful `CodeRabbit` check run whose summary starts
"Result: Success - Review completed", with no review object. A status, or a run's title or summary, that
says "paused", "rate limit" or "limit reached" is not a review of the head.

## Outside this file

- `.claude/skills/workflow-common/poll-reviews.mjs`: its login, its done rule, and the words of a paused
  or limited review.
- `tests/poll-reviews.test.mjs`: the tests of these.
- `tests/reviewers.test.mjs`: the record names, and the words that the name search looks for.
- `tests/history.test.mjs`: its login in a sample comment. It stays when the reviewer is removed.
