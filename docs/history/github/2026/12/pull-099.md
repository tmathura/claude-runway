---
kind: "pull"
number: 99
title: "[#62] Print short test output in the ticket workflow"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-24T08:15:58Z"
closed_at: "2026-12-24T08:24:37Z"
merged_at: "2026-12-24T08:24:37Z"
merge_commit: "aa3f70295e553f2430762e88ad1cdc0982eee4a4"
head: "feature/62-short-test-output"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/99"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: null
release_runs: []
---

# PR #99: [#62] Print short test output in the ticket workflow

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-24T08:15:58Z, https://github.com/tmathura/claude-runway/pull/99

## Problem

The ticket workflow runs `npm test` in Step 5 and in each review round. A passing run prints 366 lines (29,112 bytes), and all of it stays in the session's context.

## Change

- `package.json`: a new script `test:short`. It has the same `--import` and the same file lists as `test`, plus Node's own `dot` reporter.
- `.claude/skills/workflow-common/REFERENCE.md`, "Commands": the Test row uses `npm run test:short`. It says to run `npm test` when the short run does not show the cause of a failure, that a skipped test prints a dot too, and to run `npm test` in an older worktree that does not have the script yet. The "Test the hooks" row says to keep all of the output.
- `docs/development.md`, "Ticket workflow", step 5: the same change.

`npm test`, CI and the mod do not change, so this is not a release.

## Testing

Ran locally on Windows with Node 24.21, by Claude:

- `npm run build`, `npm test`, `npm run test:short`, `npm run check-version`, `claude plugin validate plugins/runway` and `claude plugin test plugins/runway`: all passed.
- `npm run test:short` prints 531 bytes with npm's own lines. It prints 355 marks, and `npm test` reports 355 tests (345 passed, 10 skipped).
- `claude plugin test plugins/runway` prints 40 lines (2,842 bytes) for 33 tests. That is short, the command has no shorter form, and a filter could hide a failure, so the workflow keeps all of it.
- A test made to fail in a temporary file, now removed. `npm run test:short` ended with exit 1 and printed, after the marks (the folder is cut here):

```text
Failed tests:

✖ the probe that fails on purpose (1.0115ms)
  AssertionError [ERR_ASSERTION]: two is not three

  2 !== 3

      at TestContext.<anonymous> (file:///.../tests/zz-probe.test.mjs:3:56)
```

- A small sample file outside the repo gave the same three facts on Node 22.18, the oldest version that `engines` allows. A test file that cannot load prints only `'test failed'` on both versions, so the text sends the reader to `npm test`.

CI runs `npm test`, the build and the version check on Linux and Windows.

Not checked:

- `npm run test:short` on Linux or macOS, and the whole suite with it on Node 22.18.
- No automated test keeps the file lists of `test` and `test:short` the same.

## Plan comparison

Claude (in Claude plan mode) and Codex each planned from the issue text alone. The plan of Copilot is missing: both of its calls stopped, because it started a tool that a read-only run does not allow.

**Where they agree.** One new script with Node's own `dot` reporter, the Test row of "Commands", and step 5 of "Ticket workflow". No wrapper, no CI change, no release.

**Where they differ.** For the output of `claude plugin test`, Codex would keep only the totals if a passing run is long. Not taken: a passing run prints 40 lines (2.8 KB), about a tenth of `npm test`. The command has no short form, and a filter could hide a failure or its exit code. So the workflow keeps all of it.

**What the plan review added or changed.** The plan names its planning mode, names both `claude plugin` commands (`validate` and `test`), and has the Constitution Check above.

Plan review: 1 rounds, Codex needs-attention, Copilot needs-attention; exit: no finding changed a requirement or a contract


## Review rounds

Review round (`code-review`, Codex, Copilot): 1 round. Last result: `code-review` approve, Copilot approve, Codex needs-attention with one finding on the wording, which is fixed. The loop ended because no finding changed a requirement or a contract. Rejected findings: none.

PR review: 2 rounds. Copilot: one finding in round 1, which is fixed (an older worktree has no `test:short`), and no open issue in round 2. Its round 2 text names an unpublished concern on whether the test steps reliably run tests, with no detail; rejected: the short run prints 355 marks for the 355 tests of `npm test`, and it ends with exit 1 when a test fails. CodeRabbit: no finding in round 1; not available for the last head (review limit reached). Codex, Copilot and `code-review` approved the fix of round 1.

## State

Nothing is left open.

Closes #62

***

**Comment** by `coderabbitai[bot]`, 2026-12-24T08:16:07Z, https://github.com/tmathura/claude-runway/pull/99#issuecomment-8026245821

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- recent_review_status_start -->

No actionable comments were generated in the recent review.

<!-- recent_review_status_end -->
<strong>Merge Risk:</strong> <strong><picture><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/risk-unassessed-16.svg" width="16" height="16" align="absmiddle" alt=""></picture> Minimal</strong> · up to <code>6f81b</code>

<!-- final_review_risk_start -->
<!-- final_review_risk_label
**Merge Risk:** **⚪ Minimal** · up to `6f81b`
-->
<!-- final_review_risk_coverage:{"sourceCommitId":"6f81b3062196367c68f7370a2538586660f15b27","coveredCommitId":"6f81b3062196367c68f7370a2538586660f15b27","kind":"reviewed"} -->

The ticket workflow gains quieter test output while retaining the same test selection and a full-output fallback. No concrete merge-blocking risk is established.
<!-- final_review_risk_end -->
<!-- walkthrough_start -->

<details>
<summary><strong>Walkthrough</strong></summary>
<dl>
<dd>
<br>

The ticket workflow now runs `npm run test:short` for its initial test command. Contributors can run `npm test` when the short output does not identify a failure. The existing `npm test` command and CI are unchanged.

**Changes: Ticket test workflow**

|Layer / File(s)|Summary|
|:---|:---|
|**Add and document the short test command** <br> `package.json`, `.claude/skills/workflow-common/REFERENCE.md`, `docs/development.md`|`package.json` adds `test:short` with Node’s dot reporter and the existing test files. The workflow documentation uses the command, describes when to run `npm test`, and says to keep all output from the hook tests.|

<!-- change_assessment_start -->






**Estimated code review effort:** 2 (Simple) | ~10 minutes

<!-- change_assessment_commit:"6f81b3062196367c68f7370a2538586660f15b27" -->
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
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Title check | The title "[`#62`] Print short test output in the ticket workflow" matches the main change. The PR adds a test:short script that uses Node's dot reporter, and updates the ticket workflow step 5 and the … |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Linked Issues check | Details from the previous assessment are unavailable. |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Out of Scope Changes check | Details from the previous assessment are unavailable. |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Description Check | Check skipped - CodeRabbit’s high-level summary is enabled. |

<details>
<summary><strong>Full details: Title check</strong></summary>
<dl>
<dd>
<br>

**Explanation**

The title "[`#62`] Print short test output in the ticket workflow" matches the main change. The PR adds a test:short script that uses Node's dot reporter, and updates the ticket workflow step 5 and the Commands table to use it. The title names the primary goal (short test output in the ticket workflow) and includes the linked issue number. It does not cover the fallback guidance to npm test, but that detail is not required in a title.

</dd>
</dl>
</details>

</dd>
</dl>
</details>

<!-- pre_merge_checks_walkthrough_end -->
<!-- tips_start -->



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=99)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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
- **Run ID**: `3e880c72-d610-4f72-a60c-82d950f31c7b`

</dd>
</dl>
</details>

<details>
<summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/git-commit-horizontal-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/git-commit-horizontal.svg" width="16" height="16" align="absmiddle" alt=""></picture> Commits</strong></summary>
<dl>
<dd>
<br>

Reviewing files that changed from the base of the PR and between cd4f4ba04eef70b446e229f7ef13897f27f5baf4 and 6f81b3062196367c68f7370a2538586660f15b27.

</dd>
</dl>
</details>

<details>
<summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner.svg" width="16" height="16" align="absmiddle" alt=""></picture> Files selected for processing: 3</strong></summary>
<dl>
<dd>
<br>

* `.claude/skills/workflow-common/REFERENCE.md`
* `docs/development.md`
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


<!-- [left out: 7824 characters of encoded text] -->

<!-- internal state end -->

***

**Comment** by `tmathura`, 2026-12-24T08:24:25Z, https://github.com/tmathura/claude-runway/pull/99#issuecomment-8026466996

On the unpublished concern in the last Copilot review (whether the test steps reliably run tests): it gives no detail, so nothing was changed. The short run prints 355 marks, and `npm test` reports 355 tests. It ends with exit 1 when a test fails.

CodeRabbit was not available for `7cbd1c4` (review limit reached). It reviewed the head before it, with no finding.

***

**Review (COMMENTED, on commit `6f81b3062196367c68f7370a2538586660f15b27`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-24T08:19:21Z, https://github.com/tmathura/claude-runway/pull/99#pullrequestreview-6493317443

<!-- ccr-overview-v2 -->

### 🟡 Changes recommended

Step 5 can fail without running any tests when a resumed ticket uses an older worktree that lacks `test:short`.

<details open>
<summary><strong>1 open issue</strong></summary>

- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-light.png" alt="Low severity" width="62" height="18" align="texttop"></picture> [Fall back to npm test when the worktree lacks test:short](https://github.com/tmathura/claude-runway/pull/99#discussion_r5043931793) · New
</details>

<details>
<summary><strong>What changed in this PR</strong></summary>

This PR addresses #62 by reducing the test output kept in Claude Code sessions during ticket work and review rounds. CI and the Runway plugin are unchanged.

**Changes:**
- Adds `npm run test:short`, which runs the same suite with Node’s dot reporter.
- Makes the short run the workflow default, with `npm test` for failures that need more detail. Hook tests still keep their full output.

| File | Description |
| ---- | ----------- |
| `package.json` | Adds the short test command without changing `npm test`. |
| `docs/​development.md` | Updates Step 5 to use the short test command. |
| `.claude/​skills/​workflow-common/​REFERENCE.md` | Documents the short output, when to rerun with full output, and what to keep from hook tests. |
</details>

<sub>Review effort: Balanced</sub>

***

**Review (COMMENTED, on commit `7cbd1c485101cc9083f880cdd112d6f57f1c6ccc`)** by `tmathura`, 2026-12-24T08:21:21Z, https://github.com/tmathura/claude-runway/pull/99#pullrequestreview-6493337779

_(empty)_

***

**Review (COMMENTED, on commit `7cbd1c485101cc9083f880cdd112d6f57f1c6ccc`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-24T08:23:52Z, https://github.com/tmathura/claude-runway/pull/99#pullrequestreview-6493367790

<!-- ccr-overview-v2 -->

### 🔵 Needs a closer look

Human review is needed to assess an unpublished concern about whether the documented test procedure reliably runs tests.

**No open issues** 🎉

<details>
<summary><strong>1 resolved since last review</strong></summary>

- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-light.png" alt="Low severity" width="62" height="18" align="texttop"></picture> [Fall back to npm test when the worktree lacks test:short](https://github.com/tmathura/claude-runway/pull/99#discussion_r5043931793)
</details>

<sub>Review effort: Balanced</sub>

***

**Review thread on `.claude/skills/workflow-common/REFERENCE.md` (resolved, outdated)** by `copilot-pull-request-reviewer`, 2026-12-24T08:19:20Z, https://github.com/tmathura/claude-runway/pull/99#discussion_r5043931793

When `workflow-manual` resumes a ticket from `main`, it reads this reference before entering the ticket worktree. If that worktree predates #62, its `package.json` has no `test:short`, so Step 5 can fail with `Missing script: "test:short"` without running any tests. Check the worktree's manifest and use `npm test` when the short script is absent.

***

**Reply in the thread** by `tmathura`, 2026-12-24T08:21:21Z, https://github.com/tmathura/claude-runway/pull/99#discussion_r5043948606

True, and fixed: the Test row now says to run `npm test` in an older worktree whose `package.json` has no `test:short`.
