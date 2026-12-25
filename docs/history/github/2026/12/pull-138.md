---
kind: "pull"
number: 138
title: "[#49] Read every release with the tag, drafts too"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-25T12:13:48Z"
closed_at: "2026-12-25T12:16:50Z"
merged_at: "2026-12-25T12:16:50Z"
merge_commit: "7ca4a1028942c74aa2b6b5b99cab841d5688552c"
head: "feature/49-read-all-releases-of-tag"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/138"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: null
release_runs: []
---

# PR #138: [#49] Read every release with the tag, drafts too

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-25T12:13:48Z, https://github.com/tmathura/claude-runway/pull/138

## Problem

Setup step 1 of a release run and the start check of `workflow-auto` looked for the release with `gh release view vX.Y.Z`. That command returns one release. GitHub can keep a draft next to a published release with the same tag, and then the command can return the draft. The published release was hidden, so a finished release could stop the run.

## Change

- **Setup step 1** in `RELEASE-RECORD.md` reads all releases with the tag, drafts too. It uses the paged command that #43 added. No line means no release. One or more lines mean that a release exists. A `false` line means that one is published, also next to a draft.
- **The start check** in `workflow-auto` uses the same read.
- **The check of a finished record with no path** uses it too. This is a third place, not named in the issue at first. It runs at the start of each run, and a draft could block the run there in the same way. The issue has a dated scope line.
- **A read that fails** is tried once more, also when it printed some lines first. That output is not used. After a second failure the run does what it did before.

The command stands in one place, and the other places point to it. No other step of the release run changes. No mod file changes, so this is not a release.

## Testing

- `npm ci --include=dev`, `npm run build`, `npm test` (444 tests, 434 pass, 0 fail, 10 skipped), `npm run check-version`, `claude plugin validate plugins/runway` and `claude plugin test plugins/runway` (33 pass) ended with exit 0.
- The new test checks the wording of the three places, that no skill decides with `gh release view`, and that the command stands once. It failed before the texts changed, and passes now.
- The command was tried on this repo: `v0.1.2` prints `false`, and a tag with no release prints nothing. Both end with exit 0.

Not checked: a real draft next to a published release, and a read that fails between two pages.

## Plan comparison

Blind plans by Codex and Copilot CLI, before they saw Claude's plan.

- **Agree:** use the paged command of #43 in Setup step 1 and in the start check of `workflow-auto`; no line means no release; a `false` line means a published release, also next to a draft; only drafts wait for the owner; a failed read is tried once more, and then the run stops and reports.
- **Differ:** Claude's first plan moved the command into a paragraph of its own. Codex points to the place where the command stands already. Copilot CLI copies it into both places.
- **Differ:** Claude also changes the check of a finished record that has no path. The start of a run reads the records too, and `gh release view` can hide the published release there. Codex and Copilot CLI leave it out.
- **Taken from them:** the command stays where it is, and the other places point to it (Codex). A test for both places (Copilot CLI).
- **From the plan review:** the check of a finished record is named as added scope, because it can block the start of a run in the same way (Codex). The test rows name a draft next to a published release and a read that fails after some output (Codex). Rejected: a new form for the report of a query error at the start (Codex). The report stays as it is on `main`.

Plan review: 1 round, Codex needs-attention, Copilot CLI approve; exit: no finding changed a requirement or a contract

## Review rounds

Review round (`code-review`, Codex, Copilot CLI): 1 round, last result: `code-review` no finding, Codex and Copilot CLI needs-attention (the same finding, fixed). The loop ended because no finding changed a requirement or a contract. Rejected findings: none.

PR review: 1 round, Copilot (GitHub) no finding; CodeRabbit: not available (rate limited). Rejected findings: none.

## State

Nothing is left open.

Closes #49

***

**Comment** by `coderabbitai[bot]`, 2026-12-25T12:13:55Z, https://github.com/tmathura/claude-runway/pull/138#issuecomment-8065730161

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- This is an auto-generated comment: rate limited by coderabbit.ai -->

> [!WARNING]
> ## Review limit reached
> 
> You've used all free OSS reviews for now. Wait for the free limit to reset to keep reviewing this public repository.
> 
> **Next included review available in 21 minutes.**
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
> - **Run ID**: `a45a36a8-dd82-4602-8d26-8da32b6d2c24`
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
> Reviewing files that changed from the base of the PR and between 03e7f02be6076dc5b6ba0ae3199c51d28236617c and 5938c9515c0d7d434a10e0a7fa4401cf4f5f659c.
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
> * `.claude/skills/workflow-auto/SKILL.md`
> * `.claude/skills/workflow-common/RELEASE-RECORD.md`
> * `tests/workflow-reference.test.mjs`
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



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=138)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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

**Review (COMMENTED, on commit `5938c9515c0d7d434a10e0a7fa4401cf4f5f659c`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-25T12:15:57Z, https://github.com/tmathura/claude-runway/pull/138#pullrequestreview-6507468839

<!-- ccr-overview-v2 -->

### 🟢 Approval recommended

No active review issues are reported for the release-workflow instruction and regression-test updates.

**No open issues** 🎉

<details>
<summary><strong>What changed in this PR</strong></summary>

Updates release-workflow instructions for #49 so a draft cannot hide a published release with the same tag. No mod code changes.

**Changes:**
- Uses one shared paginated release query across all three checks.
- Clarifies release classification and retry handling, including failed reads with partial output.
- Adds regression tests for these instructions.

| File | Description |
| ---- | ----------- |
| `tests/​workflow-reference.test.mjs` | Tests shared-query usage, classification, and retry instructions. |
| `.claude/​skills/​workflow-common/​RELEASE-RECORD.md` | Updates Setup and finished-record checks to consider all matching releases. |
| `.claude/​skills/​workflow-auto/​SKILL.md` | Uses the shared release query at startup. |
</details>

<sub>Review effort: Balanced</sub>
