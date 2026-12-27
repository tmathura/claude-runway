---
kind: "pull"
number: 239
title: "[#215] Add an option to count only workdays in the 7-day pace"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-27T04:35:07Z"
closed_at: "2026-12-27T04:39:21Z"
merged_at: "2026-12-27T04:39:21Z"
merge_commit: "9f99a4967165ffb1ee2abf038a3fd903a98712e1"
head: "feature/215-count-only-workdays"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/239"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: "0.14.0"
release_runs: ["v0.14.0"]
---

# PR #239: [#215] Add an option to count only workdays in the 7-day pace

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-27T04:35:07Z, https://github.com/tmathura/claude-runway/pull/239

## Problem

The `7d` part compares the use with all 7 days of the week. A person who works from Monday to Friday gets a warning in a normal week, although the limit lasts.

## Change

- **New option** `workdays` (`Count only workdays` in `/config`), off by default. With it on, the time in the pace of the `7d` part counts Monday to Friday only, as whole days in the time zone of the computer. It changes the bar, the colour, `ends in`, the share at the reset and the message for a red `7d` part.
- The share used and the time to the reset stay the real figures. The text and the colours of the `5h` part do not change. With the option off, the band is the same as before.
- `plugins/runway/hooks/lib/workdays.ts` (new): the workday time between two moments, and the moment at which such a time has passed. It goes from one local midnight to the next, so days of 23 and 25 hours are right.
- `plugins/runway/hooks/lib/limits.ts`, `alerts.ts`, `layout.ts` and `plugins/runway/hooks/runway.ts` give the option on as an argument. Nothing new is saved.
- Docs: both READMEs, `docs/configuration.md`, `docs/architecture.md`, `docs/operations.md`. Both `NOTICE` files credit token-weather-usage for the idea. No code was copied.
- This is a release: minor, 0.14.0, because the mod has a new option.

## Testing

- Claude ran on the branch: `npm ci --include=dev`, `npm run build`, `npm run test:short` (750 tests) and `npm run check-version` (0.14.0), all exit 0; `claude plugin validate plugins/runway`: passed; `claude plugin test plugins/runway`: 218 pass, 0 fail.
- New tests: `tests/workdays.test.ts` runs in the time zone of Cairo, where summer time starts and ends on a workday. It covers a start in the middle of a day, a weekend at each end of the window, and both changes of summer time. `tests/alerts.test.ts` and `plugins/runway/tests/runway.test.ts` check that the option reaches the band and the message. They failed before the code change. No test on `main` changed.
- A script outside the repo compared the old and the new `7d` and `5h` parts with the option off on 1,078,984 readings: no difference.
- CI runs the build and the tests on Windows and Linux.
- Not checked: nobody has seen this version of the band, or the switch in `/config`, in a real session (decision record 0020).

## Plan comparison

Codex, Copilot CLI and Claude each planned this. The two reviewers saw the issue text and the code of #214 only.

- **Same in all three:** one boolean option, off by default, given to the pure functions as an argument. The time goes from one local midnight to the next, so days of 23 and 25 hours are right. It changes the bar, the colour, `ends in` and the share at the reset of the `7d` part. The time to the reset stays real. A minor release.
- **What `ends in` shows:** Codex: workday time, so that it is steady in a weekend. Copilot CLI: real time. Taken: real time, because a person compares it with the reset time next to it.
- **What red means:** neither plan says it. Taken: an end within 24 hours of workday time. With real time, the part would turn red on a Sunday while nothing changed.
- **The start of the forecast:** 24 hours of workday time in place of one full day.
- **Where the code is:** both reviewers want it in `limits.ts`. Taken: a small file of its own, `workdays.ts`, because it needs tests with a fixed time zone.
- **From the plan review:** the window is always the 168 hours before the reset. The text and the colours of the `5h` part stay the same, but its place follows the other parts, as today. In a weekend the part stays the same only while the use stays the same and the window runs.

Analyze: clean after 7 passes; left: none

Plan review: 2 rounds, Codex needs-attention, Copilot CLI approve; exit: no finding changed a requirement or a contract

## Review rounds

Review round (`code-review`, Codex, Copilot CLI): 2 rounds, last result Codex approve, Copilot CLI approve, `code-review` approve, docs check approve.

- Round 1: Codex needs-attention, 1 finding; Copilot CLI approve; `code-review` approve; docs check approve; 1 fixed, 0 rejected.
- Round 2: all approve; 0 fixed, 0 rejected.

PR review: 1 round. Copilot (GitHub): approve, no open issues. CodeRabbit: not available (rate limited). The last online review that closed the loop: Copilot (GitHub), on f6dffc0.

- Round 1: Copilot (GitHub) approve; 0 fixed, 0 rejected.

## State

- With the option on, `ends in` is a real time and red means less than 24 hours of workday time. So on a Friday evening the part can be red and say `ends in 2d8h`.
- One switch only: no other days, no work hours and no holidays. That waits until a person asks for it.

Closes #215

***

**Comment** by `coderabbitai[bot]`, 2026-12-27T04:35:17Z, https://github.com/tmathura/claude-runway/pull/239#issuecomment-8111992154

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- This is an auto-generated comment: rate limited by coderabbit.ai -->

> [!WARNING]
> ## Review limit reached
> 
> You've used all free OSS reviews for now. Wait for the free limit to reset to keep reviewing this public repository.
> 
> **Next included review available in 6 minutes.**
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
> - **Run ID**: `6d87aef9-5a20-4602-9716-c668ddfd574b`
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
> Reviewing files that changed from the base of the PR and between 3c64ce3aebb2eb2b2a977897bd52a99ffe4b2b44 and f6dffc034f8fb1aa30208f2d19a119554d7b335e.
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
> <summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner.svg" width="16" height="16" align="absmiddle" alt=""></picture> Files selected for processing: 24</strong></summary>
> <dl>
> <dd>
> <br>
> 
> * `.claude-plugin/marketplace.json`
> * `.specify/specs/215-count-only-workdays/plan.md`
> * `.specify/specs/215-count-only-workdays/research.md`
> * `.specify/specs/215-count-only-workdays/review.md`
> * `.specify/specs/215-count-only-workdays/spec.md`
> * `.specify/specs/215-count-only-workdays/tasks.md`
> * `NOTICE`
> * `README.md`
> * `docs/architecture.md`
> * `docs/configuration.md`
> * `docs/operations.md`
> * `package.json`
> * `plugins/runway/.claude-plugin/plugin.json`
> * `plugins/runway/CHANGELOG.md`
> * `plugins/runway/NOTICE`
> * `plugins/runway/README.md`
> * `plugins/runway/hooks/lib/alerts.ts`
> * `plugins/runway/hooks/lib/layout.ts`
> * `plugins/runway/hooks/lib/limits.ts`
> * `plugins/runway/hooks/lib/workdays.ts`
> * `plugins/runway/hooks/runway.ts`
> * `plugins/runway/tests/runway.test.ts`
> * `tests/alerts.test.ts`
> * `tests/workdays.test.ts`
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



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=239)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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

**Comment** by `tmathura`, 2026-12-27T04:40:21Z, https://github.com/tmathura/claude-runway/pull/239#issuecomment-8112075633

Release run v0.14.0

Merge commit: 9f99a4967165ffb1ee2abf038a3fd903a98712e1

| Step | Result | Note |
| --- | --- | --- |
| 1 `claude plugin validate` | pass | Exit 0, "Validation passed" |
| 2 `claude plugin test` | pass | Exit 0, 218 tests passed, none failed |
| 3 The band in a real session | unsure | Nobody read the band. The owner decided to publish the releases of #211 to #224 without the reading (decision record 0020) |
| 4 CI run on the merge commit | pass | https://github.com/tmathura/claude-runway/actions/runs/52057939315 |

***

**Review (COMMENTED, on commit `f6dffc034f8fb1aa30208f2d19a119554d7b335e`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-27T04:38:35Z, https://github.com/tmathura/claude-runway/pull/239#pullrequestreview-6519233762

<!-- ccr-overview-v2 -->

### 🟢 Approval recommended

No active review issues require changes to the optional workday-only pacing feature.

**No open issues** 🎉

<details>
<summary><strong>What changed in this PR</strong></summary>

Adds an optional workday-only clock for Runway’s 7-day pace, addressing misleading warnings for Monday–Friday usage.

**Changes:**
- Adds a default-off `/config` switch using local workdays, including daylight-saving changes.
- Applies workday timing to 7-day forecasts and alerts while preserving actual usage, reset countdowns and 5-hour behavior.
- Adds tests, documentation and attribution for the 0.14.0 release.

| File | Description |
| ---- | ----------- |
| `tests/​workdays.test.ts` | Tests workday timing, weekends and daylight-saving transitions. |
| `tests/​alerts.test.ts` | Tests workday alerts and urgency ordering. |
| `README.md` | Introduces the workdays option. |
| `plugins/​runway/​tests/​runway.test.ts` | Tests option propagation to displays and messages. |
| `plugins/​runway/​README.md` | Explains workday forecasts. |
| `plugins/​runway/​NOTICE` | Credits the feature’s inspiration. |
| `plugins/​runway/​hooks/​runway.ts` | Reads and forwards the option. |
| `plugins/​runway/​hooks/​lib/​workdays.ts` | Calculates workday durations and forecast times. |
| `plugins/​runway/​hooks/​lib/​limits.ts` | Applies workday timing to 7-day pace. |
| `plugins/​runway/​hooks/​lib/​layout.ts` | Passes the option into rendering. |
| `plugins/​runway/​hooks/​lib/​alerts.ts` | Applies workday timing to alerts. |
| `plugins/​runway/​CHANGELOG.md` | Records the 0.14.0 release. |
| `plugins/​runway/​.claude-plugin/​plugin.json` | Declares the switch and updates the version. |
| `package.json` | Updates the package version. |
| `package-lock.json` | Synchronizes package versions. |
| `NOTICE` | Credits the workday-option idea. |
| `docs/​operations.md` | Explains how to enable workdays. |
| `docs/​configuration.md` | Documents the switch and timing rules. |
| `docs/​architecture.md` | Documents the workday calculation module. |
| `.specify/​specs/​215-count-only-workdays/​tasks.md` | Tracks implementation tasks. |
| `.specify/​specs/​215-count-only-workdays/​spec.md` | Defines requirements and acceptance scenarios. |
| `.specify/​specs/​215-count-only-workdays/​review.md` | Summarizes the feature for review. |
| `.specify/​specs/​215-count-only-workdays/​research.md` | Records timing and integration decisions. |
| `.specify/​specs/​215-count-only-workdays/​plan.md` | Describes implementation and validation. |
| `.claude-plugin/​marketplace.json` | Updates marketplace versions. |
</details>

<sub>Review effort: Balanced</sub>
