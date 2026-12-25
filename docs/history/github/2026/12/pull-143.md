---
kind: "pull"
number: 143
title: "[#59] Count a CodeRabbit review that is carried forward"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-25T12:54:27Z"
closed_at: "2026-12-25T12:56:48Z"
merged_at: "2026-12-25T12:56:47Z"
merge_commit: "a8d33bc2b75d367bb59dde52651d7eba67d67b0d"
head: "bugfix/59-count-carried-forward-coderabbit-review"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/143"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: null
release_runs: []
---

# PR #143: [#59] Count a CodeRabbit review that is carried forward

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-25T12:54:27Z, https://github.com/tmathura/claude-runway/pull/143

## Problem

When a push changes no file, CodeRabbit ends its check run with "Result: Success - Prior review carried forward" and posts no review. `poll-reviews.mjs` counted a check run only when its summary starts with "Result: Success - Review completed". On PR #56 (head 001a753) the poll waited 30 minutes and ended with exit 1. A full review by hand ended the wait, and it used one of the few reviews per hour.

## Change

- **`poll-reviews.mjs`** counts the carried-forward text too. All other conditions stay: the app, the name, `completed`, `success`, nothing "Currently processing", and no words of a pause or a limit.
- **`reviewers/coderabbit.md`,** "Nothing left", names the case. The issue asked for it in `REFERENCE.md`, but #67 moved that list into this file. The text also says that an open finding of the earlier review stays open.

No mod file changes, so this is not a release.

## Testing

- `npm ci --include=dev`, `npm run build`, `npm test` (448 tests, 438 pass, 0 fail, 10 skipped), `npm run check-version`, `claude plugin validate plugins/runway` and `claude plugin test plugins/runway` (33 pass) ended with exit 0.
- A test runs the poll with the real summary of the check run on head 001a753, and gets exit 0. It failed before the change ("still pending: coderabbit").
- Three tests check that the new text does not count with a paused title, a rate-limit text or a failed run.

Not checked: the poll on a new push that changes no file.

## Plan comparison

Blind plans by Codex and Copilot CLI, before they saw Claude's plan.

- **Agree:** the root cause; one more text in the pattern of the check run, with all other conditions as they are; tests for the new text and for a paused or limited run with it.
- **Differ:** Codex and Copilot CLI also name the case in `REFERENCE.md`, as the issue says. #67 moved the clean results of CodeRabbit to `reviewers/coderabbit.md`, and `REFERENCE.md` lists none of them now. So the text goes only into that file.
- **Taken from them:** nothing new; the plans are the same in the main points.

Plan review: 1 round, Codex approve, Copilot CLI approve; exit: every reviewer says approve

## Review rounds

Review round (`code-review`, Codex, Copilot CLI): 1 round, last result: `code-review` no finding, Codex approve, Copilot CLI approve. Rejected findings: none.

PR review: 1 round, Copilot (GitHub) no finding; CodeRabbit: not available (rate limited). Rejected findings: none.

## State

Nothing is left open.

Closes #59

***

**Comment** by `coderabbitai[bot]`, 2026-12-25T12:54:35Z, https://github.com/tmathura/claude-runway/pull/143#issuecomment-8066807409

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- This is an auto-generated comment: rate limited by coderabbit.ai -->

> [!WARNING]
> ## Review limit reached
> 
> You've used all free OSS reviews for now. Wait for the free limit to reset to keep reviewing this public repository.
> 
> **Next included review available in 43 minutes.**
> 
> [Check out review usage here](https://app.coderabbit.ai/dashboard/review-capacity?orgId=0b20bd7d-0a87-4a0b-9360-a3dc3b53d982).
> 
> <details>
> <summary><strong>View limit details</strong></summary>
> <dl>
> <dd>
> <br>
> 
> **Limit details:** You’ve used the included review currently available.
> 
> [Learn how review limits work](https://docs.coderabbit.ai/management/rate-limits).
> 
> **Review configuration:**
> 
> <details>
> <summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/cog-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/cog.svg" width="16" height="16" align="absmiddle" alt=""></picture> Run configuration</strong></summary>
> <dl>
> <dd>
> <br>
> 
> - **Source mode**: Auto
> - **Repository**: Unavailable
> - **Branch**: Unavailable
> - **File**: No configuration file from this repository applied
> - **Commit**: Unavailable
> - **Layers**: Organization UI
> - **Review profile**: CHILL
> - **Plan**: Advanced
> - **Run ID**: `7c1e1770-301b-4654-87ed-6e9b062189a4`
> 
> </dd>
> </dl>
> </details>
> 
> <details>
> <summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/git-commit-horizontal-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/git-commit-horizontal.svg" width="16" height="16" align="absmiddle" alt=""></picture> Commits</strong></summary>
> <dl>
> <dd>
> <br>
> 
> Reviewing files that changed from the base of the PR and between 8b19e5c604c33528bdf4eec69ca0d447fc7ce6d3 and 2b0935c0187c9e88a058b65df5d0a55c8fbe814d.
> 
> </dd>
> </dl>
> </details>
> 
> <details>
> <summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner.svg" width="16" height="16" align="absmiddle" alt=""></picture> Files selected for processing: 3</strong></summary>
> <dl>
> <dd>
> <br>
> 
> * `.claude/skills/workflow-common/poll-reviews.mjs`
> * `.claude/skills/workflow-common/reviewers/coderabbit.md`
> * `tests/poll-reviews.test.mjs`
> 
> </dd>
> </dl>
> </details>
> 
> </dd>
> </dl>
> </details>

<!-- end of auto-generated comment: rate limited by coderabbit.ai -->

<!-- tips_start -->



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=143)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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

***

**Review (COMMENTED, on commit `2b0935c0187c9e88a058b65df5d0a55c8fbe814d`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-25T12:56:15Z, https://github.com/tmathura/claude-runway/pull/143#pullrequestreview-6507830747

<!-- ccr-overview-v2 -->

### 🟢 Approval recommended

No active review issues are reported for the change to recognize CodeRabbit’s carried-forward reviews.

**No open issues** 🎉

<details>
<summary><strong>What changed in this PR</strong></summary>

Fixes #59 by letting the review poll recognize CodeRabbit’s carried-forward reviews, avoiding unnecessary waits after pushes that change no files.

**Changes:**
- Accepts carried-forward summaries while preserving existing completion and safety checks.
- Adds regression tests for accepted and rejected results.
- Documents that earlier unresolved findings remain open.

| File | Description |
| ---- | ----------- |
| `tests/​poll-reviews.test.mjs` | Tests carried-forward results and rejection conditions. |
| `.claude/​skills/​workflow-common/​reviewers/​coderabbit.md` | Clarifies carried-forward reviews and unresolved findings. |
| `.claude/​skills/​workflow-common/​poll-reviews.mjs` | Recognizes carried-forward review summaries. |
</details>

<sub>Review effort: Balanced</sub>
