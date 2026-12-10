---
kind: "pull"
number: 33
title: "[#32] Accept the release run table on the PR when the local record is missing"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-09T16:00:15Z"
closed_at: "2026-12-09T16:22:07Z"
merged_at: "2026-12-09T16:22:07Z"
merge_commit: "f0eae5b840512256a997b1c4ba66b6c06057fb9b"
head: "feature/32-accept-release-table-on-pr"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/33"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: null
release_runs: []
---

# PR #33: [#32] Accept the release run table on the PR when the local record is missing

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-09T16:00:15Z, https://github.com/tmathura/claude-runway/pull/33

## Problem

A release that was run and published in one checkout stops `workflow-auto` in every other checkout (#32).

The release run record (`$WT_ROOT/release-run-X.Y.Z.md`) is gitignored, so it exists only where the run happened. The start check of `workflow-auto` applies the "A release exists" case of Setup step 1, which needs a finished record. With no record, the release waits for the owner, the run stops before the queue, and a `waits` record with no path is written, which blocks each later run until the owner adds `checked by owner` by hand.

Failing case: v0.1.2 (PR #12, merge commit `bec4a35`) was published, its tag is on the merge commit, and PR #12 has the owner's `Release run v0.1.2` table with four `pass` rows. A `workflow-auto` backlog run in a checkout without the record still stopped at its start check, and none of the 8 open issues ran.

## Change

Only the workflow skill text changes. The mod, its contract and its tests do not change.

`.claude/skills/workflow-common/REFERENCE.md`, "Release run":

- **"Record"** gets a fourth finished case: a record with no path and the result `waits` (written by "Where" or by the hold in Setup step 1), when none of the first three cases applies. It reads the facts directly: the PR is merged with the merge commit in the record, the release is not a draft and its tag points to that commit (`git ls-remote`, as in "Result"), and the run table on the PR is the proof. A record with a wrong PR, merge commit or tag stays not finished, for the owner to fix. A query that fails twice for another reason is a query error: it asks nothing of the owner, and the next read checks again. A short SHA (7 or more hex characters) matches by prefix, and every SHA check in "Release run" compares in lower case.
- **Setup step 1, "A release exists"** now has two ways to pass: a finished record by one of the first three cases (as before), or the run table as proof. A query to GitHub that fails twice stops Setup with no write.
- **"Table as proof"** (new paragraph): it applies only where no run happened in this checkout. It finds the owner's newest `Release run vX.Y.Z` comment on the PR, reads its body, and needs exactly one `Merge commit:` line that matches the merge commit, and one `pass` row for each of the four steps. A row counts by its result, not its note. When the table is the proof, the release run ends there: no "Result", no publish question, and no record is written or changed.
- **"Table"**: the run table comment now gives `Merge commit: <full SHA>` before the table, so a table from a run on another commit is not taken as proof.
- **The hold step** makes no query of its own. A no-path `waits` record that names this PR and this merge commit is only reported, so a later fix still clears it. Every other no-path `waits` record gets a `hold:` line, so a version set twice keeps its hold; the owner who fixes such a record removes that line too.
- **"No release exists"**: a failed claim ends the release run with no "Result".

`.claude/skills/workflow-auto/SKILL.md`: the start check passes the PR to Setup, stops on a query error, and treats a record that the run table made finished as not finished when the release is gone. The "Publish the release" row names the new reasons to wait (a failed claim, a query in Setup step 1 that fails twice).

`.claude/skills/workflow-manual/SKILL.md`, Step 9 point 7: when Setup ends the release run (nothing to run, a release that waits, a failed claim, a query error), there is no question and no "Result"; the run goes on with point 8.

## Testing

Ran locally on the last commit (`21da237`), by Claude:

- `npm ci --include=dev`: 0 vulnerabilities.
- `npm run build`: passed.
- `npm test`: 343 passed, 10 skipped, 0 failed.
- `npm run check-version`: all version metadata matches 0.1.2.
- `claude plugin validate plugins/runway`: passed.
- `claude plugin test plugins/runway`: 33 tests, 0 failed.

Dry run of the new checks with the real `gh` and `git` calls, by hand:

- v0.1.2: the owner is `tmathura`; the "Table" query on PR #12 finds one comment; its first line is `Release run v0.1.2`, it has one `Merge commit:` line with the full `bec4a35…` SHA, and four `pass` rows. The release is not a draft, `git ls-remote` puts the tag on `bec4a35`, and `gh pr view 12` gives `MERGED` with that merge commit. So the table is the proof, as the issue asks.
- `gh pr view 10` and `gh pr view 9999` exit 1 with `Could not resolve to a PullRequest`: the case the fourth case reads as a mistake in the record, not as a query error.
- The v0.1.0 table on PR #4 names `fd3a7c9`, not the merge commit `01038a3`, so it is no proof under the new rule. That is the intended result.
- The query finds nothing for a version with no table, and nothing for a comment by another login.

Not checked:

- A real `workflow-auto` run in a checkout without the record. The next backlog run in such a checkout is the first real test.
- The query-error paths (a `gh` call that fails twice) were only walked through by reading the text.
- No automated test reads the skill text.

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




## Review rounds

Review round (`code-review`, Codex, Copilot): 9 rounds, last result `code-review` approve (no findings), Copilot approve, Codex needs-attention with one finding that repeats a finding rejected in rounds 2, 6 and 7 (`gh release view` can print "release not found" when a lookup fails). Rejected findings:

- Codex: the v0.1.2 table passes although its step 3 note says the owner used the installed mod and not `--plugin-dir`: the issue says that a row counts by its result, not by its note, and asks that v0.1.2 passes the start check with no change by the owner.
- Codex: a record that names no PR or merge commit should only be reported, so the owner does not also have to remove a `hold:` line: the owner fixes such a record by hand anyway, so removing the line is part of the same edit, and without the hold a version set twice can lose its hold once the names are filled in.
- Codex: another session can publish between "no release" and the claim, so a failed claim stops `workflow-auto` for a release that is done: stopping is the safe outcome and the next run goes on; two runs on the same version at the same time are out of scope in the issue.
- Codex: `gh release view` can print "release not found" when a lookup fails, so a release can look missing (rounds 2, 6, 7 and 9): Setup and the `workflow-auto` start check read that message the same way before this change; in the fourth case of "Record" a wrong "not found" writes nothing, the record stays as it is, and the next read checks it again. It goes under Watch.
- Codex: after the merge, a run that ends with "nothing to run" does not stop `workflow-auto`: the release is published with its tag on the merge commit and the table is the proof, so nothing waits and the next ticket can start.
- Codex: a failed `git worktree add` in Setup step 3 has no exit: it was there before this change and is outside this ticket.
- `code-review`: a `published` record whose release is deleted later is not checked again at the start of `workflow-auto`: it was there before this change and is outside this ticket.
- `code-review`: "Result" still checks the tag with `gh release view` after `gh release create`: it was there before this change; it joins the ticket for the tag check after the merge.
- `code-review`: a record proven by the run table is checked again at every read, so write a proof line to it: the issue asks to leave the record as it is; a proof kept in the record can go out of date, and a query error that stops one read is the behaviour the issue asks for.
- `code-review`: `workflow-manual` Step 9 point 7 sends a run that ended on the table proof to "Result": at first rejected, because "Table as proof" says the run ends there with no "Result"; confirmed in round 2 under the acceptance criterion and fixed (point 7 now skips "Result" when Setup ends the run).
- `code-review`: `workflow-manual` can post the table under a login that is not the repo owner: it was there before this change and is outside the scope of this ticket; the proof needs the repo owner's table on purpose.

PR review: 1 round, done (Copilot: approval recommended, no issues; CodeRabbit: review completed, no actionable comments). Rejected findings: none.

## State

The change is complete. Left open:

- A new ticket, to create after the merge: a fixed tag lookup (`git ls-remote`, with annotated tags peeled) for "A release exists" and for the check in "Result" after `gh release create`.
- Watch: `gh release view` can misreport "release not found"; `workflow-manual` can post the table under a login that is not the owner; a failed `git worktree add` has no exit; a `published` record whose release is deleted later is not checked again.

Closes #32

***

**Comment** by `coderabbitai[bot]`, 2026-12-09T16:00:26Z, https://github.com/tmathura/claude-runway/pull/33#issuecomment-7557234531

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- recent_review_status_start -->

No actionable comments were generated in the recent review.

<!-- recent_review_status_end -->
<!-- walkthrough_start -->

<details>
<summary><strong>Walkthrough</strong></summary>
<dl>
<dd>
<br>

The release-run guidance now defines PR-table proof for qualifying releases, record and query-error handling, and how automated and manual workflows respond when Setup does not proceed to a result.

**Changes: Release run guidance**

|Layer / File(s)|Summary|
|:---|:---|
|**Record state and PR-table proof** <br> `.claude/skills/workflow-common/REFERENCE.md`|The reference defines lowercase SHA comparisons, no-path `waits` records, and the conditions for using PR-table evidence to finish a record. It specifies query-error handling and adds the tested merge SHA to run-table comments.|
|**Setup decisions and workflow outcomes** <br> `.claude/skills/workflow-common/REFERENCE.md`, `.claude/skills/workflow-auto/SKILL.md`, `.claude/skills/workflow-manual/SKILL.md`|The guidance defines Setup behavior for existing releases, missing records, version claims, and query failures. Automated and manual instructions specify when to stop without a result. The tag check uses the peeled commit for annotated tags.|

<!-- change_assessment_start -->


**Estimated code review effort:** 3 (Moderate) | ~25 minutes

<!-- change_assessment_commit:"21da23743fe6d4ef66dcb28023ba7a51ec9044c6" -->
<!-- change_assessment_priority:{"version":1,"urgency":"p2","manual":false} -->
**Change:** Bug fix · **Severity of issue fixed:** Medium
<!-- change_assessment_end -->

</dd>
</dl>
</details>

<!-- walkthrough_end -->
<details>
<summary><strong>Merge Risk:</strong> <strong><picture><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/risk-unassessed-16.svg" width="16" height="16" align="absmiddle" alt=""></picture> Minimal</strong> · up to <code>21da2</code></summary>
<dl>
<dd>
<br>

<!-- final_review_risk_start -->
<!-- final_review_risk_label
**Merge Risk:** **⚪ Minimal** · up to `21da2`
-->
<!-- final_review_risk_coverage:{"sourceCommitId":"21da23743fe6d4ef66dcb28023ba7a51ec9044c6","coveredCommitId":"21da23743fe6d4ef66dcb28023ba7a51ec9044c6","kind":"reviewed"} -->

This PR changes only workflow guidance so that a release run can proceed when the local record is missing but the PR table proves the release passed. I found no concrete merge-blocking risk in the supplied material.
<!-- final_review_risk_end -->

</dd>
</dl>
</details>
<!-- pre_merge_checks_walkthrough_start -->

<details>
<summary><strong>Pre-merge checks: <sup><picture><img src="https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-counter-passed-14-v2.svg" width="14" height="14" align="middle" alt="Passed" title="Passed"></picture></sup> 4</strong></summary>
<dl>
<dd>
<br>

|         Check name         |                                             Status                                             | Explanation                                                                                                                                                                                               |
| :------------------------ | :--------------------------------------------------------------------------------------------: | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
|         Title check        | ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg) | The title names the main change: the workflow now accepts the owner's release run table on the PR as proof when the local release record is missing. It also cites issue `#32`. The changeset (skill text … |
|     Linked Issues check    | ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg) | [`#32`] The issue asks for these coding changes to the workflow skill text: (1) proof from the newest owner-authored run table; (2) a no-path waits record that the table clears; (3) hold records that na… |
| Out of Scope Changes check | ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg) | The PR changes three skill files: .claude/skills/workflow-common/REFERENCE.md, .claude/skills/workflow-auto/SKILL.md and .claude/skills/workflow-manual/SKILL.md. Each change maps to a requirement in [… |
|      Description Check     | ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg) | Check skipped - CodeRabbit’s high-level summary is enabled.                                                                                                                                               |

<details>
<summary><strong>Full details: Title check</strong></summary>
<dl>
<dd>
<br>

**Explanation**

The title names the main change: the workflow now accepts the owner's release run table on the PR as proof when the local release record is missing. It also cites issue `#32`. The changeset (skill text in workflow-auto, workflow-common REFERENCE.md, and workflow-manual) matches this focus. The title is specific and concise, and it does not use vague terms.

</dd>
</dl>
</details>

<details>
<summary><strong>Full details: Linked Issues check</strong></summary>
<dl>
<dd>
<br>

**Explanation**

[`#32`] The issue asks for these coding changes to the workflow skill text: (1) proof from the newest owner-authored run table; (2) a no-path waits record that the table clears; (3) hold records that name the PR and merge commit; (4) consistent start check and Publish row in workflow-auto; (5) Step 9 point 7 in workflow-manual. Evidence at the reviewed head: workflow-auto/SKILL.md has the start check that passes the PR from point 2 to Setup, stops on a release query error, and treats a proof-only record as not finished when the release is gone. Its Publish row lists the new waits: a failed claim, and a Setup step 1 query that fails twice. The PR description and the AI summary of REFERENCE.md describe the proof rules (merged PR, non-draft release, tag on the merge commit via git ls-remote, one Merge commit line, four pass rows by result, lowercase and prefix SHA matching), the retry rule, and the hold line. The summary of workflow-manual says Step 9 point 7 skips the question and Result when Setup ends the run. Limit: the 'Release run' section of REFERENCE.md was cut off by the 16000-byte read limit, so its exact wording was checked only through the PR description and the summary, not the file text. The decision rests on that evidence.

</dd>
</dl>
</details>

<details>
<summary><strong>Full details: Out of Scope Changes check</strong></summary>
<dl>
<dd>
<br>

**Explanation**

The PR changes three skill files: .claude/skills/workflow-common/REFERENCE.md, .claude/skills/workflow-auto/SKILL.md and .claude/skills/workflow-manual/SKILL.md. Each change maps to a requirement in [`#32`]: the proof rules, record rules, and hold line (REFERENCE.md); the start check and Publish row (workflow-auto); Step 9 point 7 (workflow-manual). The mod, its contract and its tests are not changed, which the issue does not ask for. Other items in the PR (a fixed tag lookup, the 'release not found' watch item, a published record that is rechecked later, a concurrent-run case) are listed as deferred or watch items and are not implemented here. No unrelated change was found in the evidence read. The REFERENCE.md change could not be read in full (truncated), so line-level scope inside that file rests on the PR description and summary.

</dd>
</dl>
</details>

</dd>
</dl>
</details>

<!-- pre_merge_checks_walkthrough_end -->
<!-- tips_start -->



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=33)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

<details>
<summary><strong>Share</strong></summary>
<dl>
<dd>
<br>

- [X](https://twitter.com/intent/tweet?text=I%20just%20used%20%40coderabbitai%20for%20my%20code%20review%2C%20and%20it%27s%20fantastic%21%20It%27s%20free%20for%20OSS%20and%20offers%20a%20free%20trial%20for%20the%20proprietary%20code.%20Check%20it%20out%3A&url=https%3A//coderabbit.ai)
- [Mastodon](https://mastodon.social/share?text=I%20just%20used%20%40coderabbitai%20for%20my%20code%20review%2C%20and%20it%27s%20fantastic%21%20It%27s%20free%20for%20OSS%20and%20offers%20a%20free%20trial%20for%20the%20proprietary%20code.%20Check%20it%20out%3A%20https%3A%2F%2Fcoderabbit.ai)
- [Reddit](https://www.reddit.com/submit?title=Great%20tool%20for%20code%20review%20-%20CodeRabbit&text=I%20just%20used%20CodeRabbit%20for%20my%20code%20review%2C%20and%20it%27s%20fantastic%21%20It%27s%20free%20for%20OSS%20and%20offers%20a%20free%20trial%20for%20proprietary%20code.%20Check%20it%20out%3A%20https%3A//coderabbit.ai)
- [LinkedIn](https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fcoderabbit.ai&mini=true&title=Great%20tool%20for%20code%20review%20-%20CodeRabbit&summary=I%20just%20used%20CodeRabbit%20for%20my%20code%20review%2C%20and%20it%27s%20fantastic%21%20It%27s%20free%20for%20OSS%20and%20offers%20a%20free%20trial%20for%20proprietary%20code)

</dd>
</dl>
</details>

<!-- tips_end -->
<!-- recent_review_start -->

<h6>
<details>
<summary><strong><picture><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/info.svg" width="12" height="12" align="absmiddle" alt=""></picture> Recent review info</strong></summary>
<dl>
<dd>
<br>

<!-- review_info_content -->
<details>
<summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/cog-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/cog.svg" width="16" height="16" align="absmiddle" alt=""></picture> Run configuration</strong></summary>
<dl>
<dd>
<br>

- **Source mode**: Auto
- **Repository**: Unavailable
- **Branch**: Unavailable
- **File**: No configuration file from this repository applied
- **Commit**: Unavailable
- **Layers**: Organization UI
- **Review profile**: CHILL
- **Plan**: Advanced
- **Run ID**: `04752fc8-992e-493a-97ec-f984f7dd216f`

</dd>
</dl>
</details>

<details>
<summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/git-commit-horizontal-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/git-commit-horizontal.svg" width="16" height="16" align="absmiddle" alt=""></picture> Commits</strong></summary>
<dl>
<dd>
<br>

Reviewing files that changed from the base of the PR and between b4bdd1bcd3983277251c9ea23dadd51f08c5d404 and 21da23743fe6d4ef66dcb28023ba7a51ec9044c6.

</dd>
</dl>
</details>

<details>
<summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner.svg" width="16" height="16" align="absmiddle" alt=""></picture> Files selected for processing: 3</strong></summary>
<dl>
<dd>
<br>

* `.claude/skills/workflow-auto/SKILL.md`
* `.claude/skills/workflow-common/REFERENCE.md`
* `.claude/skills/workflow-manual/SKILL.md`

</dd>
</dl>
</details>

**Included review availability:** This review used your included allowance. Your plan provides up to 1 included review per hour; 0 remain after this review.

</dd>
</dl>
</details>
</h6>

<!-- recent_review_end -->


<!-- internal state start -->


<!-- [left out: 13076 characters of encoded text] -->

<!-- internal state end -->

***

**Review (COMMENTED, on commit `21da23743fe6d4ef66dcb28023ba7a51ec9044c6`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-09T16:02:39Z, https://github.com/tmathura/claude-runway/pull/33#pullrequestreview-6264128714

<!-- ccr-overview-v2 -->

### 🟢 Approval recommended

No active review issues were identified in the release-workflow instruction updates.

**No open issues** 🎉

<details>
<summary><strong>What changed in this PR</strong></summary>

Updates release workflow instructions to accept verified release-run evidence from GitHub when the local record is missing, addressing #32 without changing the mod or its tests.

**Changes:**
- Accept the owner’s all-pass PR table when release and commit checks pass.
- Allow eligible no-path `waits` records to clear without manual edits.
- Align automatic and manual workflows with early exits and query-error handling.

| File | Description |
| ---- | ----------- |
| `.claude/​skills/​workflow-manual/​SKILL.md` | Skip publishing questions and result processing when Setup ends the run. |
| `.claude/​skills/​workflow-common/​REFERENCE.md` | Define table proof, record recovery, commit checks, and hold handling. |
| `.claude/​skills/​workflow-auto/​SKILL.md` | Update startup release checks and reasons to stop the queue. |
</details>

<sub>Review effort: Balanced</sub>
