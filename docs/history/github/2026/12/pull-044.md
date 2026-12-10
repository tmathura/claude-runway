---
kind: "pull"
number: 44
title: "[#39] Use the singular for one find in the export message"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-10T08:57:36Z"
closed_at: "2026-12-10T10:01:13Z"
merged_at: "2026-12-10T10:01:13Z"
merge_commit: "861826331907199005a36d4b05a1b6689eb73ca9"
head: "bugfix/39-singular-one-export-find"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/44"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: null
release_runs: []
---

# PR #44: [#39] Use the singular for one find in the export message

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-10T08:57:36Z, https://github.com/tmathura/claude-runway/pull/44

## Problem

The history export printed "1 new sensitive finds" when it found exactly one (#39).
`scripts/history.mjs` always wrote `${fresh.length} new sensitive finds`. On 2026-12-09 the export
of #35 printed `1 new sensitive finds (1 secret, 0 private): see the --finds file.` #35 fixed the
same mistake on the history index only.

## Change

- `scripts/history.mjs`: the `count(n, one, many)` helper that #35 added inside the index builder
  moves to module level, with the other small helpers. The index builder calls it as before, so
  no built page changes. In the export's `reportFinds`, the local `count(group)` is renamed to
  `byGroup`, and the message starts with
  `count(fresh.length, "new sensitive find", "new sensitive finds")`. The rest of the message is
  the same.
- `tests/history.test.mjs`: the kept-copy test now asserts the whole one-find line in the singular
  and the whole two-find line in the plural, up to `see the --finds file.`. The public-secret test
  also asserts the one-secret line `1 new sensitive find (1 secret, 0 private): see the --finds
  file.`, the issue's own failing case. The first assertion checked the old text; it changes
  because the issue asks for the new text.

## Testing

- `npm ci --include=dev`, `npm run build`: pass.
- `npm test`: 355 tests, 345 pass, 0 fail, 10 skipped.
- `npm run history -- check`: pass (no built page changed).
- `npm run check-version`: matches 0.1.2. `claude plugin validate plugins/runway`: passed.
  `claude plugin test plugins/runway`: 33 tests, 0 fail.

Not checked: a real export with one new find against GitHub (the tests run the export on a
stand-in of GitHub).

## Plan comparison

Plans: Claude, Codex (blind), Copilot (blind).

- **Agree:** all three find the cause at `scripts/history.mjs` line 1695, where the message always writes `new sensitive finds`. All three move the `count(n, one, many)` helper of #35 from inside the index builder (line 1186) to module level, rename the local `count(group)` in `reportFinds` (line 1692) so it does not shadow it, and write the message with `count(fresh.length, "new sensitive find", "new sensitive finds")`. All three change the assertion in the existing kept-copy test (`tests/history.test.mjs` line 820) to the singular; its next line already checks two finds in the plural. All three name the inline `s` suffix as the smaller option and reject it, because it would be a second copy of the rule.
- **Differ:** the name of the local counter (`inGroup`, `countByGroup`, `byGroup`). Codex asks to assert both whole log lines. Copilot also adds a separate test of one pass with two finds and no kept-copy suffix.
- **Taken:** the local counter is `byGroup`. The existing test keeps its two assertions, with the singular on the first; no new test, because that test already gives one find and then two.

## Review rounds

Plan review (Codex, Copilot): 2 rounds, last result approve (Codex), approve (Copilot). Round 1
findings from Codex, both confirmed and applied: match the whole lines, and assert the one-secret
line in the public-secret test.

Review round (`code-review`, Codex, Copilot): 1 round, last result approve (`code-review`),
approve (Codex), approve (Copilot). No rejected findings.

PR review loop (Copilot, CodeRabbit): 1 round, no findings. CodeRabbit was rate-limited once
and reviewed after the wait.

## State

Nothing is left open.

Closes #39

***

**Comment** by `coderabbitai[bot]`, 2026-12-10T08:57:43Z, https://github.com/tmathura/claude-runway/pull/44#issuecomment-7580674472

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

The sensitive-find export message now uses singular wording for a count of one[REDACTED]plural wording for other counts. The shared count helper formats the total, secret,[REDACTED]private counts. Tests check singular[REDACTED]plural find wording.

**Changes: Sensitive-find count wording**

|Layer / File(s)|Summary|
|:---|:---|
|**Shared count helper[REDACTED]export reporting** <br> `scripts/history.mjs`[REDACTED]`tests/history.test.mjs`|The count helper is available among shared helpers[REDACTED]formats the total, secret,[REDACTED]private counts in the export report. Tests expect singular “find” for one[REDACTED]plural “finds” for two.|

<!-- change_assessment_start -->


**Estimated code review effort:** 2 (Simple) | ~5 minutes

<!-- change_assessment_commit:"8d6699519e7537ac0c1fdaf140d6569679b121e2" -->
<!-- change_assessment_priority:{"version":1,"urgency":"p3","manual":false} -->
**Change:** Bug fix · **Severity of issue fixed:** Low
<!-- change_assessment_end -->

</dd>
</dl>
</details>

<!-- walkthrough_end -->
<details>
<summary><strong>Merge Risk:</strong> <strong><picture><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/risk-unassessed-16.svg" width="16" height="16" align="absmiddle" alt=""></picture> Minimal</strong> · up to <code>8d669</code></summary>
<dl>
<dd>
<br>

<!-- final_review_risk_start -->
<!-- final_review_risk_label
**Merge Risk:** **⚪ Minimal** · up to `8d669`
-->
<!-- final_review_risk_coverage:{"sourceCommitId":"8d6699519e7537ac0c1fdaf140d6569679b121e2","coveredCommitId":"8d6699519e7537ac0c1fdaf140d6569679b121e2","kind":"reviewed"} -->

The export message now says "1 new sensitive find" for one find[REDACTED]uses the plural for other counts. No built pages change,[REDACTED]no merge-blocking risk was found.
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
|         Title check        | ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg) | The title "[`#39`] Use the singular for one find in the export message" matches the main change. The PR adds a module-scope count(n, one, many) helper[REDACTED]uses it in the export message so one new f… |
|     Linked Issues check    | ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg) | [`#39`] Requirement: the export message must print the singular for a count of one[REDACTED]the plural for other counts, reusing the `#35` `count` helper if reachable without a copy. At the reviewed head,… |
| Out of Scope Changes check | ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg) | All changed hunks connect to `#39`. The module-level `count` helper move[REDACTED]the `byGroup` rename in `reportFinds` support the singular/plural message. The rename avoids shadowing the helper. The m… |
|      Description Check     | ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg) | Check skipped - CodeRabbit’s high-level summary is enabled.                                                                                                                                               |

<details>
<summary><strong>Full details: Title check</strong></summary>
<dl>
<dd>
<br>

**Explanation**

The title "[`#39`] Use the singular for one find in the export message" matches the main change. The PR adds a module-scope count(n, one, many) helper[REDACTED]uses it in the export message so one new find reads as singular[REDACTED]other counts read as plural. The title names the specific behavior change[REDACTED]the linked issue number. It does not cover the test updates or the group counter rename, which is expected for a short title.

</dd>
</dl>
</details>

<details>
<summary><strong>Full details: Linked Issues check</strong></summary>
<dl>
<dd>
<br>

**Explanation**

[`#39`] Requirement: the export message must print the singular for a count of one[REDACTED]the plural for other counts, reusing the `#35` `count` helper if reachable without a copy. At the reviewed head, `scripts/history.mjs` moves `count(n, one, many)` to module level (line 227). The index builder still calls it. `exportHistory` now writes `${count(fresh.length, "new sensitive find"[REDACTED]"new sensitive finds")}`, so a count of one prints `1 new sensitive find`,[REDACTED]other counts print the plural. No second copy of the rule exists. Only the noun changes. The group counts are kept, now through the renamed `byGroup` helper,[REDACTED]the `--finds` hint is unchanged. The index builder call is unchanged, so built page text is unchanged by this diff. Acceptance: `tests/history.test.mjs` asserts the one-find singular line[REDACTED]the two-find plural line in the kept-copy test. The public-secret test asserts the one-secret line `1 new sensitive find (1 secret, 0 private): see the --finds file.`. The test runs are reported by the author as passing. I did not run them. The real GitHub export is not covered; the tests use a stand-in, which the issue does not require.

</dd>
</dl>
</details>

<details>
<summary><strong>Full details: Out of Scope Changes check</strong></summary>
<dl>
<dd>
<br>

**Explanation**

All changed hunks connect to `#39`. The module-level `count` helper move[REDACTED]the `byGroup` rename in `reportFinds` support the singular/plural message. The rename avoids shadowing the helper. The message edit changes only the noun. The test edits update the assertions for the changed text[REDACTED]add the one-secret assertion that the issue names. No unrelated code, configuration, or built-page change appears in the reviewed diffs for `scripts/history.mjs`[REDACTED]`tests/history.test.mjs`. The PR description also lists version[REDACTED]plugin checks. These are verification steps[REDACTED]do not add code changes. I did not inspect other changed files because the whole-PR summary lists only these two.

</dd>
</dl>
</details>

</dd>
</dl>
</details>

<!-- pre_merge_checks_walkthrough_end -->
<!-- tips_start -->



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=44)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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
- **Run ID**: `0c6bc658-a249-4849-be59-6bccecd622f0`

</dd>
</dl>
</details>

<details>
<summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/git-commit-horizontal-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/git-commit-horizontal.svg" width="16" height="16" align="absmiddle" alt=""></picture> Commits</strong></summary>
<dl>
<dd>
<br>

Reviewing files that changed from the base of the PR and between 9f16ba3a52d4b86e8d57498baf1dd7ff6b16ea5d and 8d6699519e7537ac0c1fdaf140d6569679b121e2.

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


<!-- [left out: 8120 characters of encoded text] -->

<!-- internal state end -->

***

**Comment** by `tmathura`, 2026-12-10T09:52:29Z, https://github.com/tmathura/claude-runway/pull/44#issuecomment-7582041260

@coderabbitai review

***

**Review (COMMENTED, on commit `8d6699519e7537ac0c1fdaf140d6569679b121e2`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-10T08:59:00Z, https://github.com/tmathura/claude-runway/pull/44#pullrequestreview-6276661393

<!-- ccr-overview-v2 -->

### 🟢 Approval recommended

No active review issues remain for the export-message pluralization change.

**No open issues** 🎉

<details>
<summary><strong>What changed in this PR</strong></summary>

Fixes #39 by reusing the history index’s pluralization helper so exports print “1 new sensitive find,” without changing built pages or the rest of the message.

**Changes:**
- Moves the shared count helper to module scope and uses it in export messages.
- Strengthens tests to assert complete singular and plural messages.

| File | Description |
| ---- | ----------- |
| `tests/​history.test.mjs` | Checks complete one-find and two-find messages, including the public-secret case. |
| `scripts/​history.mjs` | Reuses the pluralization helper and renames the local group counter to avoid shadowing. |
</details>

<sub>Review effort: Balanced</sub>
