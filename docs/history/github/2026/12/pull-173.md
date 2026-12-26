---
kind: "pull"
number: 173
title: "[#84] State each spec fact in one file"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-26T00:11:43Z"
closed_at: "2026-12-26T00:23:55Z"
merged_at: "2026-12-26T00:23:55Z"
merge_commit: "c424a4dce95cb6690212807acddfef8c24fcbf9c"
head: "feature/84-state-spec-fact-once"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/173"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: null
release_runs: []
---

# PR #173: [#84] State each spec fact in one file

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-26T00:11:43Z, https://github.com/tmathura/claude-runway/pull/173

## Problem

A spec folder can hold the same number, rule or decision in several files. One copy is then changed and the others get old. A spec also held steps for how to operate the mod, which belong in the docs.

## Change

- **The constitution** gets the rule: each fact stands once in the spec folder, and the other files point to it. Steps to operate the mod go in `docs/`. The version goes from 1.3.0 to 1.4.0.
- **`docs/development.md`**, "Keeping the spec current": the sweep moves a repeated fact to its one place. A dated record and a copy that a `speckit-*` skill needs are allowed.
- **`workflow-manual` Step 7:** the docs check reads the whole spec folder and reports a repeated fact. An allowed copy with an old value is a finding.

No mod file changes, so this is not a release.

## Testing

- `npm ci --include=dev`, `npm run build`, `npm test` (489 tests: 479 pass, 0 fail, 10 skipped), `npm run check-version`, `claude plugin validate plugins/runway` and `claude plugin test plugins/runway` (33 pass) ended with exit 0.
- New rows in the text test check each rule.

## Plan comparison

Codex and Copilot CLI each wrote a plan from the issue text alone.

- **All agree:** the constitution, `docs/development.md`, `docs/conventions.md` and the docs check of Step 7 change; the dated record and the copies that a `speckit-*` skill needs are allowed; the version becomes 1.4.0; merged spec folders do not change; no tool that looks for repeated facts.
- **Different:** nothing in the approach.
- **Taken from Codex:** the docs check also finds a repeated fact whose source is outside the diff.

Changed by the plan review:

- The docs check names the two allowed cases, and an allowed copy with an old value is a finding (Codex).

Rejected:

- Codex: the plan changes more than three files: the stop at three files asks the owner, and `workflow-auto` goes on.
- Codex: the version is raised once when #85 lands together with this ticket: each ticket has its own PR here, so they do not land together.

Plan review: 1 round, Codex needs-attention, Copilot CLI approve; exit: no finding changed a requirement or a contract

## Review rounds

Review round (`code-review`, Copilot CLI): 1 round. The loop ended because no finding changed a requirement or a contract. Codex: not available (usage limit).
- Round 1: Copilot CLI needs-attention, 1 finding, code-review approve, docs check approve; 1 fixed, 0 rejected.
- Rejected: none.

PR review: 2 rounds, no finding is left open. The last online review that closed the loop: Copilot (GitHub), on f337af3. CodeRabbit reviewed round 2 with no finding, and was not available for round 1 (review limit).
- Round 1: Copilot (GitHub) needs-attention, 2 findings; 2 fixed. Local rounds on the fix: Copilot CLI approve, code-review 1 finding, then approve; 1 fixed, 0 rejected.
- Round 2: Copilot (GitHub) needs-attention, 1 finding, CodeRabbit approve; 0 fixed, 1 rejected.
- Rejected: Copilot (GitHub): the docs check misses an old copy in tasks.md when only its source changed: wrong: the changed source is compared with the whole folder, and a copy with an old value is a finding also when it did not change

## State

Nothing is left open.

Closes #84

***

**Comment** by `coderabbitai[bot]`, 2026-12-26T00:11:50Z, https://github.com/tmathura/claude-runway/pull/173#issuecomment-8079824053

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- recent_review_status_start -->

No actionable comments were generated in the recent review.

<!-- recent_review_status_end -->
<strong>Merge Risk:</strong> <strong><picture><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/risk-unassessed-16.svg" width="16" height="16" align="absmiddle" alt=""></picture> Minimal</strong> · up to <code>f337a</code>

<!-- final_review_risk_start -->
<!-- final_review_risk_label
**Merge Risk:** **⚪ Minimal** · up to `f337a`
-->
<!-- final_review_risk_coverage:{"sourceCommitId":"f337af33963eaf9c71cd90a96eb7188b15140216","coveredCommitId":"f337af33963eaf9c71cd90a96eb7188b15140216","kind":"reviewed"} -->

The change consolidates spec guidance and expands the documentation check without changing production behavior. No concrete merge-blocking issue remains in the supplied evidence.
<!-- final_review_risk_end -->
<!-- walkthrough_start -->

<details>
<summary><strong>Walkthrough</strong></summary>
<dl>
<dd>
<br>

The PR changes the rules for recording spec facts, clarifies where mod operation instructions belong, and updates the Step 7 docs check to review the full spec folder.

**Changes: Spec consistency**

|Layer / File(s)|Summary|
|:---|:---|
|**Define single-source spec rules** <br> `.specify/memory/constitution.md`, `docs/conventions.md`, `docs/development.md`|The guidance assigns each fact to one authoritative file, allows dated records and synchronized skill-required copies, and directs mod operation instructions to `docs/operations.md`. The constitution version changes to 1.4.0.|
|**Check the full spec folder** <br> `.claude/skills/workflow-manual/SKILL.md`, `tests/workflow-reference.test.mjs`|Step 7 checks the whole spec folder for repeated facts and mod operation steps, and reports their files. The test expectation covers the updated check.|

<!-- change_assessment_start -->


**Estimated code review effort:** 2 (Simple) | ~8 minutes

<!-- change_assessment_commit:"f337af33963eaf9c71cd90a96eb7188b15140216" -->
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
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Title check | The title "[`#84`] State each spec fact in one file" matches the main change. The PR updates the constitution, docs, and the Step 7 docs check so each spec fact lives in one file and other files link to… |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Linked Issues check | Details from the previous assessment are unavailable. |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Out of Scope Changes check | Details from the previous assessment are unavailable. |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Description Check | Check skipped - CodeRabbit’s high-level summary is enabled. |

<details>
<summary><strong>Full details: Title check</strong></summary>
<dl>
<dd>
<br>

**Explanation**

The title "[`#84`] State each spec fact in one file" matches the main change. The PR updates the constitution, docs, and the Step 7 docs check so each spec fact lives in one file and other files link to it. The issue number prefix is a minor addition and does not affect relevance. The title is specific and concise.

</dd>
</dl>
</details>

</dd>
</dl>
</details>

<!-- pre_merge_checks_walkthrough_end -->
<!-- tips_start -->



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=173)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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
- **Run ID**: `fb527594-9f8b-4207-9aa0-6f3fa7d58a6a`

</dd>
</dl>
</details>

<details>
<summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/git-commit-horizontal-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/git-commit-horizontal.svg" width="16" height="16" align="absmiddle" alt=""></picture> Commits</strong></summary>
<dl>
<dd>
<br>

Reviewing files that changed from the base of the PR and between 15a99e719e388b6e403b8a69316334386f912d11 and f337af33963eaf9c71cd90a96eb7188b15140216.

</dd>
</dl>
</details>

<details>
<summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner.svg" width="16" height="16" align="absmiddle" alt=""></picture> Files selected for processing: 5</strong></summary>
<dl>
<dd>
<br>

* `.claude/skills/workflow-manual/SKILL.md`
* `.specify/memory/constitution.md`
* `docs/conventions.md`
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


<!-- [left out: 8384 characters of encoded text] -->

<!-- internal state end -->

***

**Review (COMMENTED, on commit `39450c3bec304b2a4377e13205a9360386f82056`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-26T00:15:15Z, https://github.com/tmathura/claude-runway/pull/173#pullrequestreview-6511163019

<!-- ccr-overview-v2 -->

### 🟡 Changes recommended

The manual’s review rules can miss duplicate facts and flag issues that are entirely outside the diff.

<details open>
<summary><strong>2 open issues</strong></summary>

- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-light.png" alt="Low severity" width="62" height="18" align="texttop"></picture> [Require repeated facts or operating steps to appear in changed text](https://github.com/tmathura/claude-runway/pull/173#discussion_r5057836719) · New
- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-light.png" alt="Low severity" width="62" height="18" align="texttop"></picture> [Search the whole folder for fact copies, including non-record text](https://github.com/tmathura/claude-runway/pull/173#discussion_r5057836749) · New
</details>

<details>
<summary><strong>What changed in this PR</strong></summary>

This PR addresses #84 by giving each Spec Kit fact one source and keeping instructions for operating the mod in `docs/operations.md`. It changes the contributor workflow, not the mod itself.

**Changes:**
- Bumps the constitution to `1.4.0` and allows two exceptions: dated records and copies required by Spec Kit skills.
- Updates the spec sweep to replace repeated facts with links and keep required copies current.
- Extends the Step 7 docs check to compare changes against the whole spec folder and adds a text regression test.

| File | Description |
| ---- | ----------- |
| `tests/​workflow-reference.test.mjs` | Checks the scope and reporting instructions for Step 7. |
| `docs/​development.md` | Explains how to replace duplicate facts with links during the spec sweep. |
| `docs/​conventions.md` | Applies the single-source rule to spec folders and directs operating steps to the operations guide. |
| `.specify/​memory/​constitution.md` | Defines the rule and its exceptions and bumps the version. |
| `.claude/​skills/​workflow-manual/​SKILL.md` | Expands Step 7 to flag repeated facts, stale required copies, and misplaced operating steps. |
</details>

<sub>Review effort: Balanced</sub>

***

**Review (COMMENTED, on commit `f337af33963eaf9c71cd90a96eb7188b15140216`)** by `tmathura`, 2026-12-26T00:18:49Z, https://github.com/tmathura/claude-runway/pull/173#pullrequestreview-6511183764

_(empty)_

***

**Review (COMMENTED, on commit `f337af33963eaf9c71cd90a96eb7188b15140216`)** by `tmathura`, 2026-12-26T00:18:51Z, https://github.com/tmathura/claude-runway/pull/173#pullrequestreview-6511183919

_(empty)_

***

**Review (COMMENTED, on commit `f337af33963eaf9c71cd90a96eb7188b15140216`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-26T00:22:55Z, https://github.com/tmathura/claude-runway/pull/173#pullrequestreview-6511203179

<!-- ccr-overview-v2 -->

### 🟡 Changes recommended

The check can miss a stale field limit in tasks.md when only the source limit changes.

<details open>
<summary><strong>1 open issue</strong></summary>

- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-light.png" alt="Low severity" width="62" height="18" align="texttop"></picture> [Detect stale copies when either side changes](https://github.com/tmathura/claude-runway/pull/173#discussion_r5057870678) · New
</details>

<details>
<summary><strong>2 resolved since last review</strong></summary>

- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-light.png" alt="Low severity" width="62" height="18" align="texttop"></picture> [Search the whole folder for fact copies, including non-record text](https://github.com/tmathura/claude-runway/pull/173#discussion_r5057836749)
- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-light.png" alt="Low severity" width="62" height="18" align="texttop"></picture> [Require repeated facts or operating steps to appear in changed text](https://github.com/tmathura/claude-runway/pull/173#discussion_r5057836719)
</details>

<sub>Review effort: Balanced</sub>

***

**Review (COMMENTED, on commit `f337af33963eaf9c71cd90a96eb7188b15140216`)** by `tmathura`, 2026-12-26T00:23:40Z, https://github.com/tmathura/claude-runway/pull/173#pullrequestreview-6511208630

_(empty)_

***

**Review thread on `.claude/skills/workflow-manual/SKILL.md` (resolved, outdated)** by `copilot-pull-request-reviewer`, 2026-12-26T00:15:15Z, https://github.com/tmathura/claude-runway/pull/173#discussion_r5057836719

The reporting rule can flag repeats or operating steps entirely outside the diff, even when a later round is meant to review only the latest fixes. To match #84, require at least one statement of a repeated fact, or the operating step itself, to be in the changed text, while still comparing against the whole folder.

***

**Reply in the thread** by `tmathura`, 2026-12-26T00:18:49Z, https://github.com/tmathura/claude-runway/pull/173#discussion_r5057854863

Fixed. The docs check reports only a repeat or an operating step of the changed text, and still compares it with the whole folder.

***

**Review thread on `docs/development.md` (resolved, outdated)** by `copilot-pull-request-reviewer`, 2026-12-26T00:15:15Z, https://github.com/tmathura/claude-runway/pull/173#discussion_r5057836749

Searching for the old value misses copies that already use the new one, and the file list can skip non-record text in `spec.md` and `research.md`. Search the whole folder for other statements of the fact regardless of their value, and replace non-exempt copies with links.

***

**Reply in the thread** by `tmathura`, 2026-12-26T00:18:51Z, https://github.com/tmathura/claude-runway/pull/173#discussion_r5057854987

Fixed. The sweep now searches every file of the folder for other statements of the fact, with the old or the new value.

***

**Review thread on `.claude/skills/workflow-manual/SKILL.md` line 238 (resolved)** by `copilot-pull-request-reviewer`, 2026-12-26T00:22:55Z, https://github.com/tmathura/claude-runway/pull/173#discussion_r5057870678

If a field limit changes in its source file but the required copy in `tasks.md` is left untouched, the stale copy is outside the changed text and can escape this check. Treat a mismatch as a finding when either the source or the copy changed, while still ignoring pairs that are entirely outside the diff.

***

**Reply in the thread** by `tmathura`, 2026-12-26T00:23:40Z, https://github.com/tmathura/claude-runway/pull/173#discussion_r5057874127

Not changed, because the text covers this case. The changed source is in the changed text and is compared with the whole folder, so the check finds the untouched copy in `tasks.md`. The next sentence then makes "such a copy with an old value" a finding, with no condition that the copy itself changed.
