---
kind: "pull"
number: 38
title: "[#35] Use the singular for a count of one on the history index"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-09T20:06:32Z"
closed_at: "2026-12-09T20:28:27Z"
merged_at: "2026-12-09T20:28:27Z"
merge_commit: "2e650a75e7320f38161200ab1f9f123718bc68df"
head: "bugfix/35-singular-count-history-pages"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/38"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: null
release_runs: []
---

# PR #38: [#35] Use the singular for a count of one on the history index

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-09T20:06:32Z, https://github.com/tmathura/claude-runway/pull/38

## Problem

The history index wrote "1 merged changes" for a month with one merged change (#35).

- `scripts/history.mjs` put each count of the month line before a fixed plural noun: `merged changes`, `release runs` and `raw copies`.
- `tests/history.test.mjs` line 717 asserted the wrong text, `1 merged changes, 0 release runs`.
- Failing case: the export of #32 built the line `- [2026-12](2026/12/README.md): 1 merged changes, 0 release runs`. CodeRabbit reported it on export PR #34, and that export was stopped, so the history of #32 is not in the repo yet.

## Change

Only a repo script and its tests change. No contract, schema, CLI flag or infrastructure changes. It is not a release: no file under `plugins/runway/` changes.

- `scripts/history.mjs`: a private one-line helper `count(n, one, many)` next to the month lines of the index. The three counts use it, so a count of one gives `1 merged change`, `1 release run` and `1 raw copy`, and every other count keeps the plural. The text `no merged change`, the links and the rest of the page stay as they are. No built page is edited by hand; the next export rebuilds them.
- `tests/history.test.mjs`:
  - line 717 expects `1 merged change, 0 release runs; [21 raw copies]`;
  - a new test with one month that has two of each (`2 merged changes, 2 release runs; [2 raw copies]`) and one month that has one of each (`1 merged change, 1 release run; [1 raw copy]`). It asserts the whole line, with the links and the punctuation;
  - a new test for a month with a release run and no merged change: `0 merged changes, 1 release run`. The fixture reaches that state with the private term `main`, which hides the base branch of the PR;
  - index assertions in three existing tests: a deleted run table (`1 merged change, 0 release runs`), a month with a merge and a run but no raw copy (the whole line ends after `1 release run`), and a month whose only raw copy is gone (`no merged change; [1 raw copy]`).

Left as it is: the export's console line `<n> new sensitive finds` (`scripts/history.mjs` line 1695). It is not a page, and the issue says to change no other text.

## Testing

Ran locally in the worktree, on Windows, after the change:

- `npm ci --include=dev`: installed, 0 vulnerabilities.
- `npm run build`: passed.
- `npm test`: 355 tests, 345 pass, 0 fail, 10 skipped (9 need POSIX file modes, 1 runs only in CI). The history file alone: 65 pass.
- `npm run check-version`: all version metadata matches 0.1.2.
- `npm run history -- check`: passed.
- `claude plugin validate plugins/runway`: passed.
- `claude plugin test plugins/runway`: 33 pass, 0 fail.

CI runs the same tests on Windows, macOS and Linux.

Not checked: that the next history export writes the history of #32 and of #35 with the new wording. That export runs after the merge.

## Plan comparison

Codex and Copilot each wrote a plan from the issue text alone. Claude planned at the same time. The first Codex call stopped on a usage limit of its account; its one retry, after the limit ended, gave the plan.

**Where the three plans agree**

- Root cause: the month line of the history index in `scripts/history.mjs` (lines 1188 to 1192) puts each count before a fixed plural noun.
- Fix: one small helper that takes the count and both word forms, and gives the singular for a count of one. It is used for the three counts on that line. The branch `no merged change` and the rest of the page stay as they are.
- Simpler option: three inline ternaries. All three plans keep the helper, because it states the rule once.
- Tests: line 717 of `tests/history.test.mjs` expects `1 merged change, 0 release runs`, and a new test has one month with a count of one and one with a count of two, for each of the three nouns.
- No built page is edited by hand, and it is not a release.

**Where they differ**

- Copilot also offers a month with 0 merged changes and 1 release run. Claude first left it out, because a release run entry stays in the month of its merge. The plan review (round 2) showed that such a month can occur, so the plan tests it.
- Claude names the log line `new sensitive finds` (line 1694) as left alone, because it is not a page. The blind plans do not mention it.

**Taken from the blind plans and the plan review**

- From Codex: the tests assert the whole index line of a month, so they also check the link text and the punctuation.
- From the plan review (Codex and Copilot, 5 rounds): assert the index line in the existing tests of a deleted run table (`1 merged change, 0 release runs`), of a month with a merge and a run but no raw copy, and of a month whose only raw copy is gone (`no merged change; [1 raw copy]`).
- Rejected in the plan review (Codex): a test that a month with no merged change and only a deleted run keeps its link (line 1189 decides the link, and this change leaves it as it is); a deleted run added to the fixture with 0 merged changes and 1 live run (the helper takes one number for both the count and the noun, and the deleted-run test already shows `0 release runs`).

## Review rounds

Review round (`code-review`, Codex, Copilot): 1 round, last result: Codex approve, Copilot approve, `code-review` approve (no bug; its three points were rejected). Rejected findings:

- `code-review`: the index count leaves out release runs that are gone, but the month page still lists them: `main` does the same, the deleted-run test says a gone run no longer counts, and the issue asks only for the wording of the counts.
- `code-review`: the export log line still writes `1 new sensitive finds`: it is a console line and not a page, and the issue says to change no other text; it gets its own ticket after the merge.
- `code-review`: the zero-count test builds its month through the private term `main` and should use a PR with another base branch: a PR merged into another branch gets no run entry either (tried: the month shows no merged change), so the private term is the one known way to make this state.

PR review: 1 round, done on head `b8ffdbc` (Copilot: approval recommended, no findings; CodeRabbit: no actionable comments). Rejected findings: none.

## State

The change is done and reviewed locally. Left open: the console line `<n> new sensitive finds` keeps the plural for one find; it gets its own ticket after the merge. The next history export writes the history of #32 and of this ticket.

Closes #35

***

**Comment** by `coderabbitai[bot]`, 2026-12-09T20:09:15Z, https://github.com/tmathura/claude-runway/pull/38#issuecomment-7564250007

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

The monthly history index now uses singular or plural labels for merged-change, release-run, and raw-copy counts. Tests cover count variations, including months with no merged changes and raw copies marked gone.

**Changes: Monthly history index**

|Layer / File(s)|Summary|
|:---|:---|
|**Format and verify monthly counts** <br> `scripts/history.mjs`, `tests/history.test.mjs`|Monthly counts use singular labels for one and plural labels otherwise. Raw-copy counts appear in parentheses after their links. Tests cover singular, plural, zero, and gone-item cases.|

<!-- change_assessment_start -->


**Estimated code review effort:** 2 (Simple) | ~8 minutes

<!-- change_assessment_commit:"b8ffdbc80739e44c21893f30df0f11e704d380f1" -->
<!-- change_assessment_priority:{"version":1,"urgency":"p3","manual":false} -->
**Change:** Bug fix · **Severity of issue fixed:** Low
<!-- change_assessment_end -->

</dd>
</dl>
</details>

<!-- walkthrough_end -->
<details>
<summary><strong>Merge Risk:</strong> <strong><picture><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/risk-unassessed-16.svg" width="16" height="16" align="absmiddle" alt=""></picture> Minimal</strong> · up to <code>b8ffd</code></summary>
<dl>
<dd>
<br>

<!-- final_review_risk_start -->
<!-- final_review_risk_label
**Merge Risk:** **⚪ Minimal** · up to `b8ffd`
-->
<!-- final_review_risk_coverage:{"sourceCommitId":"b8ffdbc80739e44c21893f30df0f11e704d380f1","coveredCommitId":"b8ffdbc80739e44c21893f30df0f11e704d380f1","kind":"reviewed"} -->

This changes only the singular and plural wording of counts on the history index. It does not alter layout, links, or other behavior. It is ready to merge.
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
|         Title check        | ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg) | The title names the main change: singular wording for a count of one on the history index. The raw summary and PR objectives confirm that scripts/history.mjs now uses singular nouns for counts of one … |
|     Linked Issues check    | ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg) | [`#35`] Directly linked issue `#35` has three coding requirements. (1) Singular wording for a count of one: scripts/history.mjs line 1183 adds `count(n, one, many)`. Lines 1188 to 1192 use it for merged c… |
| Out of Scope Changes check | ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg) | The reviewed diff changes only scripts/history.mjs (the month-line count wording, one helper, three call sites) and tests/history.test.mjs (assertions and new tests). The PR description and the PR sum… |
|      Description Check     | ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg) | Check skipped - CodeRabbit’s high-level summary is enabled.                                                                                                                                               |

<details>
<summary><strong>Full details: Title check</strong></summary>
<dl>
<dd>
<br>

**Explanation**

The title names the main change: singular wording for a count of one on the history index. The raw summary and PR objectives confirm that scripts/history.mjs now uses singular nouns for counts of one (1 merged change, 1 release run, 1 raw copy), with plural wording for other counts, and that tests cover these cases. The title is specific and matches the changeset. It carries an issue tag, [`#35`], which is acceptable.

</dd>
</dl>
</details>

<details>
<summary><strong>Full details: Linked Issues check</strong></summary>
<dl>
<dd>
<br>

**Explanation**

[`#35`] Directly linked issue `#35` has three coding requirements. (1) Singular wording for a count of one: scripts/history.mjs line 1183 adds `count(n, one, many)`. Lines 1188 to 1192 use it for merged changes, release runs and raw copies, so a count of one gives `1 merged change`, `1 release run` and `1 raw copy`. (2) Plural for zero and for two or more: the helper uses the plural whenever `n !== 1`, so `0 merged changes` and `2 raw copies` are produced. (3) Tests: line 717 of tests/history.test.mjs now expects `1 merged change, 0 release runs; [21 raw copies]`. A new test covers one month with two of each and one month with one of each, and asserts the whole index line. A new test covers zero merged changes with one release run. Index assertions are added in existing tests for the deleted-run case, the merge-without-raw-copy case and the raw-copy-only case. The `no merged change` branch and the link logic are unchanged, and no built page is edited by hand. The diff confirms these changes at the reviewed head. The author reports that npm test, npm run build and npm run history -- check passed. I did not rerun them. The export of `#32` and `#35` happens after merge and is not checked, as the PR states. That item is non-coding.

</dd>
</dl>
</details>

<details>
<summary><strong>Full details: Out of Scope Changes check</strong></summary>
<dl>
<dd>
<br>

**Explanation**

The reviewed diff changes only scripts/history.mjs (the month-line count wording, one helper, three call sites) and tests/history.test.mjs (assertions and new tests). The PR description and the PR summary state that no plugin, contract, schema, CLI or infrastructure file changes and that no generated page is edited. All changes trace to the wording requirement of `#35` or to the tests that verify it. The export console line `new sensitive finds` is left unchanged, as `#35` requires. The test change that uses the private term `main` in a fixture is test setup for the zero-merged-change case, not a product change. I did not list every file in the PR, so the file-scope statement relies on the PR description and summary for files outside the two diffed paths.

</dd>
</dl>
</details>

</dd>
</dl>
</details>

<!-- pre_merge_checks_walkthrough_end -->
<!-- tips_start -->



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=38)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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
- **Run ID**: `aaab4192-f68f-42f5-acc7-ad9997f86ba2`

</dd>
</dl>
</details>

<details>
<summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/git-commit-horizontal-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/git-commit-horizontal.svg" width="16" height="16" align="absmiddle" alt=""></picture> Commits</strong></summary>
<dl>
<dd>
<br>

Reviewing files that changed from the base of the PR and between f0eae5b840512256a997b1c4ba66b6c06057fb9b and b8ffdbc80739e44c21893f30df0f11e704d380f1.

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


<!-- [left out: 8780 characters of encoded text] -->

<!-- internal state end -->

***

**Review (COMMENTED, on commit `b8ffdbc80739e44c21893f30df0f11e704d380f1`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-09T20:08:12Z, https://github.com/tmathura/claude-runway/pull/38#pullrequestreview-6268270079

<!-- ccr-overview-v2 -->

### 🟢 Approval recommended

No active review issues remain for the history-index count-wording change.

**No open issues** 🎉

<details>
<summary><strong>What changed in this PR</strong></summary>

Fixes #35 by using singular nouns for counts of one in the generated history index, without changing page layout or other text.

**Changes:**
- Adds a shared helper for merged-change, release-run and raw-copy counts.
- Updates tests to cover singular, plural, zero-count and missing-record cases.

| File | Description |
| ---- | ----------- |
| `tests/​history.test.mjs` | Verifies count wording, links and punctuation. |
| `scripts/​history.mjs` | Selects singular or plural wording for index counts. |
</details>

<sub>Review effort: Balanced</sub>
