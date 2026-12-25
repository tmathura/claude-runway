---
kind: "pull"
number: 169
title: "[#82] Give resume one table for where it goes on"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-25T22:01:42Z"
closed_at: "2026-12-25T23:20:34Z"
merged_at: "2026-12-25T23:20:34Z"
merge_commit: "9057a70be28bf0e30be3e249cb11f769e05417f8"
head: "feature/82-give-resume-state-table"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/169"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: null
release_runs: []
---

# PR #169: [#82] Give resume one table for where it goes on

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-25T22:01:42Z, https://github.com/tmathura/claude-runway/pull/169

## Problem

A resumed ticket had no one place that says where it goes on. The rules were spread over several files, and some states had none, such as a spec with no plan, a merge that is not finished, or a review page that was cut off.

## Change

- **`resume.md`, "Where the run goes on":** one table with 13 rows. The first row that fits wins, and the run says the row and the step in one line. A state with no row stops and asks.
- **The order:** a merge that is not finished comes first, then a draft of the owner, then a file that nobody can place. No row skips a review that is still due, and `/speckit-specify` never runs again over a spec.
- **A merge that is not finished** is looked for after the catch-up with the remote branch, not before it as the plan said. The catch-up changes nothing when the remote has no new commits, and it stops when it has some.
- **`workflow-auto`:** a state with no row is Not done.
- A fresh ticket does not load the table.

No mod file changes, so this is not a release.

## Testing

- `npm ci --include=dev`, `npm run build`, `npm test` (489 tests: 479 pass, 0 fail, 10 skipped), `npm run check-version`, `claude plugin validate plugins/runway` and `claude plugin test plugins/runway` (33 pass) ended with exit 0.
- New rows in the text test check each rule.

Not checked: a real resume from each of the 13 states.

## Plan comparison

Codex and Copilot CLI each wrote a plan from the issue text alone.

- **All agree:** one table in `resume.md`, where the first row that fits wins; the run prints the row and the step; a merge of `origin/main` that is not committed goes on after the merge command; `.specify/feature.json` is written first; `/speckit-specify` never runs over a spec; a state with no row stops and asks, and is Not done in `workflow-auto`; no script.
- **Different:** Copilot CLI puts a merged ticket in the table. The plan leaves it out, because #74 decides it before the table is read, and names this above the table.
- **Taken from both:** the row about changes that are not committed sends the run through the tests and the commit; the existing test for the merge that is not committed changes with its text.

Changed by the plan review:

- A merge that is not committed is looked for before the catch-up with the remote branch, because that step needs a clean tree (Codex, Copilot CLI).
- A draft PR of the owner stops the run before any other row, and changes that are not committed go to the PR review loop only when the PR is no draft and the loop of Step 7 has ended (Codex, Copilot CLI).
- A review page that was cut off has its own place in the table (Codex, Copilot CLI).
- The rows about unfinished planning count only when no commit has the work of the ticket (Codex).

Rejected:

- Codex: a round of the PR review loop that is committed and not pushed is missed: the "Resume" part in `REVIEW-LOOP.md`, which the last row points to, sends it to the push.
- Codex: the row about the `Analyze:` line must check more than the line: #81 takes the line out before the spec changes, so a line that is there is current.

Plan review: 1 round, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

## Review rounds

Review round (`code-review`, Copilot CLI): 1 round. The loop ended because no finding changed a requirement or a contract. Codex: not available (usage limit).
- Round 1: Copilot CLI needs-attention, code-review 9 findings, docs check approve; 8 fixed, 3 rejected.
- Rejected: code-review: a draft of the owner stops the run before the open work is finished: by design: the plan review of this ticket chose this order
- Rejected: Copilot CLI: a missing Plan review line is skipped when a commit has the work: by design: Step 4 on main runs the plan review only when the branch has no commit
- Rejected: Copilot CLI: changes that are not committed can go to the PR review loop without a review: wrong: that part goes on at step 3 and does step 5, which reviews the working tree

PR review: 2 rounds, no finding is left open. The last online review that closed the loop: Copilot (GitHub), on 29b091d. CodeRabbit reviewed round 2 with no finding, and was not available for round 1 (review limit).
- Round 1: Copilot (GitHub) needs-attention, 2 findings; 2 fixed. Local rounds on the fix: Copilot CLI needs-attention, 1 finding, code-review 4 findings, then 2 more; 4 fixed, 2 rejected.
- Round 2: Copilot (GitHub) needs-attention, 1 finding, CodeRabbit approve; 0 fixed, 1 rejected.
- Rejected: code-review: after the owner says to finish the plan, row 4 asks the same again: wrong: "When to ask the user" says that an answer to the same question counts and is not asked again
- Rejected: code-review: an unattended run has no answer for the stop of row 4: wrong: workflow-auto says that a stop with no row and no recommended option is Not done
- Rejected: Copilot (GitHub): a resume can miss an empty commit for the CodeQL scan that is not pushed yet: rare case: main does the same, and the next push takes that commit along

## State

Nothing is left open.

Closes #82

***

**Comment** by `coderabbitai[bot]`, 2026-12-25T22:01:51Z, https://github.com/tmathura/claude-runway/pull/169#issuecomment-8077453652

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- recent_review_status_start -->

No actionable comments were generated in the recent review.

<!-- recent_review_status_end -->
<strong>Merge Risk:</strong> <strong><picture><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/risk-unassessed-16.svg" width="16" height="16" align="absmiddle" alt=""></picture> Minimal</strong> · up to <code>29b09</code>

<!-- final_review_risk_start -->
<!-- final_review_risk_label
**Merge Risk:** **⚪ Minimal** · up to `29b09`
-->
<!-- final_review_risk_coverage:{"sourceCommitId":"29b091d527ebc23f4534185f9a168dcf7f3685e4","coveredCommitId":"29b091d527ebc23f4534185f9a168dcf7f3685e4","kind":"reviewed"} -->

The change makes resume routing explicit and treats unmatched automated states as incomplete. No concrete merge-blocking defect is established; the remaining limitation is that the resume paths have text checks rather than demonstrated end-to-end execution.
<!-- final_review_risk_end -->
<!-- walkthrough_start -->

<details>
<summary><strong>Walkthrough</strong></summary>
<dl>
<dd>
<br>

The manual resume instructions now use a 13-row table to select the next step or stop and ask. Related workflow rules update when plan review runs and how automated resume handles states with no matching row.

**Changes: Resume workflow**

|Layer / File(s)|Summary|
|:---|:---|
|**Manual resume-state routing** <br> `.claude/skills/workflow-manual/resume.md`, `tests/workflow-reference.test.mjs`|The resume procedure checks for an unfinished merge and selects the first matching row in a 13-row table. If no row matches, it stops and asks. The test checks the table and related instruction ordering.|
|**Workflow review and completion conditions** <br> `.claude/skills/workflow-manual/SKILL.md`, `.claude/skills/workflow-auto/SKILL.md`|Step 4 runs plan review when no branch commit contains ticket changes outside the planning folder. Automated resume marks states with no matching table row as Not done.|

<!-- change_assessment_start -->


**Estimated code review effort:** 2 (Simple) | ~10 minutes

<!-- change_assessment_commit:"29b091d527ebc23f4534185f9a168dcf7f3685e4" -->
<!-- change_assessment_priority:{"version":1,"urgency":"p2","manual":false} -->
**Change:** Other
<!-- change_assessment_end -->

### Sequence Diagram(s)

```mermaid
sequenceDiagram
  User->>Resume instructions: Resume the ticket
  Resume instructions->>Git state: Catch up with remote branch
  Git state-->>Resume instructions: Report whether remote commits exist
  Resume instructions->>Git state: Check MERGE_HEAD and main ancestry
  Git state-->>Resume instructions: Return merge state
  Resume instructions->>Resume instructions: Select the first matching table row
  Resume instructions->>Workflow step: Continue at the selected step or stop and ask
```

</dd>
</dl>
</details>

<!-- walkthrough_end -->
<!-- pre_merge_checks_walkthrough_start -->

<details>
<summary><strong>Pre-merge checks: <sup><picture><img src="https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-counter-passed-14-v2.svg" width="14" height="14" align="middle" alt="Passed" title="Passed"></picture></sup> 4</strong></summary>
<dl>
<dd>
<br>

| Check | Explanation |
| :- | :- |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Title check | The title "[`#82`] Give resume one table for where it goes on" matches the main change: the resume.md now has one 13-row table that decides the next step. The linked issue `#82` asks for the same single r… |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Linked Issues check | Details from the previous assessment are unavailable. |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Out of Scope Changes check | Details from the previous assessment are unavailable. |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Description Check | Check skipped - CodeRabbit’s high-level summary is enabled. |

<details>
<summary><strong>Full details: Title check</strong></summary>
<dl>
<dd>
<br>

**Explanation**

The title "[`#82`] Give resume one table for where it goes on" matches the main change: the resume.md now has one 13-row table that decides the next step. The linked issue `#82` asks for the same single resume table with first-match-wins. The title names the ticket and the core change, so it is specific and concise.

</dd>
</dl>
</details>

</dd>
</dl>
</details>

<!-- pre_merge_checks_walkthrough_end -->
<!-- tips_start -->



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=169)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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
- **Run ID**: `e2b5a415-3ddc-4438-af35-2f44eb8d83b0`

</dd>
</dl>
</details>

<details>
<summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/git-commit-horizontal-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/git-commit-horizontal.svg" width="16" height="16" align="absmiddle" alt=""></picture> Commits</strong></summary>
<dl>
<dd>
<br>

Reviewing files that changed from the base of the PR and between e4c91fcd1377ae9cd2d147189566ce5634692abf and 29b091d527ebc23f4534185f9a168dcf7f3685e4.

</dd>
</dl>
</details>

<details>
<summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner.svg" width="16" height="16" align="absmiddle" alt=""></picture> Files selected for processing: 4</strong></summary>
<dl>
<dd>
<br>

* `.claude/skills/workflow-auto/SKILL.md`
* `.claude/skills/workflow-manual/SKILL.md`
* `.claude/skills/workflow-manual/resume.md`
* `tests/workflow-reference.test.mjs`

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


<!-- [left out: 7660 characters of encoded text] -->

<!-- internal state end -->

***

**Review (COMMENTED, on commit `8f49e5b52e710b49bc75b7fc1065a940804dba36`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-25T22:07:03Z, https://github.com/tmathura/claude-runway/pull/169#pullrequestreview-6510618538

<!-- ccr-overview-v2 -->

### 🟡 Changes recommended

The resume table can regenerate an approved plan after an uncommitted deletion and repeatedly skip a required plan review on branches with planning-only commits.

<details open>
<summary><strong>2 open issues</strong></summary>

- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.png" alt="Medium severity" width="62" height="18" align="texttop"></picture> [Restrict unfinished-planning row to pre-implementation branches](https://github.com/tmathura/claude-runway/pull/169#discussion_r5057363894) · New
- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.png" alt="Medium severity" width="62" height="18" align="texttop"></picture> [Require plan review when planning-only commits exist](https://github.com/tmathura/claude-runway/pull/169#discussion_r5057363939) · New
</details>

<details>
<summary><strong>What changed in this PR</strong></summary>

Centralizes ticket resume routing in one ordered table, covering unfinished planning, review, and merge states without changing the mod.

**Changes:**
- Adds 13 first-match resume routes and an explicit stop for unmatched states.
- Marks unmatched resume states as Not done in `workflow-auto`.
- Adds text tests for routing rules and fresh-start behavior.

| File | Description |
| ---- | ----------- |
| `tests/​workflow-reference.test.mjs` | Checks table structure and routing instructions. |
| `.claude/​skills/​workflow-manual/​resume.md` | Defines ordered resume routes and recovery destinations. |
| `.claude/​skills/​workflow-auto/​SKILL.md` | Handles unmatched resume states as Not done. |
</details>

<sub>Review effort: Balanced</sub>

***

**Review (COMMENTED, on commit `29b091d527ebc23f4534185f9a168dcf7f3685e4`)** by `tmathura`, 2026-12-25T23:15:20Z, https://github.com/tmathura/claude-runway/pull/169#pullrequestreview-6510909245

_(empty)_

***

**Review (COMMENTED, on commit `29b091d527ebc23f4534185f9a168dcf7f3685e4`)** by `tmathura`, 2026-12-25T23:15:23Z, https://github.com/tmathura/claude-runway/pull/169#pullrequestreview-6510909417

_(empty)_

***

**Review (COMMENTED, on commit `29b091d527ebc23f4534185f9a168dcf7f3685e4`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-25T23:19:28Z, https://github.com/tmathura/claude-runway/pull/169#pullrequestreview-6510926924

<!-- ccr-overview-v2 -->

### 🟡 Changes recommended

The resume flow can overlook an unpushed CodeQL retry commit and consume another retry instead of pushing the existing commit.

<details open>
<summary><strong>1 open issue</strong></summary>

- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.png" alt="Medium severity" width="62" height="18" align="texttop"></picture> [Push unpushed CodeQL retry commits before starting another retry](https://github.com/tmathura/claude-runway/pull/169#discussion_r5057631403) · New
</details>

<details>
<summary><strong>2 resolved since last review</strong></summary>

- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.png" alt="Medium severity" width="62" height="18" align="texttop"></picture> [Require plan review when planning-only commits exist](https://github.com/tmathura/claude-runway/pull/169#discussion_r5057363939)
- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.png" alt="Medium severity" width="62" height="18" align="texttop"></picture> [Restrict unfinished-planning row to pre-implementation branches](https://github.com/tmathura/claude-runway/pull/169#discussion_r5057363894)
</details>

<sub>Review effort: Balanced</sub>

***

**Review (COMMENTED, on commit `29b091d527ebc23f4534185f9a168dcf7f3685e4`)** by `tmathura`, 2026-12-25T23:20:20Z, https://github.com/tmathura/claude-runway/pull/169#pullrequestreview-6510930448

_(empty)_

***

**Review thread on `.claude/skills/workflow-manual/resume.md` (resolved, outdated)** by `copilot-pull-request-reviewer`, 2026-12-25T22:07:02Z, https://github.com/tmathura/claude-runway/pull/169#discussion_r5057363894

The reviewed plan in #82 limits unfinished-planning rows to branches without a work commit, but this row lacks that guard. On an implemented branch with an uncommitted deletion of `plan.md`, it wins over row 9 and reruns `/speckit-plan`, regenerating the approved design rather than correcting the deletion. Restrict this row to the pre-implementation state.

***

**Reply in the thread** by `tmathura`, 2026-12-25T23:15:20Z, https://github.com/tmathura/claude-runway/pull/169#discussion_r5057616417

Fixed. Row 5 counts only while no commit has the work. A spec ticket with work and no `plan.md` or `tasks.md` now stops and asks (row 4).

***

**Review thread on `.claude/skills/workflow-manual/resume.md` (resolved, outdated)** by `copilot-pull-request-reviewer`, 2026-12-25T22:07:02Z, https://github.com/tmathura/claude-runway/pull/169#discussion_r5057363939

A branch with only planning-folder commits and no `Plan review:` line matches this row, but Step 4 (`SKILL.md:179–180`) runs that review only when the branch has no commits. The review is therefore skipped, and rereading the table selects row 8 again. Explicitly require the missing review for this row even when planning-only commits exist.

***

**Reply in the thread** by `tmathura`, 2026-12-25T23:15:23Z, https://github.com/tmathura/claude-runway/pull/169#discussion_r5057616569

Fixed. Row 8 asks for the missing plan review also when the planning files are committed, and Step 4 in `SKILL.md` now says the same.

***

**Review thread on `.claude/skills/workflow-manual/resume.md` line 75 (resolved)** by `copilot-pull-request-reviewer`, 2026-12-25T23:19:28Z, https://github.com/tmathura/claude-runway/pull/169#discussion_r5057631403

If a resume finds an unpushed `Start the CodeQL scan of the PR` empty commit and the latest `Address review round` commit is already pushed, an open PR falls through to row 13. Its pending-push check excludes empty commits (`REVIEW-LOOP.md:163–169`), so without a PR-review commit it can consume another CodeQL retry instead of pushing the existing one. Include unpushed CodeQL retry commits in row 12 so Step 8 pushes them without another review.

***

**Reply in the thread** by `tmathura`, 2026-12-25T23:20:19Z, https://github.com/tmathura/claude-runway/pull/169#discussion_r5057634589

Not changed. This is a rare case, and `main` does the same: the run must stop between the empty commit and its push. The next push takes the commit along, so nothing is lost. The worst result is one empty commit more, and "Twice at most" still limits their number.
