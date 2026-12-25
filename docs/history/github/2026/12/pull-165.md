---
kind: "pull"
number: 165
title: "[#79] Give the spec review and the assessment review their own text"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-25T21:13:29Z"
closed_at: "2026-12-25T21:16:23Z"
merged_at: "2026-12-25T21:16:23Z"
merge_commit: "6c8c9d3b8561f573dec3a7b35a3f0c8db0666d2a"
head: "feature/79-give-spec-review-own-focus"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/165"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: null
release_runs: []
---

# PR #165: [#79] Give the spec review and the assessment review their own text

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-25T21:13:29Z, https://github.com/tmathura/claude-runway/pull/165

## Problem

A review of a spec or of a bug assessment got the same focus text as a review of code. It did not ask for the faults that a plan can have, such as a requirement with no task. A review of the branch could also compare with an old `origin/main`.

## Change

- **`REVIEW-LOOP.md`** has two texts that are ready to use: one for the review of a spec folder and one for the review of an assessment. Both name the files to read, because the review context can leave out a large file that is not committed.
- **`BUG-TRIAGE.md` and `workflow-manual` Step 1** point to them. The focus text of a code review does not change.
- **`git fetch origin main`** runs once at the start of each round that reads `origin/main`. When it fails twice, the round stops and reports it.

No mod file changes, so this is not a release.

## Testing

- `npm ci --include=dev`, `npm run build`, `npm test` (488 tests: 478 pass, 0 fail, 10 skipped), `npm run check-version`, `claude plugin validate plugins/runway` and `claude plugin test plugins/runway` (33 pass) ended with exit 0.
- New rows in the text test check both texts, the fetch and the pointers.

Not checked: a review of a real spec with the new text. The next mod ticket does that.

## Plan comparison

Codex and Copilot CLI each wrote a plan from the issue text alone.

- **All agree:** two ready texts in `REVIEW-LOOP.md`, one for a spec and one for an assessment, with the checks of the issue and the files by their path; the assessment text goes in the prompt file; the definition of a contract from #61; a fetch of `origin/main` before each branch review; a pointer in `BUG-TRIAGE.md`; no change to the text of a code review.
- **Different:** nothing in the approach.
- **Taken from both:** the text names every Markdown file that the planning folder has, also the ones in its subfolders. `workflow-manual` Step 1 points to the texts too.

Changed by the plan review:

- `origin/main` is fetched once at the start of the round, before any review starts, also when no local reviewer is ready. Two calls at the same time do not fetch (Codex, Copilot CLI).

Rejected:

- Codex: the assessment text must ask for a verdict, and both texts must name the real paths: the texts in the plan do so already.

Plan review: 1 round, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

## Review rounds

Review round (`code-review`, Copilot CLI): 1 round. The loop ended because no finding changed a requirement or a contract. Codex: not available (usage limit).
- Round 1: Copilot CLI needs-attention, code-review 1 finding, docs check approve; 1 fixed, 1 rejected.
- Rejected: Copilot CLI: `git fetch origin main` does not update `origin/main`: wrong: git updates the remote branch too, since version 1.8.4, and the workflow needs 2.31

PR review: 1 round, no finding is left. The last online review that closed the loop: Copilot (GitHub), on 3e8b88c. CodeRabbit: not available (skipped by the owner, out of credits).
- Round 1: Copilot (GitHub) approve; 0 fixed, 0 rejected.

## State

Nothing is left open.

Closes #79

***

**Comment** by `coderabbitai[bot]`, 2026-12-25T21:13:37Z, https://github.com/tmathura/claude-runway/pull/165#issuecomment-8076565865

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- This is an auto-generated comment: rate limited by coderabbit.ai -->

> [!WARNING]
> ## Review limit reached
> 
> You've used all free OSS reviews for now. Wait for the free limit to reset to keep reviewing this public repository.
> 
> **Next included review available in 18 minutes.**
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
> - **Run ID**: `60225cea-8ccf-4009-ac21-14850cabbe3d`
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
> Reviewing files that changed from the base of the PR and between 1b7d0058ecd90f58f01f3307d2a41ffc315bc4dc and 3e8b88c288a0637cfd7182b960dab8314bd5915b.
> 
> </dd>
> </dl>
> </details>
> 
> <details>
> <summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner.svg" width="16" height="16" align="absmiddle" alt=""></picture> Files selected for processing: 4</strong></summary>
> <dl>
> <dd>
> <br>
> 
> * `.claude/skills/workflow-common/BUG-TRIAGE.md`
> * `.claude/skills/workflow-common/REVIEW-LOOP.md`
> * `.claude/skills/workflow-manual/SKILL.md`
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



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=165)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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

**Review (COMMENTED, on commit `3e8b88c288a0637cfd7182b960dab8314bd5915b`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-25T21:15:34Z, https://github.com/tmathura/claude-runway/pull/165#pullrequestreview-6510396877

<!-- ccr-overview-v2 -->

### 🟢 Approval recommended

No active review issues block the workflow-guidance changes.

**No open issues** 🎉

<details>
<summary><strong>What changed in this PR</strong></summary>

This PR gives spec and bug-assessment reviews dedicated instructions while leaving code-review focus text unchanged. It changes workflow guidance, not the mod.

**Changes:**
- Adds targeted review checks and instructions to read planning files directly.
- Links planning and bug-triage workflows to the new review texts.
- Requires a fresh `origin/main` before branch-review rounds, with retry handling, and adds text-test coverage.

| File | Description |
| ---- | ----------- |
| `tests/​workflow-reference.test.mjs` | Checks review texts, pointers, and fetch instructions. |
| `.claude/​skills/​workflow-manual/​SKILL.md` | Points planning reviews to the dedicated texts. |
| `.claude/​skills/​workflow-common/​REVIEW-LOOP.md` | Adds specialized review texts and fetch handling. |
| `.claude/​skills/​workflow-common/​BUG-TRIAGE.md` | Points assessment reviews to the new text. |
</details>

<sub>Review effort: Balanced</sub>
