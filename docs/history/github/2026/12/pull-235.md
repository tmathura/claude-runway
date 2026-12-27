---
kind: "pull"
number: 235
title: "[#217] Say what to do when the cache is cold and the context is large"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-27T02:34:55Z"
closed_at: "2026-12-27T02:38:01Z"
merged_at: "2026-12-27T02:38:01Z"
merge_commit: "4864ccebdc9c6b91d9e248161f96f5d8d111365f"
head: "feature/217-hint-for-cold-cache"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/235"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: "0.12.0"
release_runs: ["v0.12.0"]
---

# PR #235: [#217] Say what to do when the cache is cold and the context is large

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-27T02:34:55Z, https://github.com/tmathura/claude-runway/pull/235

## Problem

After a pause, a cold cache makes the next message write the whole context again. The band showed that cost, but not how to avoid it.

## Change

- `plugins/runway/hooks/lib/cache.ts`: a cold cache with 100,000 tokens or more gets the dim hint `· new task? /clear`. There is no hint below that size, with an unknown size, or in any other state of the cache.
- `plugins/runway/hooks/lib/layout.ts`: `arrange` adds each extra text on its own when the row still fits: first the share at the reset of the `7d` part, then the hint. A text never pushes out a part.
- Why `/clear` and not `/compact`: with a cold cache, `/compact` reads the whole conversation again at the full price first. The mod's README says this. The mod only shows the text and never runs a command.
- Docs: `plugins/runway/README.md`, `docs/configuration.md`, `docs/architecture.md`. Both `NOTICE` files credit token-weather-usage for the idea. No code was copied.
- This is a release: minor, 0.12.0, because the band shows a new text.

## Testing

- Claude ran on the branch: `npm ci --include=dev`, `npm run build`, `npm run test:short` and `npm run check-version` (0.12.0), all exit 0; `claude plugin validate plugins/runway`: passed; `claude plugin test plugins/runway`: 178 pass, 0 fail.
- New tests in `tests/cache.test.ts` (99,999 and 100,000 tokens, and each state with no hint), `tests/layout.test.ts` (each width from 1 to 200 columns) and `plugins/runway/tests/runway.test.ts` (dim on each surface). The ones that expect the hint failed before the code change.
- CI runs the build and the tests on Windows and Linux.
- Not checked: nobody has seen this version of the band in a real session (decision record 0020). The tests use made-up figures.

## Plan comparison

Codex, Copilot CLI and Claude each planned this. The two reviewers saw the issue text and the code of #214 only.

- **Same in all three:** the hint is an extra text of the cold state, as the share at the reset of #214. It is dim, starts at 100,000 tokens, and shows only when the row has room. No hint for a small context, an unknown size or a warm cache. Version 0.12.0 (minor).
- **Which hint:** Copilot CLI: `/compact` from 100,000 and `new thread` from 300,000 tokens. Codex: `new session` for all sizes, because `/compact` reads the whole conversation too. Claude read the Claude Code docs: with a cold cache, `/compact` reads the whole history again at full price, and `/clear` costs nothing. Taken: one hint, `new task? /clear`. It names the command, and asks first, because `/clear` leaves the conversation behind.
- **Two extra texts in one row:** all three add the share at the reset first and the hint last. Taken: each text on its own, from the end of the drop order, whatever the urgency of the parts.
- **Dropped:** the second size of 300,000 tokens. The docs name no size at which the advice changes.

Analyze: clean after 3 passes; left: none

Plan review: 1 round, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

## Review rounds

Review round (`code-review`, Codex, Copilot CLI): 1 round, last result Codex approve, Copilot CLI approve, `code-review` approve, docs check approve.

- Round 1: Codex approve; Copilot CLI approve; `code-review` approve; docs check approve; 0 fixed, 0 rejected.

PR review: 1 round, last result Copilot (GitHub) no open issues; CodeRabbit: not available (rate limited). The last online review that closed the loop: Copilot (GitHub), on a26379c.
- Round 1: Copilot (GitHub) no open issues; CodeRabbit: not available (rate limited); 0 fixed, 0 rejected.

## State

Known limit: a narrow band, also at 80 columns, often has no room for the hint.

Closes #217

***

**Comment** by `coderabbitai[bot]`, 2026-12-27T02:35:07Z, https://github.com/tmathura/claude-runway/pull/235#issuecomment-8109931135

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- This is an auto-generated comment: rate limited by coderabbit.ai -->

> [!WARNING]
> ## Review limit reached
> 
> You've used all free OSS reviews for now. Wait for the free limit to reset to keep reviewing this public repository.
> 
> **Next included review available in 24 minutes.**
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
> - **Run ID**: `36455216-810f-4128-bd66-11cefc597e45`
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
> Reviewing files that changed from the base of the PR and between 47ce4070dc0006544aed9de0424d9baab903aefa and a26379c1c8d55472b823c9bf6d2f76c6662f4730.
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
> <summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner.svg" width="16" height="16" align="absmiddle" alt=""></picture> Files selected for processing: 19</strong></summary>
> <dl>
> <dd>
> <br>
> 
> * `.claude-plugin/marketplace.json`
> * `.specify/specs/217-hint-for-cold-cache/plan.md`
> * `.specify/specs/217-hint-for-cold-cache/research.md`
> * `.specify/specs/217-hint-for-cold-cache/review.md`
> * `.specify/specs/217-hint-for-cold-cache/spec.md`
> * `.specify/specs/217-hint-for-cold-cache/tasks.md`
> * `NOTICE`
> * `docs/architecture.md`
> * `docs/configuration.md`
> * `package.json`
> * `plugins/runway/.claude-plugin/plugin.json`
> * `plugins/runway/CHANGELOG.md`
> * `plugins/runway/NOTICE`
> * `plugins/runway/README.md`
> * `plugins/runway/hooks/lib/cache.ts`
> * `plugins/runway/hooks/lib/layout.ts`
> * `plugins/runway/tests/runway.test.ts`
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



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=235)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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

**Comment** by `tmathura`, 2026-12-27T02:39:45Z, https://github.com/tmathura/claude-runway/pull/235#issuecomment-8110010581

Release run v0.12.0

Merge commit: 4864ccebdc9c6b91d9e248161f96f5d8d111365f

| Step | Result | Note |
| --- | --- | --- |
| 1 `claude plugin validate` | pass | Exit 0, "Validation passed" |
| 2 `claude plugin test` | pass | Exit 0, 178 tests passed, none failed |
| 3 The band in a real session | unsure | Nobody read the band. The owner decided to publish the releases of #211 to #224 without the reading (decision record 0020) |
| 4 CI run on the merge commit | pass | https://github.com/tmathura/claude-runway/actions/runs/52045488952 |

***

**Review (COMMENTED, on commit `a26379c1c8d55472b823c9bf6d2f76c6662f4730`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-27T02:37:10Z, https://github.com/tmathura/claude-runway/pull/235#pullrequestreview-6518760386

<!-- ccr-overview-v2 -->

### 🟢 Approval recommended

There are no active review issues for the cold-cache hint change.

**No open issues** 🎉

<details>
<summary><strong>1 file not reviewed</strong></summary>

<ul>
<li><strong><code>.specify/specs/217-hint-for-cold-cache/review.md</code></strong>: Generated file</li>
</ul>
</details>

<details>
<summary><strong>What changed in this PR</strong></summary>

Adds actionable guidance to Runway’s cold-cache display without displacing existing band content.

**Changes:**
- Shows the dim hint `· new task? /clear` for cold caches with at least 100,000 context tokens.
- Fits optional text independently, prioritizing the weekly reset projection over the hint.
- Adds tests, documentation and attribution, and updates the release to 0.12.0.

| File | Description |
| ---- | ----------- |
| `tests/​layout.test.ts` | Tests width preservation and optional-text priority. |
| `tests/​cache.test.ts` | Tests token thresholds and excluded cache states. |
| `plugins/​runway/​tests/​runway.test.ts` | Checks dim hint rendering across surfaces. |
| `plugins/​runway/​README.md` | Explains the hint and `/clear` advice. |
| `plugins/​runway/​NOTICE` | Credits the hint’s inspiration. |
| `plugins/​runway/​hooks/​lib/​layout.ts` | Fits optional text in priority order. |
| `plugins/​runway/​hooks/​lib/​cache.ts` | Adds the conditional cold-cache hint. |
| `plugins/​runway/​CHANGELOG.md` | Records the 0.12.0 release. |
| `plugins/​runway/​.claude-plugin/​plugin.json` | Updates the plugin version. |
| `package.json` | Updates the package version. |
| `package-lock.json` | Synchronizes lockfile versions. |
| `NOTICE` | Credits the hint’s inspiration. |
| `docs/​configuration.md` | Documents the threshold and styling. |
| `docs/​architecture.md` | Explains optional-text fitting order. |
| `.specify/​specs/​217-hint-for-cold-cache/​tasks.md` | Records implementation tasks. |
| `.specify/​specs/​217-hint-for-cold-cache/​spec.md` | Defines behavior and acceptance criteria. |
| `.specify/​specs/​217-hint-for-cold-cache/​research.md` | Records hint and layout decisions. |
| `.specify/​specs/​217-hint-for-cold-cache/​plan.md` | Documents implementation and constraints. |
| `.claude-plugin/​marketplace.json` | Synchronizes marketplace versions. |
</details>

<sub>Review effort: Balanced</sub>
