---
kind: "pull"
number: 231
title: "[#212] Show the size of the rewrite after a model change"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-27T01:33:42Z"
closed_at: "2026-12-27T01:36:27Z"
merged_at: "2026-12-27T01:36:27Z"
merge_commit: "69717d60696cf067e65f153b64a3c290c7a4393a"
head: "feature/212-show-rewrite-after-model-change"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/231"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: "0.10.0"
release_runs: ["v0.10.0"]
---

# PR #231: [#212] Show the size of the rewrite after a model change

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-27T01:33:42Z, https://github.com/tmathura/claude-runway/pull/231

## Problem

After a change of the model with `/model`, the band said `cache: model changed` only. The next message then writes the whole context again, but the size of that was not shown. A cold cache shows this size already (`cache cold · 289k to rewrite`), and the cost is the same.

## Change

- `plugins/runway/hooks/lib/cache.ts`: the text for the size is built once, above the check of the model. The changed model and the cold cache both use it: `cache: model changed · 412k to rewrite`. With no token count, or a count of zero, the text of before stays.
- The part stays yellow, and still wins over a cache past its life.
- The text is 18 characters longer with a size such as 412k. At 80 columns it fits in one row when no other part warns. In a narrower band, or when other parts warn too, the whole `cache` part can go, by the present rule for a narrow row.
- No new state, no option, no dependency.
- Docs: the states in the mod's README.
- This is a release: minor, 0.10.0, because the band shows a new figure.

## Testing

- Claude ran on the branch: `npm ci --include=dev`, `npm run build`, `npm run test:short` and `npm run check-version` (0.10.0), all exit 0; `claude plugin validate plugins/runway`: passed; `claude plugin test plugins/runway`: 176 pass, 0 fail.
- 5 new tests in `tests/cache.test.ts` and `tests/layout.test.ts`. 3 of them failed before the code change; the other two hold behaviour that stays. The two tests that the issue names changed their expected text.
- CI runs the build and the tests on Windows and Linux.
- Not checked: nobody has seen this version of the band in a real session (decision record 0020). The tests use made-up figures.

## Plan comparison

Codex, Copilot CLI and Claude each planned this from the issue text alone.

- **Same in all three:** the size text is built once in `cachePart`, and the cold state and the model change both use it. With no count, or zero, the text of before stays. The part stays yellow. Version 0.10.0 (minor).
- **A changed model with a cache past its life:** Codex and Copilot CLI keep the model change first, as on `main`. Claude wanted the cold state first, because going back does not help then. Taken: the model change first. The size is the same in both, and the issue does not ask for another order.
- **How the text is shared:** Copilot CLI wants a small function, Codex a constant. Taken: a constant, because both states are in the same function.
- **Taken from both:** a test in `tests/layout.test.ts` that the whole text fits in one row at 80 columns.
- **Dropped:** a read of the band in a real session before the release (Codex): decision record 0020.
- **Added by the plan review:** the size follows the count of the `ctx` part. A band with less room than the text drops the part, as it does for the cold state.

Analyze: clean after 4 passes; left: none

Plan review: 1 round, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

## Review rounds

Review round (`code-review`, Codex, Copilot CLI): 1 round, last result Codex approve, Copilot CLI approve, `code-review` approve (its finding was rejected), docs check approve.

- Round 1: Codex approve; Copilot CLI approve; `code-review` approve; docs check approve; 0 fixed, 1 rejected.
- Rejected: `code-review`: at 80 columns the longer text can push out the `cache` part when `ctx` and `5h` warn too, where the short text fitted: by design: the spec accepts it, and a fall back to the short text needs a new rule in the layout.

PR review: 1 round, last result Copilot (GitHub) no open issues; CodeRabbit: not available (rate limited). The last online review that closed the loop: Copilot (GitHub), on 399288f.
- Round 1: Copilot (GitHub) no open issues; CodeRabbit: not available (rate limited); 0 fixed, 0 rejected.

## State

Known limit: at 80 columns, when `ctx` and `5h` warn too, the longer text can push out the `cache` part where the short text fitted. A fall back to the short text would be a new rule in the layout, and needs its own ticket.

Closes #212

***

**Comment** by `coderabbitai[bot]`, 2026-12-27T01:33:50Z, https://github.com/tmathura/claude-runway/pull/231#issuecomment-8108767314

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- This is an auto-generated comment: rate limited by coderabbit.ai -->

> [!WARNING]
> ## Review limit reached
> 
> You've used all free OSS reviews for now. Wait for the free limit to reset to keep reviewing this public repository.
> 
> **Next included review available in 14 minutes.**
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
> - **Run ID**: `b01c6da9-1a4f-4fa9-bf5b-d61584a8749a`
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
> Reviewing files that changed from the base of the PR and between 1b0cc745b104e0558963eebe51b4aa3742c78214 and 399288fbaf78cdd1eb675458b23e58d48c157cd9.
> 
> </dd>
> </dl>
> </details>
> 
> <details>
> <summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-minus-corner-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-minus-corner.svg" width="16" height="16" align="absmiddle" alt=""></picture> Files ignored due to path filters: 1</strong></summary>
> <dl>
> <dd>
> <br>
> 
> * `package-lock.json` is excluded by `!**/package-lock.json`
> 
> </dd>
> </dl>
> </details>
> 
> <details>
> <summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner.svg" width="16" height="16" align="absmiddle" alt=""></picture> Files selected for processing: 13</strong></summary>
> <dl>
> <dd>
> <br>
> 
> * `.claude-plugin/marketplace.json`
> * `.specify/specs/212-show-rewrite-after-model-change/plan.md`
> * `.specify/specs/212-show-rewrite-after-model-change/research.md`
> * `.specify/specs/212-show-rewrite-after-model-change/review.md`
> * `.specify/specs/212-show-rewrite-after-model-change/spec.md`
> * `.specify/specs/212-show-rewrite-after-model-change/tasks.md`
> * `package.json`
> * `plugins/runway/.claude-plugin/plugin.json`
> * `plugins/runway/CHANGELOG.md`
> * `plugins/runway/README.md`
> * `plugins/runway/hooks/lib/cache.ts`
> * `tests/cache.test.ts`
> * `tests/layout.test.ts`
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



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=231)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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

**Comment** by `tmathura`, 2026-12-27T01:37:57Z, https://github.com/tmathura/claude-runway/pull/231#issuecomment-8108845971

Release run v0.10.0

Merge commit: 69717d60696cf067e65f153b64a3c290c7a4393a

| Step | Result | Note |
| --- | --- | --- |
| 1 `claude plugin validate` | pass | Exit 0, "Validation passed" |
| 2 `claude plugin test` | pass | Exit 0, 176 tests passed, none failed |
| 3 The band in a real session | unsure | Nobody read the band. The owner decided to publish the releases of #211 to #224 without the reading (decision record 0020) |
| 4 CI run on the merge commit | pass | https://github.com/tmathura/claude-runway/actions/runs/52038969102 |

***

**Review (COMMENTED, on commit `399288fbaf78cdd1eb675458b23e58d48c157cd9`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-27T01:35:58Z, https://github.com/tmathura/claude-runway/pull/231#pullrequestreview-6518492646

<!-- ccr-overview-v2 -->

### 🟢 Approval recommended

No active review issues are reported for the update adding context rewrite size to Runway’s model-change warning.

**No open issues** 🎉

<details>
<summary><strong>What changed in this PR</strong></summary>

Adds the context rewrite size to Runway’s model-change warning, addressing #212 while preserving existing warning color, precedence, and narrow-row behavior.

**Changes:**
- Shares rewrite-size formatting between model-change and cold-cache warnings.
- Adds tests for warning text, fallback behavior, and 80-column layout.
- Updates documentation and release versions to `0.10.0`.

| File | Description |
| ---- | ----------- |
| `tests/​layout.test.ts` | Checks the expanded warning fits at 80 columns. |
| `tests/​cache.test.ts` | Covers rewrite size and preserved warning behavior. |
| `plugins/​runway/​README.md` | Documents the expanded warning. |
| `plugins/​runway/​hooks/​lib/​cache.ts` | Shares rewrite-size text across both cache states. |
| `plugins/​runway/​CHANGELOG.md` | Records the `0.10.0` feature. |
| `plugins/​runway/​.claude-plugin/​plugin.json` | Updates the plugin version. |
| `package.json` | Updates the package version. |
| `package-lock.json` | Aligns lockfile versions. |
| `.specify/​specs/​212-show-rewrite-after-model-change/​tasks.md` | Records completed implementation tasks. |
| `.specify/​specs/​212-show-rewrite-after-model-change/​spec.md` | Defines requirements and accepted edge cases. |
| `.specify/​specs/​212-show-rewrite-after-model-change/​review.md` | Summarizes the specification for review. |
| `.specify/​specs/​212-show-rewrite-after-model-change/​research.md` | Records formatting and precedence decisions. |
| `.specify/​specs/​212-show-rewrite-after-model-change/​plan.md` | Documents implementation and release constraints. |
| `.claude-plugin/​marketplace.json` | Aligns marketplace versions. |
</details>

<sub>Review effort: Balanced</sub>
