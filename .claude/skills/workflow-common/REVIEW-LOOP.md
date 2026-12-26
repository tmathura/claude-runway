# workflow: review loop

## Local review loop

The local reviewers are in the first table of "Reviewers" in `REFERENCE.md`. Do the readiness check in the
file of each one once per run. A reviewer that is not installed or not ready is left out, and the user is
told the fix that its file gives.

- Each round, run each ready local reviewer at the same time: foreground Bash calls in one message, each
  with the longest Bash timeout (600000 ms). Give each one the same scope and focus text. (The code
  review round runs them in the background, below.) A call that reaches that limit is recovered ("Wait and
  recover", below); the review is not started again. The rules of "Background calls" (below) for a call
  that failed or was stopped hold for these calls too.
- If only some of them are ready, run the loop with those. If none is, skip the loop.
- **Calls.** `<script>` is the script in the reviewer's file, as a literal path, because the worktree guard
  refuses `node "$VAR"` in a ticket worktree. Start a foreground call with `exec` too, because it can become
  a background call.

  | Review | Call |
  | --- | --- |
  | Blind plan, a plan-mode plan, a bug triage plan | `node "<script>" task --prompt-file "<the prompt file>"` |
  | Uncommitted work, Spec Kit plans (the working-tree call) | `node "<script>" adversarial-review --wait --scope working-tree '<focus text>'` |
  | Committed code (the branch call) | `node "<script>" adversarial-review --wait --scope branch --base origin/main '<focus text>'` |

  `task` without `--write` is read-only, and it starts a fresh thread, so it cannot see this session.
- Branch scope reads commits only. Commit first. Run `git fetch origin main` once at the start of each round that
  reads `origin/main`, before any review of the round starts, also when only `code-review` and the docs check run,
  so that the base is not old. When it fails twice, stop and report.
- Write a plan-mode plan, or a bug triage plan, and the request into the prompt file.
- The review of a Spec Kit spec or of an assessment has its own text ("The text of a spec or assessment review",
  below). Each other focus text names the agreed plan. It asks to check that the work does what the plan says and
  nothing more, and to look for failure paths that have no test.
- It also says to skip the spec review page ("The spec review page is not reviewed", below).
- Each round: run the reviewers, then check the findings of all of them ("Checking review findings"
  in `REFERENCE.md`). Tag each finding with the record name of its reviewer. When more than one finds the
  same thing, check it once.

The loop ends when one of these is true. Test them in this order:

1. The round has findings, and every one of them was rejected in an earlier round and is rejected
   again in this one.
2. Every reviewer that ran says `approve` in each of its calls, and no finding is confirmed or unclear.
3. No confirmed finding of the round changes a requirement or a contract ("No requirement or
   contract change", below). In `workflow-manual`, the owner must also choose to end the loop.

No loop ends after a round with a `verdict unknown` ("The record", below). No loop ends while a finding with a
`not applied:` line ("Checking review findings" in `REFERENCE.md`) is still open, also when no reviewer named it again
or no reviewer is ready any more.

Until then, keep going without asking. Ask only the questions of "No requirement or contract change" (below), the
question for an unclear finding or for one that changes the scope ("Checking review findings" in `REFERENCE.md`), or,
when 10 rounds have run: **One more round (Recommended)** / **Reject the open findings, each with its reason** /
**Stop**. No finding is open at the merge: the constitution allows a merge only when each one is fixed or rejected
with a reason.

### The text of a spec or assessment review

Copy the text word for word, with the path of the planning folder for `<folder>`. Name each Markdown file that the
folder and its subfolders have now, but not the review page `<folder>/review.md`. The spec text is the focus text of
the working-tree call. The assessment text goes in the prompt file, above `assessment.md` and the issue text (the task
description, when there is no issue yet).

**Spec text:**

```text
Review the spec in <folder>. Read these files directly, by their path: <folder>/spec.md, <folder>/plan.md,
<folder>/tasks.md, <each other Markdown file of the folder>. The review context can leave out a file that is not
committed. Look for: a requirement with no task, or a task with no requirement; files that contradict each other;
an acceptance criterion that no test can prove; a contract change that the spec does not name (a setting or an
option, the state types in plugins/runway/types/index.d.ts, a file format, or what the band shows); scope that is
accepted only because the code works that way today. Report only defects that matter in practice.
```

**Assessment text:**

```text
Review the bug assessment in <folder>. Read <folder>/assessment.md and each code file that it names directly, by
their path. Do not change any file. Check that: the cause is shown in the code; the fix is the smallest one that
removes the cause; the named tests would fail before the fix; the listed files are the ones that must change; the
Constitution Check is honest. Report only defects that matter in practice. End with a line Verdict: approve or
Verdict: needs-attention.
```

### The record of a plan review round

Each round of a plan review is one comment on the issue, so that another session can go on with it. Post it after the
findings of the round are checked and the plan is changed.

- **Form:** that of "The record" in "Code review round", with `Plan review round <k> (<date>): ...` as its first line
  and no `reviewed head:` line. It never starts with `decision:`.
- **Before each post:** check the text ("Each outgoing text" in `SENSITIVE-TEXT.md`). Then read the comments
  (`gh api --paginate`), also before a second try, and post only when this round has no comment yet.
- **A post that fails twice:** keep its text, and post it before the next one. The `Plan review:` line is added only
  when every round has its comment. When one still cannot be posted then, stop and report.
- **Before the issue exists,** keep each text, and leave the `Plan review:` line out of the draft. As soon as the
  issue exists, also when `workflow-ticket` stopped after it made the issue, post them all, one comment for each
  round. Then add the line.
- **A ticket that is planned again:** post the comment `Plan review: planned again`. Only the rounds after the newest
  one count, and the next round is round 1.
- **Resume:** a comment counts only when its author is the owner of the repo
  (`gh repo view --json owner --jq .owner.login`). A read that fails twice does not mean that there are none: stop and
  report. Then:
  - When the newest round has a `loop ended:` line, the review has ended: add the missing `Plan review:` line, and run
    no new round.
  - Otherwise the next round is the highest `<k>` plus one. Before it, put the `fixed:` lines of all rounds into a
    plan that was written again. A `not applied:` line of the newest round is still open.
- **Rejected findings:** from round 2 on, the `rejected:` lines of all rounds go to each reviewer, with the text of
  "Rejected findings reach `code-review`": in the prompt file, or for a spec at the end of the focus text, one short
  line for each, with each `'` written as `'\''`.

### The spec review page is not reviewed

`<page>` below is the path of `<folder>/review.md` from the repo root, where `<folder>` is the ticket's
planning folder. When the folder has or had a page on this branch, and `spec-review-page` built every
version of it, these all get the text below: each focus text and each prompt file of a review,
`code-review` and the docs check, in every round, also in the PR review loop.

`Skip <page>. It is generated from the other files in its folder. Do not read it and report no
finding on it, also when the review context shows it.`

The skill built every version when both commands print nothing and no error (the exit code says nothing here).
They list each version without the skill's marker, in the commits of the branch and its base, and in the
working tree:

```bash
git grep -L -e '^<!-- spec-review-page: generated by' $(git rev-list origin/main..HEAD) $(git merge-base origin/main HEAD) -- ':(top)<page>'
git grep -L --untracked --no-exclude-standard -e '^<!-- spec-review-page: generated by' -- ':(top)<page>'
```

When a version is listed, the page is reviewed like any other file. The online reviewers and the
sensitive-text check always read the page.

### No requirement or contract change

End condition 3 covers the plan review, the code review round, and the local review rounds inside
the PR review loop (step 5 in `PR-REVIEW-LOOP.md`). It does not cover the online reviewers.

Test it after the fixes and the checks of the round, and before its record. "A requirement or a
contract" in "Checking review findings" in `REFERENCE.md` says which findings count. It does not
hold when:

- a finding is unclear;
- a reviewer that was ready when the round started (in a code review round also `code-review` with
  the docs check) gave no report to a call of the round, also after a retry;
- the round leaves a `not applied:` line.

When it holds, `workflow-manual` asks: **End the loop here (Recommended)** / **Run one more
round**. `workflow-auto` ends the loop, and lists the findings of the round under "To verify".

**A test that is on `main`.** In the reviews that end condition 3 covers, a fix that changes such a
test is not applied without a question, unless the issue names that test as changed on purpose.
`workflow-manual` asks first, and `workflow-auto` uses its row "A test would need changing". When
the owner says no, the finding is rejected with the owner's reason, or it gets a `not applied:`
line.

**The head check.** In the code review round and in step 5 of the PR review loop, note
`git rev-parse HEAD` before the reviewers start. That is the reviewed head. To test end condition 3, read
`HEAD` again just before the record, also after an answer of the owner:

- `git diff --quiet <noted head> HEAD` succeeds: the content is the same. The head that you read last is now
  the reviewed head.
- It ends with exit 1: the head moved, and end condition 3 does not hold. Write
  `head moved: the next round reviews the whole branch` in the record, and run that round. In the
  code review round, that is the branch call as always, and `code-review` gets the whole branch. In
  step 5 of the PR review loop, whose fixes are not committed yet, write the line in the **State**
  section of the PR body until that round has run, and run each reviewer with the branch call and with the
  working-tree call of its file.
- Another exit code is a git error: stop and report it.

**The record** of a round that ends by end condition 3:

- plan review: the `Plan review:` line ("Blind plan" in `REFERENCE.md`, point 5), with the reason
  `no finding changed a requirement or a contract`;
- code review round: the round commit. Its body ends with `reviewed head: <sha>` and
  `loop ended: no finding changed a requirement or a contract`, each with a blank line before it, and then the
  commit trailer. After the commit, check that `git rev-parse <round commit>^` prints that head. If not, run
  the next round on the whole branch;
- PR review loop: the body of the commit of step 6 in `PR-REVIEW-LOOP.md`, with the same
  `loop ended:` line at its end. It is about the local review rounds of step 5 only.

**Resume.** A resume does not open an ended loop again:

- plan review: when `## Plan comparison` has a `Plan review:` line, go on with the step after the
  plan review;
- code review round: read the newest `Address review round` commit. Its `loop ended:` line counts
  only when its `reviewed head:` is the parent of that commit. Then skip the rounds of
  `workflow-manual` Step 7, and go on with the first step after Step 7 that is not done. A new loop starts
  all the same when a merge commit or a new Step 4 change came after that commit. An empty commit with one
  parent, a commit of the spec review page and the commits of the PR review loop start no new loop;
- PR review loop, when no new loop of Step 7 starts and Step 8 is done for the last one, the first case that fits ("there" is `PR-REVIEW-LOOP.md`):
  1. The PR body has a `head moved:` or `not applied:` line, or fixes of this loop are not committed, or a
     commit is not pushed that is not empty and comes neither from step 6 there nor from the spec review
     page: go on at step 3 there, and do not skip step 5. With a `head moved:` line or such a commit, run
     it with both scopes of "The head check".
  2. The newest commit is one of step 6 there (a page commit or an empty one can follow it), and no online
     reviewer has reviewed that head yet: go on at step 7 there.
  3. Otherwise: go on at step 1 there.

### Background calls

The blind plan and the code review round start the local reviewers as background Bash calls
(`run_in_background`). Read each call's output when it ends.

In each background Bash call that may be stopped with `TaskStop`, the last command is
`exec <command>`, and nothing else in the call starts a process. Only these may come with it: the
`MAIN=` and `WT_ROOT=` lines before it, a `cd "<dir>" &&` in front of the `exec`, and an input
redirect from a file, `< "<file>"`, at its end. The command starts with a program name or with
`env`, never with `VAR=value`:

```bash
exec sleep 1800
exec node "<script>" task --prompt-file "<file>"
```

`exec` does not end the processes that the program started, such as a reviewer's own CLI. The rules for a
possible leftover process still apply to them.

- Start a background `exec sleep 1800` with each call (a retry too). Stop the timer with `TaskStop` when
  its call ends.
- A call that ended with an error, or with no plan or no verdict, runs once more.
- A call that still runs when its timer ends is stopped with `TaskStop` and does not run again. Name it in
  the report as a possible leftover process.
- A reviewer whose call was stopped, or whose review call (of the plan, the code review round or
  step 5 of the PR review loop) failed twice in one round, is not ready for
  the rest of the ticket, and the rules for a reviewer that is not ready apply. (A blind-plan call
  that failed twice: see "Blind plan" in `REFERENCE.md`.)
- A failed call never counts as `approve`.

**Wait and recover.** A foreground call of a local reviewer that reaches the Bash limit (600000 ms) does
not end. The Bash tool moves it to the background, and its job goes on. **Do not start the review again.**
From then on it is a background call, and the rules above hold for it. Its timer is `exec sleep 1200`, not
1800, because 10 of its 30 minutes are over. Its answer is in the output of that background call. The
message of the Bash tool gives the id of the call, which `TaskStop` needs.

When that output is lost, for example after a summary, read the job. Run these from the same checkout:

1. `node "<script>" status --json` lists the jobs of this session. The job of the call has its `kind`
   (`task` or `adversarial-review`) and a `startedAt` just after the call began. An earlier round, or the
   other scope of this round, can have a job of the same kind. The scope is `storedJob.result.target` in
   `node "<script>" result <id> --json`. A job that still runs, or that failed with no stored result, has
   it in the `summary`. When no single job fits, handle the call as one that was stopped: it does not run
   again.
2. `node "<script>" status <id> --wait` waits 4 minutes at most. Repeat it while the job is `queued` or
   `running`, until 30 minutes after its `startedAt`. A job that is still active then is a call that was
   stopped.
3. `node "<script>" result <id>` prints the whole answer. A job with the status `failed` is a call that
   ended with an error.

### Code review round

`workflow-manual` Step 7 reviews the committed branch with these reviews at once in each round:

- each ready local reviewer, with the branch call of its file, as a background call ("Background
  calls", above);
- while they run, `code-review` and the docs check that Step 7 describes, on a range of commits.
  Look only at the commits made on this branch itself, not the ones that a merge brought in
  (`--first-parent`). Find the newest one that is a merge commit (it has two or more parents) or
  has the subject `[#<n>] Address review round <k>`. The command prints it as
  `<sha>|<parents>|<subject>`. If it prints nothing, the branch has no such commit:

  ```bash
  git log --first-parent --format='%H|%p|%s' origin/main..HEAD | grep -m1 -E '^[0-9a-f]+\|([0-9a-f]+( [0-9a-f]+)+\||[0-9a-f]+\|\[#<n>\] Address review round [0-9])' || true
  ```

  Then:
  - an `Address review round` commit: review only the commits since the last round, `<sha>^..HEAD` (`<sha>^` is the
    head that the round reviewed). When the body has a `head moved:` or a `not applied:` line, a verdict that is
    `verdict unknown`, or a `reviewed head:` that is not `<sha>^`, review the whole branch, `origin/main...HEAD`;
  - a merge commit, or nothing (the first round): review the whole branch, `origin/main...HEAD`.

The round waits for all of them. For the end rule above, `code-review` with the docs check counts as one more reviewer. It says
`approve` when it ran, reported, and has no finding left that is not rejected. An empty list of findings
is a report. A `code-review` run that fails, or ends with no report, never counts as `approve`. Handle it
as a step skill that fails ("Questions to the user" in `REFERENCE.md`). When no local reviewer is ready,
skip only their part of the round. The PR names each of them as not available.

When the fixes of a round changed a file of the ticket's `.specify/specs/NNN-<name>/`, do "The analyze passes"
(`REFERENCE.md`) right after them, before the tests and the end conditions. Their findings count as findings of
`code-review`. The `Analyze:` line goes in the commit body too.

`code-review` keeps no record between rounds, so the round keeps its own:

- **The record.** Every round makes a `[#<n>] Address review round <k>` commit, also a round with no finding or no
  fix: then pass `--allow-empty` to `workflow-commit`. A stop in the middle of a round, by the owner's answer or
  because the ticket is Not done (`workflow-auto`), first writes the record of that round. Its fixes stay in the
  working tree. The body has this form. Its first line gives the verdict of every reviewer that ran, and after it
  comes one line for each finding:

  ```text
  Code review round 2 (2026-12-25, head 1a2b3c4): <reviewer A> needs-attention, 3 findings; <reviewer B> approve; code-review approve; docs check approve

  fixed: <reviewer A>: <finding>
  rejected: <reviewer A>: <finding>: rare case: <reason>
  repeat: <reviewer A>: <finding>: same reason as round 1

  reviewed head: <full sha>
  ```

  - The names are the record names ("Reviewers" in `REFERENCE.md`), `code-review` and `docs check`. When more than
    one reviewer has the same finding, name them all: `fixed: <reviewer A>, code-review: <finding>`.
  - A verdict that cannot be read is `verdict unknown`, never `approve`.
  - A `rejected:` line has one class: `wrong` (it is not true), `out of scope`, `by design`, `rare case`,
    `wording only` or `other`.
  - `not applied: <reviewer>: <finding>: <why>` is the fourth kind ("Checking review findings" in `REFERENCE.md`).
    A finding that is still open when the loop stops gets this line too. After a round with such a line or with a
    `verdict unknown`, the next round reviews the whole branch.
  - An entry starts at the start of its line, with no list mark, and can go on over more lines. It ends at a blank
    line or at the next entry.
  - The lines `head moved:`, `reviewed head:` and `loop ended:` go below the entries, each with a blank line
    before it. Every round commit has `reviewed head:`. The last round has `loop ended: <reason>` for each end
    condition, not only for the third one: `every reviewer approves`, or `only repeats of rejected findings`.
- **The round number** is the number of round commits on the branch plus one:

  ```bash
  git rev-list --count --first-parent --grep='^\[#<n>\] Address review round [0-9]' origin/main..HEAD
  ```

- **Rejected findings reach `code-review` (from round 2 on).** At the start of each round, collect
  the `rejected:` entries from the round commits only:

  ```bash
  node .claude/skills/workflow-common/collect-rejected.mjs <n>
  ```

  It reads the old form too (`rejected: <reviewer>: <finding>: <reason>`). Exit 3 is no failure: it printed the whole
  list, and names on stderr the commit and the line of each entry in another form. Go on, and report these entries
  (`workflow-auto`: under "To verify"). Any other exit code but 0 is a step skill that fails.

  Give `code-review` the range, then this text and the whole list:
  `Earlier review rounds rejected these findings, with these reasons. Do not raise them again in
  other words; raise one only with new evidence:`. The docs check and the `code-review` run in the
  PR review loop step 6 use the same list. When that step 6 repeats, the list also holds the findings that it rejected earlier in the round.
- **A range with nothing to review.** On `<sha>^..HEAD`, skip `code-review` and the docs check when
  `git log --first-parent --format=%h <sha>^..HEAD -- ':(top)' ':(top,exclude)<page>'` succeeds and prints
  nothing (without the last argument when no page is skipped). The two then count as `approve`. Record `code-review: skipped, every commit exempt` and `docs check: skipped, every commit exempt`
  in the round commit, and in the PR body's **Review rounds** when it is the last round.
