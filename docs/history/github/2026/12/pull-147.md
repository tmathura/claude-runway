---
kind: "pull"
number: 147
title: "[#123] Make the sensitive-text check fast on long repeated texts"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-25T13:57:34Z"
closed_at: "2026-12-25T14:02:41Z"
merged_at: "2026-12-25T14:02:41Z"
merge_commit: "a0aa12340d50b4baf70fef630d2aa8cac1f43b06"
head: "bugfix/123-speed-up-sensitive-text-check"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/147"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: null
release_runs: []
---

# PR #147: [#123] Make the sensitive-text check fast on long repeated texts

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-25T13:57:34Z, https://github.com/tmathura/claude-runway/pull/147

## Problem

Some patterns in `scripts/history.mjs` were slow on a long text that repeats one short part. One GitHub comment can have 65,536 characters, so one such comment could hold up each `scan`, `check` and `export`.

Each pattern was measured alone, on 88 repeated parts and on 3,136 pairs of parts:

| Pattern | Time for 65,536 characters before |
| --- | --- |
| email address | 18 to 26 seconds, for any part that has only characters of an address (estimated from shorter texts) |
| URL with a password | up to 9 seconds (`.b`; estimated from shorter texts) |
| JWT | about 1 second (`eyJ-`; estimated from shorter texts) |
| all others, also cookies and private keys | fast |

The phone number that the issue names was slow because of the email pattern. The line numbers of 9,000 finds took 0.9 seconds more, because each one was counted from the start of the text.

**The cause:** these three patterns read a run of characters to its end. When the rest did not follow, the search started again at the next character of the same run, and read it to the same end.

## Change

- In the three patterns, the part after the run is now optional. The run is a match by itself, and the search goes on after it. `findSensitive` skips a match that has no such part. A start inside the run would read to the same end and fail for the same reason, so no find is lost.
- The line number of a find is counted on from the find before it.

What the check finds does not change. No other pattern changes. No mod file changes, so this is not a release.

## Testing

- `npm ci --include=dev`, `npm run build`, `npm test` (475 tests, 465 pass, 0 fail, 10 skipped), `npm run check-version`, `claude plugin validate plugins/runway` and `claude plugin test plugins/runway` (33 pass) ended with exit 0. `npm run history -- check` found nothing.
- **Time:** a new test checks 35 repeated parts of 65,536 characters, each through the whole check, with a limit of one second. The slowest one took 25 ms. The test failed on the old code. An existing test of long lines now has its email texts at full length.
- **Same finds:** a new test compares the full results of the old and the new patterns on 30,000 random texts with a fixed seed, 5,195 of them with a find. A wrong pattern, put in for a moment, made it fail. A separate try with 1,200,000 random texts gave the same matches too.
- **Line numbers:** a new test has several finds, two of them on one line and one over some lines.

Not checked: every possible text. The comparison uses random texts from parts that lead to finds.

## Plan comparison

Blind plans by Codex and Copilot CLI, before they saw Claude's plan.

- **Agree:** the cause (a pattern reads the same run again from each character); measure every pattern alone first; change only the slow ones; the old patterns stay in a test that compares both on random texts with a fixed seed; a time test with 65,536 characters for each pattern in a process that can be stopped.
- **Measured by Claude:** the slow patterns are email address (18 to 26 seconds), URL with a password (up to 9 seconds) and JWT (about 1 second for `eyJ-`). Cookies, private keys and phone numbers are fast. The phone number in the issue is slow because of the email pattern.
- **Differ:** Codex suspected the pattern for names that end with `_token`. It takes under 1 ms. Codex also names a simpler option, to skip the email pattern when a text has no `@`. One `@` in the text would make it slow again, so it is not used.
- **Differ:** Copilot CLI wants a bug triage folder and an option of `findSensitive` for the pattern table. The issue asks for Claude plan mode, and the test can compare the patterns directly.
- **Taken from them:** count the line numbers of the finds step by step (Copilot CLI, also in Claude's plan); run the random texts through the whole check too (Codex).
- **From the plan review:** each repeated text goes through the whole check and has one second, the target of the issue (Codex). The comparison covers the full result, with kind, group and line, because a lost secret could hide under an email address (Codex). Rejected: the optional part could skip a later URL (Copilot CLI). When that part does not fit, the match ends before `://`, so the search goes on right there. The test gets this case.

Plan review: 1 round, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

## Review rounds

Review round (`code-review` with the docs check, Codex, Copilot CLI): 1 round, last result: no finding from any of them. Rejected findings: none.

PR review: 1 round, Copilot (GitHub) and CodeRabbit no finding. Rejected findings: none.

## State

Nothing is left open.

Closes #123

***

**Comment** by `coderabbitai[bot]`, 2026-12-25T13:57:46Z, https://github.com/tmathura/claude-runway/pull/147#issuecomment-8068076767

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- recent_review_status_start -->

No actionable comments were generated in the recent review.

<!-- recent_review_status_end -->
<strong>Merge Risk:</strong> <strong><picture><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/risk-normal-16.svg" width="16" height="16" align="absmiddle" alt=""></picture> Moderate</strong> · up to <code>75a4c</code>

<!-- final_review_risk_start -->
<!-- final_review_risk_label
**Merge Risk:** **🟡 Moderate** · up to `75a4c`
-->
<!-- final_review_risk_coverage:{"sourceCommitId":"75a4cfe29e749a789b65de22ebd9fc9840f7365b","coveredCommitId":"75a4cfe29e749a789b65de22ebd9fc9840f7365b","kind":"reviewed"} -->

The change speeds up sensitive-text scanning, with targeted tests and no established defect. Because it changes how JWTs and password-bearing URLs are detected, missed sensitive findings remain a consequential possibility, warranting moderate exposure under the mergeability policy.
<!-- final_review_risk_end -->
<!-- walkthrough_start -->

<details>
<summary><strong>Walkthrough</strong></summary>
<dl>
<dd>
<br>

Selected sensitive-text patterns now avoid re-reading long repeated runs. The finder skips incomplete matches and calculates finding line numbers from the prior finding. Tests cover long repeated inputs, compare pattern results, and check line numbers.

**Changes: Sensitive-text scanning**

|Layer / File(s)|Summary|
|:---|:---|
|**Sensitive-text matching and result tracking** <br> `scripts/history.mjs`, `tests/history.test.mjs`|JWT, password-URL, and email patterns allow partial matches that `findSensitive` skips. Finding line numbers advance from the previous result. Tests cover long repeated inputs, compare match results, and verify line numbers.|

<!-- change_assessment_start -->


**Estimated code review effort:** 3 (Moderate) | ~20 minutes

<!-- change_assessment_commit:"75a4cfe29e749a789b65de22ebd9fc9840f7365b" -->
<!-- change_assessment_priority:{"version":1,"urgency":"p2","manual":false} -->
**Change:** Bug fix · **Severity of issue fixed:** Medium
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
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Title check | The title "[`#123`] Make the sensitive-text check fast on long repeated texts" matches the main change. The PR makes the trailing parts of the email, password-URL, and JWT patterns optional, and findSen… |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Linked Issues check | Details from the previous assessment are unavailable. |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Out of Scope Changes check | Details from the previous assessment are unavailable. |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Description Check | Check skipped - CodeRabbit’s high-level summary is enabled. |

<details>
<summary><strong>Full details: Title check</strong></summary>
<dl>
<dd>
<br>

**Explanation**

The title "[`#123`] Make the sensitive-text check fast on long repeated texts" matches the main change. The PR makes the trailing parts of the email, password-URL, and JWT patterns optional, and findSensitive skips matches without those parts, so checks on long repeated texts run faster. The linked issue `#123` asks for the same speed-up on 65,536-character repeated texts, and the tests cover that case. The title names the issue number and the main goal, and it does not list files.

</dd>
</dl>
</details>

</dd>
</dl>
</details>

<!-- pre_merge_checks_walkthrough_end -->
<!-- tips_start -->



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=147)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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
- **Run ID**: `42cf5293-0734-48e2-a89b-99b8a821bf98`

</dd>
</dl>
</details>

<details>
<summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/git-commit-horizontal-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/git-commit-horizontal.svg" width="16" height="16" align="absmiddle" alt=""></picture> Commits</strong></summary>
<dl>
<dd>
<br>

Reviewing files that changed from the base of the PR and between 8cbb5c7f54a020144ad6861527be76a640e9ac48 and 75a4cfe29e749a789b65de22ebd9fc9840f7365b.

</dd>
</dl>
</details>

<details>
<summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner.svg" width="16" height="16" align="absmiddle" alt=""></picture> Files selected for processing: 2</strong></summary>
<dl>
<dd>
<br>

* `scripts/history.mjs`
* `tests/history.test.mjs`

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


<!-- [left out: 8852 characters of encoded text] -->

<!-- internal state end -->

***

**Review (COMMENTED, on commit `75a4cfe29e749a789b65de22ebd9fc9840f7365b`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-25T14:00:27Z, https://github.com/tmathura/claude-runway/pull/147#pullrequestreview-6508262950

<!-- ccr-overview-v2 -->

### 🟢 Approval recommended

The review identifies no active issues with the history sensitive-text scanner performance changes.

**No open issues** 🎉

<details>
<summary><strong>What changed in this PR</strong></summary>

Improves the history sensitive-text scanner’s performance on long repeated inputs, addressing #123 while preserving existing detection behavior.

**Changes:**
- Optimizes email, password-bearing URL and JWT patterns, plus incremental line counting.
- Adds performance, detection-equivalence and line-number regression tests.

| File | Description |
| ---- | ----------- |
| `tests/​history.test.mjs` | Adds regression tests and expands long-input coverage. |
| `scripts/​history.mjs` | Avoids repeated scanning of character runs and improves line counting. |
</details>

<sub>Review effort: Balanced</sub>
