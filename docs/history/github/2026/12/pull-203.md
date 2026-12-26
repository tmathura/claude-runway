---
kind: "pull"
number: 203
title: "[#19] Pulse the recent pace figure while the pace is high"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-26T11:25:27Z"
closed_at: "2026-12-26T11:33:26Z"
merged_at: "2026-12-26T11:33:26Z"
merge_commit: "c19a73f8f8ef26b6e8439935941b7f321df47980"
head: "feature/19-pulse-recent-pace-figure"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/203"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: "0.6.0"
release_runs: ["v0.6.0"]
---

# PR #203: [#19] Pulse the recent pace figure while the pace is high

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-26T11:25:27Z, https://github.com/tmathura/claude-runway/pull/203

## Problem

A high recent pace showed only as a red `ends in 25m`. A person who types looks at the prompt and not at the band, so a figure that only turned red was easy to miss.

## Change

- **The pulse:** while the recent pace ends the 5-hour limit within 30 minutes, the text `ends in` changes between the error colour and dim every 1.5 seconds. The rest of the band stays still, and the text and the width do not change.
- **"High"** is the test that the mod already has (`limitEnd`): the recent pace gives the shown end, and that end is in the alert range. A normal pace has no pulse and no extra timer.
- **The end:** the pulse stops 2 minutes after the newest reading, or as soon as the pace is not high any more. The number of steps is known when a reading comes, because between two readings only the time changes. `/clear`, a resume, a new start and the end of the session stop it at once.
- **A new reading** starts the pulse again while the pace is high.
- It uses the function for short animations of #18, which now takes the time between two frames.
- No stored field, no option, no request, no file.
- **Release: minor, 0.6.0.** A new behaviour that breaks nothing.

## Testing

- `npm ci --include=dev`, `npm run build`, `npm test` (611 tests: 604 pass, 0 fail, 7 skipped), `npm run check-version`, `claude plugin validate plugins/runway` and `claude plugin test plugins/runway` (128 pass) ended with exit 0.
- The tests check the number of steps, the two colours on each surface, and each way that the pulse starts and ends, with the test clock.

Not checked: the look in a real terminal. Only a person can judge it, and nobody did before this release, by the owner's decision (record 0019). The mod cannot read the setting for less motion of a person.

## Plan comparison

Copilot CLI wrote a plan from this issue alone, before it saw Claude's plan. The plan of Codex is missing: it is at its usage limit until 2026-12-30.

- **Agreed:** "high" is the test that the mod has already (`limitEnd`); only the style of the `ends in` text changes; `play` from #18 gets the time between two frames as an argument; one step every 1.5 seconds, 40 redraws a minute; an end after 2 minutes; a start only when the timer of 30 seconds runs; the end at `/clear`, a resume, a new start and the end of the session; the counter of #18 for an event that ends late; a reading that another session saved counts too; release 0.6.0.
- **Different, a pace that gets normal as time passes:** Copilot CLI looks at the view and the clock again at each step. Claude's plan counts the steps at the start of the pulse. Between two readings only the time changes, so the count is exact, and no step waits for a read that can end after `/clear`.
- **Different, the 2 minutes:** Copilot CLI always runs 80 steps. Claude's plan counts from the time of the newest reading, so a reading of another session that is one minute old gives 40.
- **Different, the start:** Copilot CLI reads the view again after the write. Claude's plan starts the pulse in the change of the view, as the burn does.
- **Different, a new reading:** Copilot CLI starts the 2 minutes again after each answer and each measure. Claude's plan does so only when the event brought a new reading for the recent pace, as the decision in this issue says.
- **Taken from Copilot CLI:** a test with the burn and the pulse at the same time.

Analyze: clean after 6 passes; left: none

Plan review: 1 round, Copilot CLI needs-attention, Codex not available (usage limit); exit: no finding changed a requirement or a contract


## Review rounds

Review round (`code-review`, Codex, Copilot CLI): 1 round, last result: `code-review` approve, Copilot CLI approve, docs check approve. Codex: not available (usage limit). The loop ended because every reviewer approves.
- Round 1: Copilot CLI approve, `code-review` approve; 0 fixed, 0 rejected.
- Rejected: none.

PR review: 1 round, every finding is answered. The last online review that closed the loop: Copilot (GitHub), on d226b4e.
- Round 1: Copilot (GitHub) needs-attention, 2 findings; 0 fixed, 2 rejected. CodeRabbit: not available (rate limit).
- Rejected: Copilot (GitHub): the time of the event is read before other calls, so a late write makes the pulse longer than 2 minutes: rare case: these calls read figures in memory, and the pulse still ends by itself
- Rejected: Copilot (GitHub): a reading with the same share starts the pulse again: by design: the issue says that a new reading that is still high starts it again. The PR text said the opposite and is corrected

## State

Known limits, all accepted:

- After `/clear` the pulse starts again only with the next reading of the 5-hour limit. The text stays red until then.
- Each new reading that is still high starts the 2 minutes again, also one with the same share. With the same share the end moves away, so the pulse stops when the pace is no longer high.
- The mod cannot read the setting for less motion of a person. The pulse makes one change every 1.5 seconds.

Closes #19

***

**Comment** by `coderabbitai[bot]`, 2026-12-26T11:25:35Z, https://github.com/tmathura/claude-runway/pull/203#issuecomment-8091798334

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- This is an auto-generated comment: rate limited by coderabbit.ai -->

> [!WARNING]
> ## Review limit reached
> 
> You've used all free OSS reviews for now. Wait for the free limit to reset to keep reviewing this public repository.
> 
> **Next included review available in 10 minutes.**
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
> - **Run ID**: `9e5658f9-0119-44c9-9f2c-eeb4c02078ef`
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
> Reviewing files that changed from the base of the PR and between cb94edffbab3cfe60dff95d24c067ec2b1315290 and d226b4edbadbc3a681d7e7f0efd76903f6860f3a.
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
> * `.specify/specs/019-pulse-recent-pace-figure/plan.md`
> * `.specify/specs/019-pulse-recent-pace-figure/research.md`
> * `.specify/specs/019-pulse-recent-pace-figure/review.md`
> * `.specify/specs/019-pulse-recent-pace-figure/spec.md`
> * `.specify/specs/019-pulse-recent-pace-figure/tasks.md`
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



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=203)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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

**Comment** by `tmathura`, 2026-12-26T11:34:39Z, https://github.com/tmathura/claude-runway/pull/203#issuecomment-8091959934

Release run v0.6.0

Merge commit: c19a73f8f8ef26b6e8439935941b7f321df47980

| Step | Result | Note |
| --- | --- | --- |
| 1 `claude plugin validate` | pass | Exit 0, "Validation passed". One warning: the plugin has no icon. |
| 2 `claude plugin test` | pass | Exit 0. 128 tests passed, 0 failed. |
| 3 The band in a real session | unsure | Not read by anybody. The owner decided on 2026-12-26 to publish without this check (decision record 0019). |
| 4 The CI run on the merge commit | pass | `success`: https://github.com/tmathura/claude-runway/actions/runs/51941740364 |

The owner decided to publish v0.6.0 without step 3. All other steps passed.

***

**Review (COMMENTED, on commit `d226b4edbadbc3a681d7e7f0efd76903f6860f3a`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-26T11:32:04Z, https://github.com/tmathura/claude-runway/pull/203#pullrequestreview-6514119702

<!-- ccr-overview-v2 -->

### 🟡 Changes recommended

The pulse incorrectly restarts for unchanged share readings and can exceed its absolute expiry after delayed updates, with regression tests needed for both cases.

<details open>
<summary><strong>2 open issues</strong></summary>

- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.png" alt="Medium severity" width="62" height="18" align="texttop"></picture> [Delayed reads can extend the pulse past its expiry](https://github.com/tmathura/claude-runway/pull/203#discussion_r5060271061) · New
- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.png" alt="Medium severity" width="62" height="18" align="texttop"></picture> [Unchanged shares incorrectly restart the pulse](https://github.com/tmathura/claude-runway/pull/203#discussion_r5060271070) · New
</details>

<details>
<summary><strong>What changed in this PR</strong></summary>

Adds a slow pulse to Runway’s high recent-pace warning, making it easier to notice without changing the band’s text or width.

**Changes:**
- Reuses the animation runner for bounded pulses and lifecycle cancellation.
- Adds timing, styling, and lifecycle tests.
- Documents the behavior and updates release versions to 0.6.0.

| File | Description |
| ---- | ----------- |
| `tests/​limits.test.ts` | Tests pulse duration and styling. |
| `tests/​layout.test.ts` | Checks stable width and ordering. |
| `plugins/​runway/​tests/​runway.test.ts` | Tests timing and lifecycle behavior. |
| `plugins/​runway/​README.md` | Explains the warning pulse. |
| `plugins/​runway/​hooks/​runway.ts` | Integrates pulse scheduling and cancellation. |
| `plugins/​runway/​hooks/​lib/​limits.ts` | Calculates pulse steps and styles. |
| `plugins/​runway/​hooks/​lib/​layout.ts` | Passes pulse state into rendering. |
| `plugins/​runway/​CHANGELOG.md` | Records the feature release. |
| `plugins/​runway/​.claude-plugin/​plugin.json` | Updates the plugin version. |
| `package.json` | Updates the package version. |
| `package-lock.json` | Synchronizes version metadata. |
| `docs/​configuration.md` | Documents pulse timing and colours. |
| `docs/​architecture.md` | Describes animation integration. |
| `.specify/​specs/​019-pulse-recent-pace-figure/​tasks.md` | Tracks implementation tasks. |
| `.specify/​specs/​019-pulse-recent-pace-figure/​spec.md` | Defines behavior and acceptance criteria. |
| `.specify/​specs/​019-pulse-recent-pace-figure/​review.md` | Summarizes the specification. |
| `.specify/​specs/​019-pulse-recent-pace-figure/​research.md` | Records timing decisions. |
| `.specify/​specs/​019-pulse-recent-pace-figure/​plan.md` | Documents the implementation approach. |
| `.claude-plugin/​marketplace.json` | Updates marketplace versions. |
</details>

<sub>Review effort: Balanced</sub>

***

**Review (COMMENTED, on commit `d226b4edbadbc3a681d7e7f0efd76903f6860f3a`)** by `tmathura`, 2026-12-26T11:33:07Z, https://github.com/tmathura/claude-runway/pull/203#pullrequestreview-6514123620

_(empty)_

***

**Review (COMMENTED, on commit `d226b4edbadbc3a681d7e7f0efd76903f6860f3a`)** by `tmathura`, 2026-12-26T11:33:10Z, https://github.com/tmathura/claude-runway/pull/203#pullrequestreview-6514123798

_(empty)_

***

**Review thread on `plugins/runway/hooks/runway.ts` line 246 (resolved)** by `copilot-pull-request-reviewer`, 2026-12-26T11:32:03Z, https://github.com/tmathura/claude-runway/pull/203#discussion_r5060271061

`at` is captured before awaited usage/model reads and can precede a delayed or retried view update. A reading stamped 10:00 but applied at 10:01 still schedules 80 frames, so the pulse runs until 10:03 instead of stopping at 10:02. Use the current scheduling time to enforce the reading's absolute expiry, preserve the event timestamp for view ordering, and cover delayed reads/writes.

***

**Reply in the thread** by `tmathura`, 2026-12-26T11:33:07Z, https://github.com/tmathura/claude-runway/pull/203#discussion_r5060274325

Not changed. The calls between the time of the event and the write of the view read figures that Claude Code holds in memory. When they take long once, the pulse ends later by that same time, and it still ends by itself. A dim step also shows only while the pace is high at the moment of the draw.

***

**Review thread on `plugins/runway/hooks/runway.ts` line 247 (resolved)** by `copilot-pull-request-reviewer`, 2026-12-26T11:32:04Z, https://github.com/tmathura/claude-runway/pull/203#discussion_r5060271070

`withShare` appends a new object even when the share is unchanged, so this treats a repeated 85% measurement (or a newer saved 85% reading) as new and restarts the pulse. Repeating it one minute later extends the pulse to three minutes after the last rise, contrary to the PR's stated repeated-share behavior. Exclude an unchanged newest share from the restart condition and add a repeated-share test.

***

**Reply in the thread** by `tmathura`, 2026-12-26T11:33:10Z, https://github.com/tmathura/claude-runway/pull/203#discussion_r5060274450

The code is as the issue asks: "A new reading that is still high starts it again." A reading with the same share is a new reading too. The sentence in the PR text was wrong, and it is corrected now. A pulse that starts again this way ends when the pace is no longer high: with the same share, the end moves away as time passes.
