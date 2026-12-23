---
kind: "pull"
number: 94
title: "[#93] Pause the macOS job in CI"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-23T20:40:47Z"
closed_at: "2026-12-23T20:44:04Z"
merged_at: "2026-12-23T20:44:04Z"
merge_commit: "dde6363e27027a68c2c7b057a14c8e2c177f9e84"
head: "feature/93-pause-macos-ci-job"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/94"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: null
release_runs: []
---

# PR #94: [#93] Pause the macOS job in CI

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-23T20:40:47Z, https://github.com/tmathura/claude-runway/pull/94

## Problem
GitHub often gives the job `CI (macos-latest)` no runner. The job then waits about 15 minutes and is cancelled with "The job was not acquired by Runner of type hosted even after multiple attempts". It is a required check on `main`, so it blocks PRs that have no fault. It happened on 2026-12-22 on #57 (run 51019368987).

## Change
- **`.github/workflows/pull-request-ci.yml`:** `macos-latest` is out of the matrix. CI runs on Ubuntu and Windows.
- **Ruleset on `main`:** `CI (macos-latest)` leaves the required checks when this PR merges. The other rules stay.
- **Texts that said CI runs on macOS:** the constitution (1.2.0 to 1.2.1), `docs/development.md` and the workflow `REFERENCE.md`.
- **`docs/development.md`, "The paused macOS job":** a new section that says how to turn the job on again, and in which order.

The mod must still work on macOS (constitution, Principle IV), and its code and tests for macOS stay. No file under `plugins/runway/` changes, so this is not a release. The constitution goes up as PATCH, because no principle is added, removed or changes meaning.

## Testing
On Windows, `npm run build`, `npm test`, `npm run check-version`, `claude plugin validate plugins/runway` and `claude plugin test plugins/runway` ended with exit 0. CI on this PR ran the two jobs of the new matrix, both passed, and there was no macOS job.

Not checked: macOS. From this change on, CI does not find a defect that shows only on macOS. The steps to turn the job on again were not tried.

## Plan comparison
There is no plan comparison. The owner gave the steps of this change directly, so no blind plans were written.

## Review rounds
Review round (`code-review`, Codex, Copilot): 1 round, last result `code-review` no findings, Codex `approve`, Copilot `approve`. The first Copilot call failed on a tool error and was run once more. Rejected findings: none.
PR review: 1 round. Copilot: no open issues. CodeRabbit: one finding, that the ruleset still required `CI (macos-latest)`. It is confirmed and is done by hand right before the merge. Rejected findings: none.

## State
The macOS job is off until someone turns it on again.

Closes #93

***

**Comment** by `coderabbitai[bot]`, 2026-12-23T20:40:57Z, https://github.com/tmathura/claude-runway/pull/94#issuecomment-8008077856

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<strong>Merge Risk:</strong> <strong><picture><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/risk-normal-16.svg" width="16" height="16" align="absmiddle" alt=""></picture> Moderate</strong> · up to <code>5b1e3</code>

<!-- final_review_risk_start -->
<!-- final_review_risk_label
**Merge Risk:** **🟡 Moderate** · up to `5b1e3`
-->
<!-- final_review_risk_coverage:{"sourceCommitId":"5b1e31e51a5b9087e92156c0e63ad8c207bd1c7d","coveredCommitId":"5b1e31e51a5b9087e92156c0e63ad8c207bd1c7d","kind":"reviewed"} -->

The PR intentionally pauses macOS CI while retaining Ubuntu and Windows checks. The required-check setting may still expect the removed macOS job, which would keep this and subsequent PRs blocked; confirm that setting before merging. macOS-specific regressions will also lose automated coverage until the job is restored.
<!-- final_review_risk_end -->
<!-- walkthrough_start -->

<details>
<summary><strong>Walkthrough</strong></summary>
<dl>
<dd>
<br>

The CI matrix now runs on Ubuntu and Windows, not macOS. Related repository declarations no longer list macOS CI as active. Development documentation describes the steps to restore the macOS job.

**Changes: Paused macOS CI**

|Layer / File(s)|Summary|
|:---|:---|
|**Pause CI and document restoration** <br> `.github/workflows/pull-request-ci.yml`, `.claude/skills/workflow-common/REFERENCE.md`, `.specify/memory/constitution.md`, `docs/development.md`|The workflow matrix and CI declarations now include Ubuntu and Windows, but not macOS. The constitution version and amendment date are updated. Development documentation gives the ordered steps to restore macOS CI.|

<!-- change_assessment_start -->


**Estimated code review effort:** 2 (Simple) | ~10 minutes

<!-- change_assessment_commit:"5b1e31e51a5b9087e92156c0e63ad8c207bd1c7d" -->
<!-- change_assessment_priority:{"version":1,"urgency":"p2","manual":false} -->
**Change:** Other · **Severity of issue fixed:** Medium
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
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Title check | The title "[`#93`] Pause the macOS job in CI" names the main change: the macOS CI job is paused by removing macos-latest from the CI matrix and from main's required checks. It is specific, concise, and … |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Linked Issues check | Issue `#93` is the only direct link. Its coding requirements are met at the reviewed head:<br><br>- Matrix: `.github/workflows/pull-request-ci.yml` sets `os: [ubuntu-latest, windows-latest]`. The `CI (macos-l… |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Out of Scope Changes check | Every changed file maps to `#93`. The workflow matrix change, the docs and constitution text that said CI runs on macOS, and the new re-enablement section all implement the issue. The constitution versi… |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Description Check | Check skipped - CodeRabbit’s high-level summary is enabled. |

<details>
<summary><strong>Full details: Title check</strong></summary>
<dl>
<dd>
<br>

**Explanation**

The title "[`#93`] Pause the macOS job in CI" names the main change: the macOS CI job is paused by removing macos-latest from the CI matrix and from main's required checks. It is specific, concise, and matches the linked issue `#93` and the file changes in the summary.

</dd>
</dl>
</details>

<details>
<summary><strong>Full details: Linked Issues check</strong></summary>
<dl>
<dd>
<br>

**Explanation**

Issue `#93` is the only direct link. Its coding requirements are met at the reviewed head:

- Matrix: `.github/workflows/pull-request-ci.yml` sets `os: [ubuntu-latest, windows-latest]`. The `CI (macos-latest)` job no longer exists. Acceptance criterion 1 is met.
- Docs: `docs/development.md` lists only `CI (ubuntu-latest)` and `CI (windows-latest)` as required for merge (diff hunk at line 65). Acceptance criterion 3 is met for this file.
- New section: `docs/development.md` adds "The paused macOS job" with ordered re-enablement steps. Acceptance criterion 4 is met.
- Constitution and `.claude/skills/workflow-common/REFERENCE.md`: the change summaries report the macOS CI text removed. I did not re-read these files, so this rests on the summary.
- macOS support: the change keeps Principle IV and the macOS code and tests. No test or source file was removed.

Acceptance criterion 2 (the ruleset on `main`) is a GitHub repository setting. It is not a file in the diff. The repository content cannot show whether the ruleset was changed. This is a non-coding item and does not change the coding verdict.

</dd>
</dl>
</details>

<details>
<summary><strong>Full details: Out of Scope Changes check</strong></summary>
<dl>
<dd>
<br>

**Explanation**

Every changed file maps to `#93`. The workflow matrix change, the docs and constitution text that said CI runs on macOS, and the new re-enablement section all implement the issue. The constitution version bump (1.2.0 to 1.2.1) is a consequence of the constitution text change that `#93` requires. No file under `plugins/runway/` changes, and no unrelated code or config is touched. The added comment in the workflow file points to the new docs section and is supporting text for the same change.

</dd>
</dl>
</details>

</dd>
</dl>
</details>

<!-- pre_merge_checks_walkthrough_end -->
<!-- tips_start -->



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=94)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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

<!-- verify_invitation_start -->
<details>
<summary><strong>CodeRabbit Verify</strong></summary>
<dl>
<dd>
<br>

<!-- verify-organization-approval -->
<!-- verify-funding-notice:start -->
Verify needs a billing update. Ask a billing admin to review Agent access. [Open billing](<https://app.coderabbit.ai/settings/billing?orgId=0b20bd7d-0a87-4a0b-9360-a3dc3b53d982&orgProvider=github>)
<!-- verify-funding-notice:end -->

</dd>
</dl>
</details>
<!-- verify_invitation_end -->

<!-- internal state start -->


<!-- [left out: 9320 characters of encoded text] -->

<!-- internal state end -->

***

**Comment** by `tmathura`, 2026-12-23T20:43:58Z, https://github.com/tmathura/claude-runway/pull/94#issuecomment-8008167408

CodeRabbit's finding (remove `CI (macos-latest)` from the ruleset): confirmed. It is a planned step of this ticket. It is done by hand right before the merge, because the check protects `main` until then. No file has to change.

***

**Review (COMMENTED, on commit `5b1e31e51a5b9087e92156c0e63ad8c207bd1c7d`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-23T20:42:52Z, https://github.com/tmathura/claude-runway/pull/94#pullrequestreview-6486671572

<!-- ccr-overview-v2 -->

### 🔵 Needs a closer look

The out-of-band main-branch ruleset change cannot be verified with available tools, requiring maintainer confirmation that CI (macos-latest) is no longer required and all other rules remain unchanged.

**No open issues** 🎉

<details>
<summary><strong>What changed in this PR</strong></summary>

Pauses macOS CI to avoid runner shortages blocking PRs, while retaining macOS support in the mod.

**Changes:**
- Limits CI to Ubuntu and Windows.
- Updates current CI documentation and bumps the constitution to 1.2.1.
- Documents the order for restoring macOS CI and its required check.

| File | Description |
| ---- | ----------- |
| `docs/​development.md` | Updates required checks and documents macOS restoration steps. |
| `.specify/​memory/​constitution.md` | Records the CI pause while retaining macOS support requirements. |
| `.github/​workflows/​pull-request-ci.yml` | Removes macOS from the CI matrix. |
| `.claude/​skills/​workflow-common/​REFERENCE.md` | Updates the documented required CI checks. |
</details>

<sub>Review effort: Balanced</sub>

***

**Review (COMMENTED, on commit `5b1e31e51a5b9087e92156c0e63ad8c207bd1c7d`)** by `coderabbitai[bot]`, 2026-12-23T20:43:29Z, https://github.com/tmathura/claude-runway/pull/94#pullrequestreview-6486681211

<!-- coderabbit-ai-generated:v1 -->

<!-- actionable-findings-layout:v1 -->

## Review comments

#### Inline Comments

<dl><dd>

<details>
<summary>&nbsp;&nbsp;<sub><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-finding-badges-v1/compact-v1/additional-comments-dark.svg" /><source media="(prefers-color-scheme: light)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-finding-badges-v1/compact-v1/additional-comments.svg" /><img width="136" height="16" alt="Additional comments" src="https://storage.googleapis.com/coderabbit_public_assets/review-finding-badges-v1/compact-v1/additional-comments.svg" /></picture></sub> · 1</summary>

<dl><dd>

<ol>
<li><div><code>.github/workflows/pull-request-ci.yml</code>, lines <code>20</code> · <strong>Functional Correctness</strong> · <strong>Minor</strong> · <strong>Quick win</strong></div>
<div>⚠️ <strong>Unverified finding</strong>
The reviewer could not settle this from the code. It is shown as a possible risk, not as a verified issue.</div>
<div><strong>Remove the macOS required check from the active ruleset.</strong></div>
<div>At review time, <code>gh api repos/tmathura/claude-runway/rulesets/27232643</code> still listed <code>CI (macos-latest)</code> as required. This matrix no longer produces that check. The reviewed revision has successful Ubuntu and Windows checks, but no macOS check.</div>
<div>Remove only <code>CI (macos-latest)</code> from the ruleset. Otherwise, this PR and subsequent PRs remain blocked despite passing the remaining CI jobs. Updating the documentation does not change the GitHub setting.</div>
<!-- cr-comment:v1:909c234bfa39c739fc971f87 --></li>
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
- **Run ID**: `db6f449d-9795-4ba4-af8c-b8d986439cbc`

</dd>
</dl>
</details>

<details>
<summary><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/git-commit-horizontal-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/git-commit-horizontal.svg" width="16" height="16" align="absmiddle" alt=""></picture> Commits</summary>
<dl>
<dd>
<br>

Reviewing files that changed from the base of the PR and between 434fa2a2908f528440d34ffc544796351225417b and 5b1e31e51a5b9087e92156c0e63ad8c207bd1c7d.

</dd>
</dl>
</details>

<details>
<summary><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner.svg" width="16" height="16" align="absmiddle" alt=""></picture> Files selected for processing: 4</summary>
<dl>
<dd>
<br>

* `.claude/skills/workflow-common/REFERENCE.md`
* `.github/workflows/pull-request-ci.yml`
* `.specify/memory/constitution.md`
* `docs/development.md`

</dd>
</dl>
</details>

**Included review availability:** This review used your included allowance. Your plan provides up to 1 included review per hour; 0 remain after this review.

</dd>
</dl>
</details>
</h6>

<!-- This is an auto-generated comment by CodeRabbit for review status -->

<!-- coderabbit-review-publication v1 publication=deba6592-89c9-4f84-a76b-aa0f8d373c3c attempt=cdd3df46-8063-48ab-9612-040bc0e42cff batch=1/1 -->
