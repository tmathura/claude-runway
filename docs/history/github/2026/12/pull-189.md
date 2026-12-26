---
kind: "pull"
number: 189
title: "[#92] Post each plan review round on the issue"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-26T04:47:58Z"
closed_at: "2026-12-26T04:52:01Z"
merged_at: "2026-12-26T04:52:01Z"
merge_commit: "82519ce88c1d2b139be554e8309efb8f96664aad"
head: "feature/92-record-plan-review-rounds"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/189"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: null
release_runs: []
---

# PR #189: [#92] Post each plan review round on the issue

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-26T04:47:58Z, https://github.com/tmathura/claude-runway/pull/189

## Problem

The rounds of a plan review were only in the files of one session. Another session could not see which findings were rejected, so the reviewers raised them again.

## Change

- **`REVIEW-LOOP.md`, "The record of a plan review round":** each round is one comment on the issue, in the form of the other round records, after the check for sensitive text.
- **Resume:** the numbers go on after the last round, and the rejected findings go to each reviewer. Only the `Plan review:` line says that a review has ended. Without it, one more round runs. Comments from other people do not count. A read that fails stops the ticket.
- **Before the issue exists,** the rounds are kept in a file and posted as soon as it does. The `Plan review:` line comes after them.
- **A comment that could not be posted** is posted before the next one, and the plan review does not end without it.

No mod file changes, so this is not a release.

## Testing

- `npm ci --include=dev`, `npm run build`, `npm test` (514 tests: 507 pass, 0 fail, 7 skipped), `npm run check-version`, `claude plugin validate plugins/runway` and `claude plugin test plugins/runway` (33 pass) ended with exit 0.
- New rows in the text test check each rule.
- The round of this ticket's own plan review is a comment on the issue, by the new rule.

Not checked: a plan review that goes on in another session.

## Plan comparison

Copilot CLI wrote a plan from the issue text alone. The plan of Codex is missing: its account hit the usage limit on 2026-12-25.

- **Both agree:** one checked comment for each round, in the form of #78; only the comments of the owner's login count; a resume takes the round number and the rejected findings from them; rounds before the issue exists are posted once it exists; no comment starts with `decision:`; no `review-rounds.md`; the history script does not change.
- **Different:** Copilot CLI posts the rounds from before the issue in `workflow-ticket`, and copies all comments into the PR body. The plan posts them from `workflow-manual`, because only that session has the rounds and `workflow-ticket` only makes the issue. It does not copy the comments, because the export of the issue brings them into the repo.

Changed by the plan review (all from Copilot CLI):

- A comment that could not be posted is posted before the next one, and the `Plan review:` line waits for all of them.
- Rounds from before the issue are posted also when `workflow-ticket` stopped after it made the issue.
- A read of the comments that fails twice stops the ticket.
- The comments are read before each try, so that no round gets two comments.

Plan review: 1 round, Codex not available (usage limit), Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

## Review rounds

Review round (`code-review`, Copilot CLI): 2 rounds, last result: no finding changed a requirement or a contract. Codex: not available (usage limit).
- Round 1: Copilot CLI needs-attention, code-review 6 findings, docs check approve; 6 fixed, 0 rejected.
- Round 2: Copilot CLI needs-attention, code-review 7 findings, docs check approve; 7 fixed, 2 rejected.
- Rejected: Copilot CLI: two sessions at the same time can post the same round twice: rare case: one session works on a ticket at a time, and a second comment loses nothing.
- Rejected: Copilot CLI: the rounds before the issue are lost when the session ends: out of scope: the issue asks to post them once the issue exists, and with no issue a new session starts the plan again. They are in a scratchpad file, so a summary does not lose them.

PR review: 1 round, no finding is left. The last online reviews that closed the loop: Copilot (GitHub) and CodeRabbit, on 35b6fbe. Codex: not available (usage limit).
- Round 1: Copilot (GitHub) approve; CodeRabbit 1 finding; 0 fixed, 1 rejected.
- Rejected: CodeRabbit: the text of a round that could not be posted twice is lost when the session ends: rare case: the session stops and reports it, and one more round checks the findings again.

## State

Nothing is left open.

Closes #92

***

**Comment** by `coderabbitai[bot]`, 2026-12-26T04:48:06Z, https://github.com/tmathura/claude-runway/pull/189#issuecomment-8084864564

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<strong>Merge Risk:</strong> <strong><picture><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/risk-low-16.svg" width="16" height="16" align="absmiddle" alt=""></picture> Low</strong> · up to <code>35b6f</code>

<!-- final_review_risk_start -->
<!-- final_review_risk_label
**Merge Risk:** **🔵 Low** · up to `35b6f`
-->
<!-- final_review_risk_coverage:{"sourceCommitId":"35b6fbeb778173bbf47b39cd6be2fe74b84f85d0","coveredCommitId":"35b6fbeb778173bbf47b39cd6be2fe74b84f85d0","kind":"reviewed"} -->

The workflow now saves round history in issue comments, but text from a repeatedly failed post can be lost across sessions, causing rejected findings to recur. This is a bounded workflow issue suitable for merge with owner awareness and follow-up.
<!-- final_review_risk_end -->
<!-- walkthrough_start -->

<details>
<summary><strong>Walkthrough</strong></summary>
<dl>
<dd>
<br>

The workflow documentation now records plan-review rounds as issue comments and defines numbering, ownership, posting checks, retries, pre-issue handling, and resume rules. Manual and development instructions reflect the process. A guard test checks these rules.

**Changes: Plan review records**

|Layer / File(s)|Summary|
|:---|:---|
|**Define plan-review round records** <br> `.claude/skills/workflow-common/REVIEW-LOOP.md`, `.claude/skills/workflow-common/REFERENCE.md`|The shared guidance defines issue-comment records for each round, including numbering, posting checks, retries, pre-issue handling, resume rules, and how to report skipped findings.|
|**Apply the round-record process** <br> `.claude/skills/workflow-manual/SKILL.md`, `docs/development.md`, `tests/workflow-reference.test.mjs`|The manual and development instructions use the round-record process. The guard test checks the comment format, ownership, numbering, posting conditions, draft and resume handling, and rejected findings.|

<!-- change_assessment_start -->


**Estimated code review effort:** 2 (Simple) | ~10 minutes

<!-- change_assessment_commit:"35b6fbeb778173bbf47b39cd6be2fe74b84f85d0" -->
<!-- change_assessment_priority:{"version":1,"urgency":"p3","manual":false} -->
**Change:** Feature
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
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Title check | The title "[`#92`] Post each plan review round on the issue" matches the main change. The PR makes each plan-review round post as an issue comment, which is the core objective of linked issue `#92`. The t… |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Linked Issues check | Details from the previous assessment are unavailable. |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Out of Scope Changes check | Details from the previous assessment are unavailable. |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Description Check | Check skipped - CodeRabbit’s high-level summary is enabled. |

<details>
<summary><strong>Full details: Title check</strong></summary>
<dl>
<dd>
<br>

**Explanation**

The title "[`#92`] Post each plan review round on the issue" matches the main change. The PR makes each plan-review round post as an issue comment, which is the core objective of linked issue `#92`. The title names the feature and the issue number, and it is short and specific. Minor note: the change also covers resume numbering, rejected-finding handoff, and pre-issue round buffering, but the title does not need to list them.

</dd>
</dl>
</details>

</dd>
</dl>
</details>

<!-- pre_merge_checks_walkthrough_end -->
<!-- tips_start -->



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=189)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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



<!-- internal state start -->


<!-- [left out: 9780 characters of encoded text] -->

<!-- internal state end -->

***

**Review (COMMENTED, on commit `35b6fbeb778173bbf47b39cd6be2fe74b84f85d0`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-26T04:50:26Z, https://github.com/tmathura/claude-runway/pull/189#pullrequestreview-6512434163

<!-- ccr-overview-v2 -->

### 🟢 Approval recommended

No active review issues block the workflow changes that preserve plan-review history in issue comments.

**No open issues** 🎉

<details>
<summary><strong>What changed in this PR</strong></summary>

Preserves plan-review history in issue comments so later sessions can resume with prior round numbers and rejected findings. This changes workflow instructions and tests, not the mod.

**Changes:**
- Records each round after checking for sensitive text.
- Defines resume, retry, and completion ordering, including rounds held before issue creation.
- Adds text tests for the new workflow rules.

| File | Description |
| ---- | ----------- |
| `tests/​workflow-reference.test.mjs` | Checks the new workflow rules. |
| `docs/​development.md` | Documents plan-review issue comments. |
| `.claude/​skills/​workflow-manual/​SKILL.md` | Integrates posting into issue creation and resume flows. |
| `.claude/​skills/​workflow-common/​REVIEW-LOOP.md` | Defines round recording, retry, and resume rules. |
| `.claude/​skills/​workflow-common/​REFERENCE.md` | Updates finding records and completion ordering. |
</details>

<sub>Review effort: Balanced</sub>

***

**Review (COMMENTED, on commit `35b6fbeb778173bbf47b39cd6be2fe74b84f85d0`)** by `coderabbitai[bot]`, 2026-12-26T04:51:16Z, https://github.com/tmathura/claude-runway/pull/189#pullrequestreview-6512437232

<!-- coderabbit-ai-generated:v1 -->

<!-- actionable-findings-layout:v1 -->

## Review comments

#### Inline Comments

<dl><dd>

<details>
<summary>&nbsp;&nbsp;<sub><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-finding-badges-v1/compact-v1/minor-dark.svg" /><source media="(prefers-color-scheme: light)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-finding-badges-v1/compact-v1/minor.svg" /><img width="37" height="16" alt="Minor" src="https://storage.googleapis.com/coderabbit_public_assets/review-finding-badges-v1/compact-v1/minor.svg" /></picture></sub> · 1</summary>

<dl><dd>

<ol>
<li>Store the text of a round whose post failed twice in a location a new session can read.<!-- actionable-inline:b1530b2d8c58154d8d768c880ab7033a9f5f0da2c217c89873ca9d7fe25c2ede --></li>
</ol>

</dd></dl>

</details>

</dd></dl>

<h6>
<details>
<summary><picture><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/info.svg" width="12" height="12" align="absmiddle" alt=""></picture> Review info</summary>
<dl>
<dd>
<br>

<details>
<summary><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/cog-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/cog.svg" width="16" height="16" align="absmiddle" alt=""></picture> Run configuration</summary>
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
- **Run ID**: `76e2fc63-ebf4-4db7-a77f-c0e388aa01f6`

</dd>
</dl>
</details>

<details>
<summary><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/git-commit-horizontal-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/git-commit-horizontal.svg" width="16" height="16" align="absmiddle" alt=""></picture> Commits</summary>
<dl>
<dd>
<br>

Reviewing files that changed from the base of the PR and between baded104cdbdb9f4b457447067a92e8b6b72048e and 35b6fbeb778173bbf47b39cd6be2fe74b84f85d0.

</dd>
</dl>
</details>

<details>
<summary><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner.svg" width="16" height="16" align="absmiddle" alt=""></picture> Files selected for processing: 5</summary>
<dl>
<dd>
<br>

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

<!-- This is an auto-generated comment by CodeRabbit for review status -->

<!-- coderabbit-review-publication v1 publication=9885cad0-fcbb-478b-86cb-2b44d7d10f87 attempt=b45fb55c-db85-456e-af95-433de4bb5045 batch=1/1 -->

***

**Review (COMMENTED, on commit `35b6fbeb778173bbf47b39cd6be2fe74b84f85d0`)** by `tmathura`, 2026-12-26T04:51:45Z, https://github.com/tmathura/claude-runway/pull/189#pullrequestreview-6512439022

_(empty)_

***

**Review thread on `.claude/skills/workflow-common/REVIEW-LOOP.md` line 97 (resolved)** by `coderabbitai`, 2026-12-26T04:51:16Z, https://github.com/tmathura/claude-runway/pull/189#discussion_r5058869147

<!-- coderabbit-ai-generated:v1 -->

**<picture><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/amber-16.svg" width="16" height="16" align="absmiddle" alt=""></picture> Minor** · **Functional Correctness** · **Quick win**

**Store the text of a round whose post failed twice in a location a new session can read.**

Round 2 fails to post twice, and the session stops as line 97 requires. The session then ends. A new session finds no `Plan review:` line. It resumes at the highest recorded number plus one, so it runs a new round 2 (`.claude/skills/workflow-manual/SKILL.md:182-185`). The failed text is not recovered. Its `rejected:` lines never reach the issue, so the next reviewers can raise those findings again.

"Keep its text" names no location. The only named file, `<scratchpad>/plan-rounds.md`, applies before the issue exists (`REVIEW-LOOP.md:98`). A scratchpad belongs to one session (`.claude/skills/workflow-common/EXPORT.md:23-25`), so the next session cannot read it.

Name a durable path shared across sessions, as `.claude/skills/workflow-common/RELEASE-RECORD.md:20-21` does with `$WT_ROOT`. Make the resume step post that text before it starts a new round. Do not add a committed file, because the PR forbids `review-rounds.md`.

This review does not show a reused round 2. The loss is the failed text and its rejected findings.

<!-- fingerprinting:phantom:poseidon:wombat61 -->

<!-- cr-indicator-types:potential_issue -->

<!-- cr-comment:v1:3137140502764ac4853226f3 -->

<!-- This is an auto-generated comment by CodeRabbit -->

***

**Reply in the thread** by `tmathura`, 2026-12-26T04:51:45Z, https://github.com/tmathura/claude-runway/pull/189#discussion_r5058870775

Rejected as a rare case. GitHub must refuse the post twice, and the session must end before the next try. The session then stops and reports it, so the owner knows. The loss is small: without the `Plan review:` line one more round runs, and the findings are checked again.
