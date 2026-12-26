---
kind: "pull"
number: 209
title: "[#208] Keep the Node types at the minimum Node version"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-26T18:11:00Z"
closed_at: "2026-12-26T18:13:39Z"
merged_at: "2026-12-26T18:13:39Z"
merge_commit: "425af2353f0278d81c09e19517f3aabf8bef9a9e"
head: "feature/208-keep-node-types-at-minimum"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/209"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: null
release_runs: []
---

# PR #209: [#208] Keep the Node types at the minimum Node version

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-26T18:11:00Z, https://github.com/tmathura/claude-runway/pull/209

## Problem

The mod and its scripts support Node 22.18 and later, and CI runs on Node 22 only. But `@types/node` was at 26.6.12, so the type check accepted an API that Node 22 does not have. It was at version 26 from the first commit of the band (#1), and PR #55 raised it again on 2026-12-26 by mistake.

## Change

- `@types/node` goes from 26.6.12 to 22.20.8, the newest 22.x version, in `package.json` and `package-lock.json`. Its dependency `undici-types` goes from 8.9.0 to 6.21.0 with it.
- `engines`, CI, Dependabot and the mod do not change. No mod file changes, so this is not a release.
- #207 decides in April 2027 whether to raise the minimum Node version. Until then, a Dependabot PR for a new major version of `@types/node` is closed with a link to it.

## Testing

- After a clean `npm ci`, `npm ls @types/node` shows 22.20.8, and `npm run build` passes.
- `npm test` (626 tests: 619 pass, 7 skipped), `npm run check-version`, `claude plugin validate plugins/runway` and `claude plugin test plugins/runway` (175 pass) ended with exit 0.
- A probe file that imports `Utf8Stream` from `node:fs`, which Node 22 does not have, passes the type check with the types of version 26 and fails with version 22.20.8. The probe is not in the repo.

Not checked: a run on exactly Node 22.18.0. CI runs on the newest Node 22.

## Plan comparison

Codex and Copilot CLI each wrote a plan from the task alone, before they saw Claude's plan.

- **Agreed:** change only `package.json` and `package-lock.json`, with `npm install` and a range that stays in 22.x; leave `engines`, CI and Dependabot as they are; prove it with the build, the tests and the version check.
- **Different:** Codex also asks for a test run on exactly Node 22.18.0, because the 22.x types can hold an API that came after 22.18. Not taken: CI runs on the newest Node 22 today, and this ticket does not change that. It is a known limit.
- **Added by the plan review:** a clean `npm ci`, `npm ls @types/node` and a look at the diff before the commit.

Plan review: 1 round, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

## Review rounds

Review round (`code-review`, Codex, Copilot CLI): 1 round, last result: `code-review` approve, Codex approve, Copilot CLI approve, docs check approve. The loop ended because every reviewer approves.
- Round 1: every reviewer approves; 0 fixed, 0 rejected.

PR review: 1 round, no findings (Copilot (GitHub), CodeRabbit). The last online review that closed the loop: Copilot (GitHub), on 3f330ad.
- Round 1: Copilot (GitHub) approve, CodeRabbit approve; 0 fixed, 0 rejected.

## State

Known limit: the 22.x types can hold an API that came after Node 22.18.

Closes #208

***

**Comment** by `coderabbitai[bot]`, 2026-12-26T18:11:10Z, https://github.com/tmathura/claude-runway/pull/209#issuecomment-8099869778

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- recent_review_status_start -->

No actionable comments were generated in the recent review.

<!-- recent_review_status_end -->
<strong>Merge Risk:</strong> <strong><picture><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/risk-unassessed-16.svg" width="16" height="16" align="absmiddle" alt=""></picture> Minimal</strong> · up to <code>3f330</code> · assessed changes only

<!-- final_review_risk_start -->
<!-- final_review_risk_label
**Merge Risk:** **⚪ Minimal** · up to `3f330`
-->
<!-- final_review_risk_coverage:{"sourceCommitId":"3f330ad95a77146d0106dd454995f456814e63e6","coveredCommitId":"3f330ad95a77146d0106dd454995f456814e63e6","kind":"reviewed","pathFiltersExcludedFiles":true} -->

Path filters excluded changed files. This rating applies only to the assessed changes.
<!-- final_review_risk_end -->
<!-- walkthrough_start -->

<details>
<summary><strong>Walkthrough</strong></summary>
<dl>
<dd>
<br>

The `@types/node` development dependency range changes from `^26.6.12` to `^22.20.8`. The pull request description reports that the lockfile dependency versions and validation results also changed.

**Changes: Node type definitions**

|Layer / File(s)|Summary|
|:---|:---|
|**Set the Node types version range** <br> `package.json`|The `@types/node` development dependency range changes to `^22.20.8`, within the Node 22 major version. The pull request description reports that `undici-types` also changes in the lockfile.|

<!-- change_assessment_start -->


**Estimated code review effort:** 2 (Simple) | ~8 minutes

<!-- change_assessment_commit:"3f330ad95a77146d0106dd454995f456814e63e6" -->
<!-- change_assessment_priority:{"version":1,"urgency":"p2","manual":false} -->
**Change:** Bug fix · **Severity of issue fixed:** Medium
<!-- change_assessment_end -->

</dd>
</dl>
</details>

<!-- walkthrough_end -->
<!-- pre_merge_checks_walkthrough_start -->

<details>
<summary><strong>Pre-merge checks: <sup><picture><img src="https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-counter-passed-14-v2.svg" width="14" height="14" align="middle" alt="Passed" title="Passed"></picture></sup> 2 · <sup><picture><img src="https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-counter-inconclusive-14-v2.svg" width="14" height="14" align="middle" alt="Inconclusive" title="Inconclusive"></picture></sup> 2</strong></summary>
<dl>
<dd>
<br>

<strong><sup><picture><img src="https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-counter-failed-14-v2.svg" width="14" height="14" align="middle" alt="Failed" title="Failed"></picture></sup> Failed checks: 2 inconclusive</strong>

| Check | Details |
| :- | :- |
| ![Inconclusive](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-inconclusive.svg)&nbsp;Linked Issues check | Details from the previous assessment are unavailable. |
| ![Inconclusive](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-inconclusive.svg)&nbsp;Out of Scope Changes check | Details from the previous assessment are unavailable. |

<details>
<summary><strong><sup><picture><img src="https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-counter-passed-14-v2.svg" width="14" height="14" align="middle" alt="Passed" title="Passed"></picture></sup> Passed checks: 2 passed</strong></summary>
<dl>
<dd>
<br>

| Check | Explanation |
| :- | :- |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Title check | The title names the main change: keeping the Node types at the project's minimum Node version. The raw summary says the `@types/node` range moves from ^26.6.12 to ^22.20.8, and the objectives say the ai… |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Description Check | Check skipped - CodeRabbit’s high-level summary is enabled. |

<details>
<summary><strong>Full details: Title check</strong></summary>
<dl>
<dd>
<br>

**Explanation**

The title names the main change: keeping the Node types at the project's minimum Node version. The raw summary says the `@types/node` range moves from ^26.6.12 to ^22.20.8, and the objectives say the aim is to align type checking with the Node 22 minimum. The title also carries the issue number `#208`, which matches the linked issue.

</dd>
</dl>
</details>

</dd>
</dl>
</details>

</dd>
</dl>
</details>

<!-- pre_merge_checks_walkthrough_end -->
<!-- tips_start -->



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=209)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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
- **Run ID**: `20f5a16a-8f8b-460c-9f8f-c4277895c13f`

</dd>
</dl>
</details>

<details>
<summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/git-commit-horizontal-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/git-commit-horizontal.svg" width="16" height="16" align="absmiddle" alt=""></picture> Commits</strong></summary>
<dl>
<dd>
<br>

Reviewing files that changed from the base of the PR and between 8b89defc647fa8258ab323b8608db7eb5db8762e and 3f330ad95a77146d0106dd454995f456814e63e6.

</dd>
</dl>
</details>

<details>
<summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-minus-corner-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-minus-corner.svg" width="16" height="16" align="absmiddle" alt=""></picture> Files ignored due to path filters: 1</strong></summary>
<dl>
<dd>
<br>

* `package-lock.json` is excluded by `!**/package-lock.json`

</dd>
</dl>
</details>

<details>
<summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner.svg" width="16" height="16" align="absmiddle" alt=""></picture> Files selected for processing: 1</strong></summary>
<dl>
<dd>
<br>

* `package.json`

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


<!-- [left out: 4960 characters of encoded text] -->

<!-- internal state end -->

***

**Review (COMMENTED, on commit `3f330ad95a77146d0106dd454995f456814e63e6`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-26T18:12:43Z, https://github.com/tmathura/claude-runway/pull/209#pullrequestreview-6516260369

<!-- ccr-overview-v2 -->

### 🟢 Approval recommended

No active review issues block the Node 22 type-alignment change.

**No open issues** 🎉

<details>
<summary><strong>What changed in this PR</strong></summary>

Aligns Node types with the supported Node 22 major version, addressing #208 without changing runtime requirements or mod behavior.

**Changes:**
- Changes `@types/node` from 26.6.12 to 22.20.8, keeping updates within 22.x.
- Updates its transitive dependency, `undici-types`, to 6.21.0.
- Leaves engines, CI, Dependabot, and the mod version unchanged.

| File | Description |
| ---- | ----------- |
| `package.json` | Restricts Node types to the 22.x range. |
| `package-lock.json` | Locks the matching Node and Undici type versions. |
</details>

<sub>Review effort: Balanced</sub>
