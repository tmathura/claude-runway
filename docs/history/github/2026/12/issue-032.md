---
kind: "issue"
number: 32
title: "Accept the release run table on the PR when the local record is missing"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-09T12:55:01Z"
closed_at: "2026-12-09T16:22:08Z"
url: "https://github.com/tmathura/claude-runway/issues/32"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Lessons from copilot-plugin-cc PR #161","Notes for the run","Plan comparison"]
---

# Issue #32: Accept the release run table on the PR when the local record is missing

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-09T12:55:01Z, https://github.com/tmathura/claude-runway/issues/32

## Problem

A release that was run and published on one machine stops `workflow-auto` on every other machine.

- The release run record is `$WT_ROOT/release-run-X.Y.Z.md` (`.claude/skills/workflow-common/REFERENCE.md`, "Record", line 604). `$WT_ROOT` is `.claude/worktrees/`, which `.gitignore` line 11 ignores. So the record exists only in the checkout that did the run.
- The start check of `workflow-auto` (`.claude/skills/workflow-auto/SKILL.md`, lines 93 to 95) applies the "A release exists" case of Setup step 1 (`REFERENCE.md`, lines 659 to 663). That case needs a finished record for the version. With no record, the release waits for the owner and the run stops.
- The run then creates a record with the result `waits` and no path (`REFERENCE.md`, lines 670 to 674). That record also blocks each later run in that checkout, until the owner adds `checked by owner` by hand.

Failing case: v0.1.2 was released on another machine on 2026-11-14. On 2026-12-09, the first `workflow-auto` backlog run on a second machine stopped at its start check, before the queue, so none of the 8 open issues ran. The release was not a draft, its tag was on the merge commit `bec4a35`, and PR #12 had the owner's comment `Release run v0.1.2` with four steps, all `pass` (also copied to `docs/history/2026/11/release-run-v0.1.2.md`). The only thing missing was the local record.

The owner must add `checked by owner` by hand on each machine, for each release that was made on another machine.

## Expected behaviour

When a release exists and this checkout has no record for its version, the run reads the proof that is already on GitHub. If the merged PR has the owner's release run table for that version and each step in it passed, there is nothing to run and the run goes on. In every other case the release waits for the owner, as now.

## Solution requirements

- Change the "A release exists" case of Setup step 1 in `REFERENCE.md`. With no local record, the release needs no record when all of these are true:
  - the release is not a draft and its tag points to the merge commit (as now);
  - the merged PR has a comment by the owner's login whose whole first line is `Release run vX.Y.Z`, found with the query that "Table" already gives (the newest one, if there are several);
  - each step row in that table (steps 1 to 4) has the result `pass`. A `fail` or `unsure` row, a missing step, or a table that cannot be read does not count.
- When the table counts as proof, write no record and no `hold:` line.
- When it does not, keep the current behaviour: the release waits for the owner, and the run creates the `waits` record.
- A `gh` call that fails follows the rule that is already there: try once more, then stop and report, and write no record.
- Say what happens to a record with no path and the result `waits` that the old rule made for this reason, such as the one for v0.1.2 on the second machine. It must not block a run when the table on the PR now counts as proof.
- Do not change what a local record means when one exists. A record that is not finished still blocks the run.
- Do not move the record into git, and do not add a new file or script.
- Keep `workflow-auto` and `workflow-manual` in step with the changed rule, and `docs/development.md` if its "Release" text names the record. In `workflow-auto`, this includes the "Publish the release" row (line 137), which lists "a published release with no finished record" as a reason to wait.
- Out of scope: two machines that start a release run for the same version at the same time.

## Acceptance criteria

- [ ] `REFERENCE.md` says that, with no local record, the owner's all-`pass` `Release run vX.Y.Z` table on the merged PR is enough for a release that is not a draft and has its tag on the merge commit.
- [ ] `REFERENCE.md` says that a table with a `fail` or `unsure` row, a missing step, no table, or a comment from another login makes the release wait for the owner.
- [ ] `REFERENCE.md` says what a run does with a no-path `waits` record that the old rule made, so that v0.1.2 no longer blocks a run on the second machine.
- [ ] The rule for a local record that exists is unchanged.
- [ ] No text in `workflow-auto`, `workflow-manual` or `docs/development.md` contradicts the changed rule.
- [ ] In a checkout with no record for v0.1.2, the start check of `workflow-auto` passes the release check without a change by the owner.

## Lessons from copilot-plugin-cc PR #161

The same fix there took 5 review rounds: `code-review` raised 23 findings, Codex and Copilot raised none. These points came out of it:

- **Change the record's "finished" test, not only Setup step 1.** `workflow-auto` reads every record before its version check. So the old no-path `waits` record still stops the run unless "Record" counts it as finished. #161 added a fourth case to the list of finished records: no path, result `waits`, and the "A release exists" case finds nothing to run, because the table is the proof. The record file is left as it is: "Record" says a record is never deleted, and only the owner may delete this kind.
- **The record must name its PR and merge commit,** because the record check needs them to find the table. A record that does not name them is not finished. #161 also made the step that creates the hold record write both. (The v0.1.2 record on the second machine names both.)
- **A `gh` error while the records are read** makes that record count as not finished for that read. The report gives the query error as the cause, not as a task for the owner. In Setup itself, the existing rule stays: try once more, then stop and write nothing.
- **Limit the proof to checkouts where no run happened:** no record for the version, or one with no path, the result `waits` and no `hold:` line. A record of a run that happened in this checkout keeps its meaning.
- **Give the command that reads the comment body,** so the run does not guess it: `gh api repos/tmathura/claude-runway/issues/comments/<id> --jq .body`, with the `<id>` from the "Table" query.
- **`workflow-manual` and `docs/development.md` needed no change.** They point to "Release run" and do not repeat the rule. A second copy of the rule is a second place to keep in step.
- **Findings rejected there, with the reason.** Check whether each reason holds here before you reject one again:
  - "All `pass` rows can hide a run that was `unsure` because its cleanup did not close." Rejected: the cleanup state is about leftover files on the machine that did the run, and its own record still blocks there.
  - "The proof check adds `gh` calls at every read of the records." Rejected: the calls are small reads, and a proof kept for the session can go out of date and does not survive a summary of the conversation.
  - "The record check and `workflow-auto` can use different PRs for one version." Rejected: one commit sets a version, and a version number is never used again.
- **What to test.** The change is workflow text, so no test covers it. #161 did a dry run with the real `gh` calls: the release is not a draft, the tag is on the merge commit, the "Table" query finds the comment, a query for another version finds nothing, and every row is `pass`. Walk through these cases too: a comment from another login, a comment for another version, a newer comment with a failed step, a missing step, a draft release, a tag on another commit, a `gh` call that fails once and one that fails twice, and a record of a run that is not finished.
- **Differences in this repo.** The release run has 4 steps, not 9, and there is no "1.0.12 or lower" exception, so the "A release exists" case has two ways to pass, not three. Step 3 of the v0.1.2 table is `pass` with a note that the owner used the installed mod and not `--plugin-dir`. A row counts by its result, not by its note.

## Notes for the run

- Order: run it first. Until it merges, every `workflow-auto` run on a machine with no record stops before the queue.
- It changes no mod file, so it is not a release. Planning mode: Claude plan mode.
- The same change was made in `tmathura/copilot-plugin-cc` (issue #160, PR #161), which changed only `REFERENCE.md` and `workflow-auto/SKILL.md`. Its plan comparison is on that issue, and its lessons are in the section above. Use its diff as a model, but check each line against this repo's text.
- To run this ticket on the second machine before the fix exists, the owner first adds `checked by owner` to `.claude/worktrees/release-run-0.1.2.md` there.



## Plan comparison

Claude, Codex and Copilot each planned from the issue text alone. The issue pointed to the model diff of `tmathura/copilot-plugin-cc` PR #161, which was pasted into the prompt, because the reviewers' sandbox reads only this repo.

**Where they agree.** All three change only `.claude/skills/workflow-common/REFERENCE.md` and `.claude/skills/workflow-auto/SKILL.md`. In "Release run": add a fourth case to the finished records (no path, result `waits`, the record names its PR and merge commit, and the table is the proof); give the "A release exists" case of Setup step 1 two ways to pass (a finished record, as now, or the table as proof); make the hold record name its PR and merge commit; and add a "Table as proof" paragraph with the "Table" query, the command that reads the comment body, one `pass` row for each of steps 1 to 4, and the existing retry rule for a `gh` call that fails. In `workflow-auto`: pass the PR from point 2 to Setup, and change the "Publish the release" row. All three leave `workflow-manual` and `docs/development.md` alone, because they only point to "Release run". All three test with a dry run of the real `gh` calls for v0.1.2 and a walk through the other cases.

**Where they differ.**

- Codex adds "closed cleanup" to the conditions of the no-path `waits` record. Not taken: "Record" already says that a record with no path has the cleanup state `closed` from the start.
- Codex lets the "Publish the release" row point to Setup for every reason to wait, in place of naming the case. Not taken: the row lists each reason, and the issue asks to change that one item.
- Copilot names simpler options and why they fail: change only Setup (the old record still blocks the start), delete the old record (Claude never deletes a record), or read `docs/history/` (the export comes later and can fail). Taken as the reasons in this comparison.

**What Claude took.** Copilot's cross-reference from the hold paragraph to "Record", so a reader knows that a no-path record can become finished with no change by the owner. Nothing changed the approach.

**Plan review (10 rounds; Copilot approved from round 2 on, Codex's last findings were repeats of rejected points).** The review added to the plan:

- The fourth case of "Record" reads the facts directly (the PR is merged with the named merge commit, the release is not a draft, its tag is on that commit, the table is the proof). It does not run the "A release exists" case, which asks whether the record is finished. It is asked only when none of the first three cases applies.
- A PR number that is not a pull request (`Could not resolve to a PullRequest`), a PR that is not merged, or another merge commit is a mistake in the record, for the owner to fix. A query that fails twice for another reason is a query error: the next read checks again.
- A short SHA in a record (7 or more hex characters) matches by prefix; the tag is checked against the PR's full merge commit.
- Setup uses the same record test as the fourth case, asks only the first three cases in its "finished record" branch, and stops with no write when a query to GitHub (also the tag check) fails twice. Its hold step makes no query of its own and gives no `hold:` line to a no-path `waits` record that the first three cases do not finish.
- The owner in the proof is the repo owner. The first line of the fetched body is checked again (a `\r` at its end removed). When the table is the proof, the release run ends there.
- `workflow-auto`: the start check passes the PR, stops with no write on a query error, and treats a proof-only record as not finished when the release is gone; the "Publish the release" row names the proof and any query in Setup step 1.
- A Constitution Check: Principles I to IV not relevant; V met (a release still needs the owner's all-`pass` run table); Development workflow met.

Rejected in the plan review, with the reason: a fixed tag lookup with `git ls-remote` (the tag check of "A release exists" is the existing rule and the issue keeps it "as now"; the gap is for its own ticket); a check that the PR's merge commit set the version (it needs the owner's table for that exact version on that PR and the release tag on its merge commit; the same existing tag check); the cleanup state in Setup's test (a no-path record has the cleanup state `closed` from the start); changes to `workflow-manual` and its report (it points to "Release run", which now says the run ends at the proof and that a query error asks nothing of the owner); a standalone clone for the dry run (the walk-through runs no skill and reads no record folder).



Scope change, 2026-12-09: the code review added two changes. `workflow-manual` Step 9 point 7 now says that a release run that its Setup ends (nothing to run, a release that waits, a failed claim, a query error) has no question and no "Result", because "Otherwise follow Result" contradicted the changed rule (an acceptance criterion). "Table" in `REFERENCE.md` now asks for a `Merge commit:` line in the run table, and "Table as proof" needs it to match the merge commit, because an all-`pass` table can come from a run on another commit (the v0.1.0 table names `fd3a7c9`). The tag check points to the `git ls-remote` command in "Result", because `gh release view` does not show the commit of the tag.
