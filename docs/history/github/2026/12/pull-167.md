---
kind: "pull"
number: 167
title: "[#81] Run speckit-analyze until it is clean"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-25T21:32:47Z"
closed_at: "2026-12-25T21:44:53Z"
merged_at: "2026-12-25T21:44:52Z"
merge_commit: "5b6dba73a79761a364e2f1d2aca3bb4907af47a8"
head: "feature/81-repeat-speckit-analyze-until-clean"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/167"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: null
release_runs: []
---

# PR #167: [#81] Run speckit-analyze until it is clean

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-25T21:32:47Z, https://github.com/tmathura/claude-runway/pull/167

## Problem

`/speckit-analyze` had no rule for its end. The workflow did not say when its result is good enough, how often to run it again, or where the result is written. `docs/development.md` called it optional, but the constitution says that it must run.

## Change

- **`REFERENCE.md`, "The analyze passes":** each finding is fixed or left with a reason, and the skill runs again until a pass is clean. After 3 passes that are not clean, or a pass with an open finding for which nothing was changed, the workflow asks. A conflict with the constitution is never left.
- **The record** is the line `Analyze: clean after <n> passes; left: ...` in the plan comparison of the issue. A change of the spec takes the line out first, so that a resume never reads an old result.
- **`REVIEW-LOOP.md`:** a code review round that changed the spec folder runs the passes again before the tests. The plan review and the PR review loop do the same after each round of fixes.
- **`workflow-auto`:** the stop is Not done.
- **`docs/development.md`:** "optional" is gone.

No mod file changes, so this is not a release.

## Testing

- `npm ci --include=dev`, `npm run build`, `npm test` (488 tests: 478 pass, 0 fail, 10 skipped), `npm run check-version`, `claude plugin validate plugins/runway` and `claude plugin test plugins/runway` (33 pass) ended with exit 0.
- New rows in the text test check each rule.

Not checked: the passes on a real spec by these rules. The next mod ticket does that.

## Plan comparison

Codex and Copilot CLI each wrote a plan from the issue text alone.

- **All agree:** the rule is in `REFERENCE.md`, and the other files point to it; fix by hand or give the reason, then run again; ask after 3 passes or a pass that changes nothing; a record line in `## Plan comparison` next to the `Plan review:` line; a code review round that changed the spec folder runs it too; a row for Not done in `workflow-auto`; "optional" goes away in `docs/development.md`; the managed skill does not change.
- **Different:** Codex counts a pass as clean only when it reports nothing. The plan also takes a pass whose findings were all left with a reason, because the issue allows to leave a finding with a reason. Copilot CLI changes the constitution too. The plan leaves it, because it already says that `/speckit-analyze` must run on the result.
- **Taken from both:** the PR review loop follows the same rule, and Step 1 of `workflow-manual` names the passes.

Changed by the plan review:

- The record is taken out of the issue before the spec folder changes again, so an old one is never read as clean (Codex, Copilot CLI).
- In a code review round, the passes run right after the fixes, before the tests and the end conditions, and any file of the spec folder starts them (Codex).
- A conflict with the constitution is always fixed, a finding stays open until it is fixed or left with a reason, and a run that fails is no pass (Codex).

Rejected:

- Codex: the plan changes more than three files: the stop at three files asks the owner, and `workflow-auto` goes on.
- Copilot CLI: #82 must be changed now: #82 comes after this ticket, and its plan names this line.
- Copilot CLI: the number of passes must be kept for a resume: a stop asks the owner, and a new session may count again.

Plan review: 1 round, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

## Review rounds

Review round (`code-review`, Copilot CLI): 1 round. The loop ended because no finding changed a requirement or a contract. Codex: not available (usage limit).
- Round 1: Copilot CLI needs-attention, code-review 8 findings, docs check approve; 7 fixed, 1 rejected.
- Rejected: Copilot CLI, code-review: a resume does not read the Analyze line: out of scope: #82 is the next ticket, and its table of states has a row for a spec with no such line

PR review: 2 rounds, no finding is left. The last online review that closed the loop: Copilot (GitHub), on ae59db8. CodeRabbit reviewed round 1 with no finding, and was not available for round 2 (review limit).
- Round 1: Copilot (GitHub) needs-attention, 2 findings, CodeRabbit approve; 2 fixed. Local rounds on the fix: Copilot CLI needs-attention, code-review 1 finding, then approve; 1 fixed, 1 rejected.
- Round 2: Copilot (GitHub) approve; 0 fixed, 0 rejected.
- Rejected: Copilot CLI: an open finding of an earlier pass can be lost when the session ends: rare case: a new session starts with a new pass on the same files, and a finding that is still true shows again

## State

Nothing is left open.

Closes #81

***

**Comment** by `coderabbitai[bot]`, 2026-12-25T21:32:57Z, https://github.com/tmathura/claude-runway/pull/167#issuecomment-8076925134

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- recent_review_status_start -->

No actionable comments were generated in the recent review.

<!-- recent_review_status_end -->
<strong>Merge Risk:</strong> <strong><picture><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/risk-unassessed-16.svg" width="16" height="16" align="absmiddle" alt=""></picture> Minimal</strong> · up to <code>871c1</code>

<!-- final_review_risk_start -->
<!-- final_review_risk_label
**Merge Risk:** **⚪ Minimal** · up to `871c1`
-->
<!-- final_review_risk_coverage:{"sourceCommitId":"871c15c08a97cc1a7119828a55cf30b1b10396d6","coveredCommitId":"871c15c08a97cc1a7119828a55cf30b1b10396d6","kind":"reviewed"} -->

The change requires repeated spec analysis, defines when to stop and ask, and records completion for later continuation. No concrete merge-blocking defect is established; real-spec execution remains unverified.
<!-- final_review_risk_end -->
<!-- walkthrough_start -->

<details>
<summary><strong>Walkthrough</strong></summary>
<dl>
<dd>
<br>

The spec workflow now defines analyze-pass rules and applies them after relevant spec changes during planning and review. It also updates auto-workflow completion criteria, development guidance, and workflow-reference tests.

**Changes: Spec Analysis Workflow**

|Layer / File(s)|Summary|
|:---|:---|
|**Define analyze-pass rules** <br> `.claude/skills/workflow-common/REFERENCE.md`|Defines how to address findings, identify a clean pass, stop and ask, record the result, and remove the record before later spec edits.|
|**Apply analysis across workflows** <br> `.claude/skills/workflow-manual/SKILL.md`, `.claude/skills/workflow-common/PR-REVIEW-LOOP.md`, `.claude/skills/workflow-common/REVIEW-LOOP.md`, `.claude/skills/workflow-auto/SKILL.md`, `docs/development.md`, `tests/workflow-reference.test.mjs`|Adds analysis checks at applicable planning and review steps, sets auto-workflow Not done conditions, updates development guidance, and tests the rules.|

<!-- change_assessment_start -->






**Estimated code review effort:** 2 (Simple) | ~10 minutes

<!-- change_assessment_commit:"871c15c08a97cc1a7119828a55cf30b1b10396d6" -->
<!-- change_assessment_priority:{"version":1,"urgency":"p3","manual":false} -->
**Change:** Other
<!-- change_assessment_end -->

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
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Title check | The title "[`#81`] Run speckit-analyze until it is clean" names the primary change: the spec flow now requires /speckit-analyze to run in passes until the result is clean. The changeset adds the analyze… |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Linked Issues check | Details from the previous assessment are unavailable. |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Out of Scope Changes check | Details from the previous assessment are unavailable. |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Description Check | Check skipped - CodeRabbit’s high-level summary is enabled. |

<details>
<summary><strong>Full details: Title check</strong></summary>
<dl>
<dd>
<br>

**Explanation**

The title "[`#81`] Run speckit-analyze until it is clean" names the primary change: the spec flow now requires /speckit-analyze to run in passes until the result is clean. The changeset adds the analyze-pass rules across the workflow skills, REFERENCE.md, REVIEW-LOOP.md, and docs/development.md, and the linked issue `#81` asks for exactly this. The title is short, specific, and states the main change. It does not mention the stop-and-ask conditions or the recorded result, which is expected for a title.

</dd>
</dl>
</details>

</dd>
</dl>
</details>

<!-- pre_merge_checks_walkthrough_end -->
<!-- tips_start -->



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=167)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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
- **Run ID**: `25d6cfbd-a651-42ec-b18b-df77616c9050`

</dd>
</dl>
</details>

<details>
<summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/git-commit-horizontal-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/git-commit-horizontal.svg" width="16" height="16" align="absmiddle" alt=""></picture> Commits</strong></summary>
<dl>
<dd>
<br>

Reviewing files that changed from the base of the PR and between 84bf011866f7bf06232b48cfde75ef1d426fda42 and 871c15c08a97cc1a7119828a55cf30b1b10396d6.

</dd>
</dl>
</details>

<details>
<summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner.svg" width="16" height="16" align="absmiddle" alt=""></picture> Files selected for processing: 7</strong></summary>
<dl>
<dd>
<br>

* `.claude/skills/workflow-auto/SKILL.md`
* `.claude/skills/workflow-common/PR-REVIEW-LOOP.md`
* `.claude/skills/workflow-common/REFERENCE.md`
* `.claude/skills/workflow-common/REVIEW-LOOP.md`
* `.claude/skills/workflow-manual/SKILL.md`
* `docs/development.md`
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


<!-- [left out: 10788 characters of encoded text] -->

<!-- internal state end -->

***

**Review (COMMENTED, on commit `871c15c08a97cc1a7119828a55cf30b1b10396d6`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-25T21:37:15Z, https://github.com/tmathura/claude-runway/pull/167#pullrequestreview-6510491909

<!-- ccr-overview-v2 -->

### 🟡 Changes recommended

The workflow can declare a pass clean while earlier findings remain open, and it lacks a destination for the clean record before an issue exists.

<details open>
<summary><strong>2 open issues</strong></summary>

- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-light.png" alt="Low severity" width="62" height="18" align="texttop"></picture> [Require all outstanding findings resolved before declaring a pass clean](https://github.com/tmathura/claude-runway/pull/167#discussion_r5057254563) · New
- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-light.png" alt="Low severity" width="62" height="18" align="texttop"></picture> [Specify where to keep the clean record before the issue exists](https://github.com/tmathura/claude-runway/pull/167#discussion_r5057254573) · New
</details>

<details>
<summary><strong>What changed in this PR</strong></summary>

Makes `/speckit-analyze` a required, repeatable check in the Spec Kit workflow, with a recorded clean result for future resume handling.

**Changes:**
- Defines clean passes, stopping conditions, and record invalidation.
- Reruns analysis after relevant planning and review fixes.
- Updates documentation and workflow rule tests; no mod changes.

| File | Description |
| ---- | ----------- |
| `tests/​workflow-reference.test.mjs` | Checks the new workflow rules. |
| `docs/​development.md` | Makes analysis mandatory. |
| `.claude/​skills/​workflow-manual/​SKILL.md` | Requires clean analysis around plan reviews. |
| `.claude/​skills/​workflow-common/​REVIEW-LOOP.md` | Runs analysis after spec fixes. |
| `.claude/​skills/​workflow-common/​REFERENCE.md` | Defines passes, stops, and clean records. |
| `.claude/​skills/​workflow-common/​PR-REVIEW-LOOP.md` | Integrates analysis into PR fix rounds. |
| `.claude/​skills/​workflow-auto/​SKILL.md` | Marks stalled analysis as Not done. |
</details>

<sub>Review effort: Balanced</sub>

***

**Review (COMMENTED, on commit `ae59db805f8fdd2d9bc154cc4698a38073d37993`)** by `tmathura`, 2026-12-25T21:41:46Z, https://github.com/tmathura/claude-runway/pull/167#pullrequestreview-6510511043

_(empty)_

***

**Review (COMMENTED, on commit `ae59db805f8fdd2d9bc154cc4698a38073d37993`)** by `tmathura`, 2026-12-25T21:41:48Z, https://github.com/tmathura/claude-runway/pull/167#pullrequestreview-6510511236

_(empty)_

***

**Review (COMMENTED, on commit `ae59db805f8fdd2d9bc154cc4698a38073d37993`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-25T21:44:07Z, https://github.com/tmathura/claude-runway/pull/167#pullrequestreview-6510521273

<!-- ccr-overview-v2 -->

### 🟢 Approval recommended

No active review issues are reported for the changes requiring repeatable spec-workflow analysis.

**No open issues** 🎉

<details>
<summary><strong>2 resolved since last review</strong></summary>

- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-light.png" alt="Low severity" width="62" height="18" align="texttop"></picture> [Specify where to keep the clean record before the issue exists](https://github.com/tmathura/claude-runway/pull/167#discussion_r5057254573)
- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-light.png" alt="Low severity" width="62" height="18" align="texttop"></picture> [Require all outstanding findings resolved before declaring a pass clean](https://github.com/tmathura/claude-runway/pull/167#discussion_r5057254563)
</details>

<sub>Review effort: Balanced</sub>

***

**Review thread on `.claude/skills/workflow-common/REFERENCE.md` (resolved, outdated)** by `copilot-pull-request-reviewer`, 2026-12-25T21:37:14Z, https://github.com/tmathura/claude-runway/pull/167#discussion_r5057254563

This definition can mark a later pass clean when it omits a finding that is still open from an earlier pass. Point 1 explicitly keeps those findings open, so the workflow could write `Analyze: clean` without resolving or rejecting them. Require no outstanding findings across all passes before declaring the pass clean.

***

**Reply in the thread** by `tmathura`, 2026-12-25T21:41:46Z, https://github.com/tmathura/claude-runway/pull/167#discussion_r5057270986

Fixed. A pass is clean only when no finding of an earlier pass is open.

***

**Review thread on `.claude/skills/workflow-common/REFERENCE.md` (resolved, outdated)** by `copilot-pull-request-reviewer`, 2026-12-25T21:37:15Z, https://github.com/tmathura/claude-runway/pull/167#discussion_r5057254573

A fresh spec ticket runs these passes and the plan review in `workflow-manual` Step 1 before `workflow-ticket` creates an issue. There is therefore no issue to edit at this point, and the required clean record has no specified destination. Explicitly keep and invalidate the line in the ticket draft until the issue exists, as “Blind plan” already does for the comparison.

***

**Reply in the thread** by `tmathura`, 2026-12-25T21:41:48Z, https://github.com/tmathura/claude-runway/pull/167#discussion_r5057271139

Fixed. With no issue yet, the line is in the text of the plan comparison, which goes into the ticket draft later. It is taken out there too.
