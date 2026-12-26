# reviewer: Copilot (GitHub)

An online reviewer ("Reviewers" in `REFERENCE.md`). The shared rules are in `PR-REVIEW-LOOP.md`. Its
login is `copilot-pull-request-reviewer`.

## Request

Every push starts it, so a new head needs no command. It drops a request that arrives while it still
reviews an earlier push. The poll reports that as exit 4.

To trigger it again, read the time first, then send the request:

```bash
date -u +%Y-%m-%dT%H:%M:%SZ
gh pr edit <n> --add-reviewer "@copilot"
```

Give that time to each later poll for this head, as `--requested-at <time>`. A dropped request leaves no
event on GitHub, so without the time the poll takes the earlier request for this one.

## Wait and retry

The shared poll (step 2 of the PR review loop) waits for it. One exit code and two flags are its own:

- **Exit 4:** Copilot dropped its request: 2 minutes after the poll started, the PR timeline has no
  `copilot_work_started` event since the request (the poll prints the request time). With `--requested-at`,
  the 2 minutes start at that time. Trigger it again and poll again. A second exit 4 for the same head:
  Copilot is not available for this head. Write its skip record right away (`workflow-pr`), then poll again
  with `--no-copilot` until the other online reviewers are done. For a CodeRabbit that is rate-limited, first
  do "Wait and retry" in `reviewers/coderabbit.md`. A new head starts with Copilot again. Exit 4 is not a
  timeout, and never asks.
- **`--requested-at <time>`:** the time of the newest request that you sent for this head ("Request", above).
- **`--no-copilot`:** the poll waits for the other online reviewers only. It refuses `--requested-at` next to
  it.

## Skip records

In the `PR review` line of **Review rounds** in the PR body:

- `Copilot (GitHub): not available (request dropped twice)`;
- `Copilot (GitHub): not available (timed out)`, when the owner chose that after the timeouts.

## Read its review

Its findings live in threads and in the review body. In a body, these are findings:

- an item in a "Previously missed" list;
- a sentence under "Needs a closer look" that names a defect;
- an item in an "open issues" list.

A file that is named only in the summary table or under "Files not reviewed" is no finding.

## Nothing left

It has a review on the head SHA, that review has no new finding in its threads or its body, and none
of its threads is open.

## Outside this file

- `.claude/skills/workflow-common/poll-reviews.mjs`: its login, its done rule, the dropped request
  (exit 4), `--requested-at` and `--no-copilot`.
- `tests/poll-reviews.test.mjs`: the tests of these.
- `tests/reviewers.test.mjs`: the record names, and the words that the name search looks for.
- `tests/history.test.mjs`: a sample review. It stays when the reviewer is removed.
- The ruleset on `main`, "Protect main + Copilot review", is on GitHub. `docs/development.md` (step 10
  of the ticket workflow) and "Branch rules" in "Repo" in `REFERENCE.md` give its name.
