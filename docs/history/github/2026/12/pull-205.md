---
kind: "pull"
number: 205
title: "[#20] Empty the bar in steps when a limit window resets"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-26T12:08:21Z"
closed_at: "2026-12-26T12:15:36Z"
merged_at: "2026-12-26T12:15:36Z"
merge_commit: "72050449e418319538e59b66867e6937d9690442"
head: "feature/20-empty-bar-at-reset"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/205"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: "0.7.0"
release_runs: ["v0.7.0"]
---

# PR #205: [#20] Empty the bar in steps when a limit window resets

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-26T12:08:21Z, https://github.com/tmathura/claude-runway/pull/205

## Problem

When a limit window ended and a new one started, the bar jumped from full to almost empty at once. The good news was easy to miss.

## Change

- **The emptying bar:** when a new reading shows that a window started again, its bar loses one filled cell every 150 ms, from the old number of cells to the new one. The share and the time are the new ones from the first frame on.
- **The test for a reset:** the reset time is one minute or more later than in the reading before it, and the share is lower. This holds for the `5h` and the `7d` part. Two reset times that differ by some seconds are the same window.
- **Both windows:** when one reading shows a reset of both, both bars empty on one timer.
- **No animation** for the first reading of a session, a lower share in the same window, or a run with no person at the prompt.
- It uses the function for short animations of #18. It ends at the next reset, at a reading with other limits, at `/clear`, a resume, a new start and the end of the session.
- No stored field, no option, no request, no file.
- **Release: minor, 0.7.0.** A new behaviour that breaks nothing.

## Testing

- `npm ci --include=dev`, `npm run build`, `npm test` (626 tests: 619 pass, 7 skipped), `npm run check-version`, `claude plugin validate plugins/runway` and `claude plugin test plugins/runway` (175 pass) ended with exit 0.
- The tests check the test for a reset, the cells and the text of each frame, and each way that the animation ends, with the test clock.

Not checked: the look in a real terminal. Only a person can judge it, and nobody did before this release, by the owner's decision (record 0019). The mod cannot read the setting for less motion of a person.

## Plan comparison

Copilot CLI wrote a plan from this issue alone, before it saw Claude's plan. The plan of Codex is missing: it is at its usage limit until 2026-12-30.

- **Agreed:** a reset is a reset time that is one minute or more later, with a lower share; a pure function finds the resets of both windows; one cell for each frame of 150 ms, with `play` from #18; one timer for both bars; only the number of filled cells is replaced, so the text and the width come from the new reading; a start in the change of the view at the three places that bring limits; the guards of #18 and #19 (a person at the prompt, the counter); a `try`; the end at `/clear`, a resume, a new start and the end of the session.
- **Different, the reading before it:** Copilot CLI adds a flag, so that only a reading that this session got itself counts as the earlier one. Claude's plan takes the limits that the band showed, also when another session saved them. The person saw that bar, and a new session takes no saved limit whose reset time has passed.
- **Different, a new reading during the animation:** Copilot CLI ends the animation at each new reading. Claude's plan ends it only when the reading has another share or reset time for a window that empties. Claude Code sends the same limits again after each answer, and that would cut the animation short.
- **Different, the place of the code:** Copilot CLI makes a new file for it. Claude's plan puts it in `lib/limits.ts`, which has the cells of the bar already.
- **Different, the release:** Copilot CLI says 0.6.0. That version is #19, so this one is 0.7.0.
- **Taken from Copilot CLI:** a test for a bar that goes from 8 cells to 0.

Analyze: clean after 3 passes; left: none

Plan review: 1 round, Copilot CLI needs-attention, Codex not available (usage limit); exit: no finding changed a requirement or a contract


## Review rounds

Review round (`code-review`, Codex, Copilot CLI): 1 round, last result: `code-review` 1 finding, rejected; Copilot CLI approve, docs check approve. Codex: not available (usage limit). The loop ended because no finding changed a requirement or a contract.
- Round 1: Copilot CLI approve, `code-review` 1 finding; 0 fixed, 1 rejected.
- Rejected: `code-review`: a late answer that still brings the window that is over makes the bar empty a second time: rare case: it needs a second session and an answer that runs over the reset; the old reading hides the part, as on `main`, and the bar then empties once more, with the right share next to it. The spec compares a reading with the one before it
- Rejected: code-review: a late answer that still brings the window that is over makes the bar empty a second time: rare case: it needs a second session and an answer that runs over the reset; the old reading hides the part, as on `main`, and the bar then empties once more, with the right share next to it. The spec compares a reading with the one before it

PR review: 1 round, every finding is answered. The last online review that closed the loop: Copilot (GitHub), on b387d4e.
- Round 1: Copilot (GitHub) needs-attention, 1 finding; 0 fixed, 1 rejected. CodeRabbit: not available (rate limit).
- Rejected: Copilot (GitHub): a reset just before the announced reset time can also start the burn, whose first frames show the older share: rare case: `main` starts the burn in that case too, and the right share shows after less than 1 second

## State

Known limits, all accepted:

- After its reset time a limit has no part until the next reading. The bar then comes back with its old cells and empties.
- A reset between two shares that fill the same number of cells shows no animation.
- The mod cannot read the setting for less motion of a person. The animation takes 1.2 seconds at most.
- When another plugin refuses the fast timer, the bar keeps its old cells until a reading changes them. The share next to it is right.

Closes #20

***

**Comment** by `coderabbitai[bot]`, 2026-12-26T12:08:29Z, https://github.com/tmathura/claude-runway/pull/205#issuecomment-8092574213

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- This is an auto-generated comment: rate limited by coderabbit.ai -->

> [!WARNING]
> ## Review limit reached
> 
> You've used all free OSS reviews for now. Wait for the free limit to reset to keep reviewing this public repository.
> 
> **Next included review available in 32 minutes.**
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
> - **Run ID**: `c8d2ef08-ff50-4569-8135-321de1463d5d`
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
> Reviewing files that changed from the base of the PR and between 533ac2dc05160adfcac21407334b488c143aa06b and b387d4e1b9d4a41abc125f5994abc56df1e88832.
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
> <summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner.svg" width="16" height="16" align="absmiddle" alt=""></picture> Files selected for processing: 18</strong></summary>
> <dl>
> <dd>
> <br>
> 
> * `.claude-plugin/marketplace.json`
> * `.specify/specs/020-empty-bar-at-reset/plan.md`
> * `.specify/specs/020-empty-bar-at-reset/research.md`
> * `.specify/specs/020-empty-bar-at-reset/review.md`
> * `.specify/specs/020-empty-bar-at-reset/spec.md`
> * `.specify/specs/020-empty-bar-at-reset/tasks.md`
> * `docs/architecture.md`
> * `docs/configuration.md`
> * `package.json`
> * `plugins/runway/.claude-plugin/plugin.json`
> * `plugins/runway/CHANGELOG.md`
> * `plugins/runway/README.md`
> * `plugins/runway/hooks/lib/layout.ts`
> * `plugins/runway/hooks/lib/limits.ts`
> * `plugins/runway/hooks/runway.ts`
> * `plugins/runway/tests/runway.test.ts`
> * `tests/layout.test.ts`
> * `tests/limits.test.ts`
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



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=205)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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

**Comment** by `tmathura`, 2026-12-26T12:16:44Z, https://github.com/tmathura/claude-runway/pull/205#issuecomment-8092728957

Release run v0.7.0

Merge commit: 72050449e418319538e59b66867e6937d9690442

| Step | Result | Note |
| --- | --- | --- |
| 1 `claude plugin validate` | pass | Exit 0, "Validation passed". One warning: the plugin has no icon. |
| 2 `claude plugin test` | pass | Exit 0. 175 tests passed, 0 failed. |
| 3 The band in a real session | pass | Read after the release. On 2026-12-26 the owner looked at the band in a new session and said that it is right. The session used the installed mod, version 0.7.0, whose files are the same as in the merge commit. The burn, the pulse and the emptying bar show only at certain moments, and were not reported as seen. |
| 4 The CI run on the merge commit | pass | `success`: https://github.com/tmathura/claude-runway/actions/runs/51946311205 |

The owner decided to publish v0.7.0 without step 3 (decision record 0019). Step 3 was done later on the same day, and this table was corrected then. Every step passed.

***

**Review (COMMENTED, on commit `b387d4e1b9d4a41abc125f5994abc56df1e88832`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-26T12:14:23Z, https://github.com/tmathura/claude-runway/pull/205#pullrequestreview-6514304113

<!-- ccr-overview-v2 -->

### 🟡 Changes recommended

A detected 5h reset can incorrectly trigger the burn animation alongside the reset animation, causing the first frame to display a stale usage value.

<details open>
<summary><strong>1 open issue</strong></summary>

- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.png" alt="Medium severity" width="62" height="18" align="texttop"></picture> [Suppress burn animation when a 5h reset is detected](https://github.com/tmathura/claude-runway/pull/205#discussion_r5060421133) · New
</details>

<details>
<summary><strong>1 file not reviewed</strong></summary>

<ul>
<li><strong><code>.specify/specs/020-empty-bar-at-reset/review.md</code></strong>: Generated file</li>
</ul>
</details>

<details>
<summary><strong>What changed in this PR</strong></summary>

Adds stepped emptying animations to Runway’s usage bars, making 5-hour and 7-day limit resets easier to notice.

**Changes:**
- Empties reset bars one cell every 150 ms using the shared animation timer.
- Adds reset detection, rendering and lifecycle tests.
- Documents the behavior and updates release versions to 0.7.0.

| File | Description |
| ---- | ----------- |
| `tests/​limits.test.ts` | Tests reset detection and bar cells. |
| `tests/​layout.test.ts` | Tests frames and unchanged text. |
| `plugins/​runway/​tests/​runway.test.ts` | Tests animation lifecycle. |
| `plugins/​runway/​README.md` | Describes reset animations. |
| `plugins/​runway/​hooks/​runway.ts` | Integrates animation timers and cleanup. |
| `plugins/​runway/​hooks/​lib/​limits.ts` | Adds reset detection and cell overrides. |
| `plugins/​runway/​hooks/​lib/​layout.ts` | Applies animated bar frames. |
| `plugins/​runway/​CHANGELOG.md` | Records the new behavior. |
| `plugins/​runway/​.claude-plugin/​plugin.json` | Updates plugin version. |
| `package.json` | Updates package version. |
| `package-lock.json` | Synchronizes locked versions. |
| `docs/​configuration.md` | Documents thresholds and timing. |
| `docs/​architecture.md` | Explains animation integration. |
| `.specify/​specs/​020-empty-bar-at-reset/​tasks.md` | Tracks implementation tasks. |
| `.specify/​specs/​020-empty-bar-at-reset/​spec.md` | Defines behavior and acceptance criteria. |
| `.specify/​specs/​020-empty-bar-at-reset/​research.md` | Records design decisions. |
| `.specify/​specs/​020-empty-bar-at-reset/​plan.md` | Describes implementation and constraints. |
| `.claude-plugin/​marketplace.json` | Synchronizes marketplace versions. |
</details>

<sub>Review effort: Balanced</sub>

***

**Review (COMMENTED, on commit `b387d4e1b9d4a41abc125f5994abc56df1e88832`)** by `tmathura`, 2026-12-26T12:15:21Z, https://github.com/tmathura/claude-runway/pull/205#pullrequestreview-6514308001

_(empty)_

***

**Review thread on `plugins/runway/hooks/runway.ts` line 176 (resolved)** by `copilot-pull-request-reviewer`, 2026-12-26T12:14:23Z, https://github.com/tmathura/claude-runway/pull/205#discussion_r5060421133

A detected 5h reset can also start the burn above when the previously reported reset time is still slightly in the future. For example, with a prompt mark of 1%, a displayed share of 80%, an old reset 30 seconds ahead and a new reading of 4% with a later reset, `withTurn` reports a 3-point rise: both animations start, and the first frame shows 1% instead of the new 4%. Suppress the burn when this answer detects a 5h reset; keep allowing it alongside a 7d-only reset.

***

**Reply in the thread** by `tmathura`, 2026-12-26T12:15:21Z, https://github.com/tmathura/claude-runway/pull/205#discussion_r5060424517

Not changed. It needs a limit that starts again before its announced reset time, and a share at the end of the prompt before that is lower than the new one. `main` starts the burn in that case too, because it compares with that older share. The first frames then show the older share, and the right one shows after less than 1 second.
