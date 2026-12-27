---
kind: "pull"
number: 241
title: "[#218] Show the details of a part when the pointer is on it"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-27T05:23:05Z"
closed_at: "2026-12-27T05:27:13Z"
merged_at: "2026-12-27T05:27:13Z"
merge_commit: "cac345c7d8aa60d76bdddef9b06cea2835245b52"
head: "feature/218-details-on-hover"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/241"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: "0.15.0"
release_runs: ["v0.15.0"]
---

# PR #241: [#218] Show the details of a part when the pointer is on it

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-27T05:23:05Z, https://github.com/tmathura/claude-runway/pull/241

## Problem

The band has one row, so each part shows its shortest text. There is no place for a figure that is useful but not urgent: the clock time of a reset, the time when the cache goes cold, or what the brackets in the cost part mean.

## Change

- **A card with details** for the `5h`, `7d`, `cache` and cost parts. It is hidden, and the surface shows it above the part while the pointer is on the part. The mod gets no call for it.
  - `5h`, `7d`: the clock time of the reset, and the forecast in words.
  - `cache`: the clock time when it goes cold, and how much came from the cache at the last count. No card after a model change.
  - Cost: what each figure in the brackets means.
- A clock time is the time of the computer, with 24 hours, rounded to the minute, with the day when it is not today.
- A detail with no reading has no line. The row itself does not change: not its texts, its colours, its width or its order.
- The texts come from the pure files in `plugins/runway/hooks/lib/`. `layout.ts` gives the card its width and its place, so that it stays inside the columns of the band. `plugins/runway/hooks/runway.ts` draws it.
- Docs: both READMEs, `docs/architecture.md`, `docs/configuration.md`. Both `NOTICE` files credit token-weather-usage for the idea. No code was copied.
- This is a release: minor, 0.15.0, because the mod shows something new.

What the hover does on each surface:

| Surface | Card | How it is known |
| --- | --- | --- |
| Terminal, full screen | Is cut off: nothing of it shows. The band is as before | Tried on 2026-12-27 with a test mod |
| Terminal, main screen | Does not show | The type file of the mod API. Not tried |
| Desktop app | Shows | token-weather-usage draws its card in this way there. Not tried with this mod |
| VS Code | Does not show | The mods reference: the extension ignores the hover. Not tried |

## Testing

- Claude ran on the branch: `npm ci --include=dev`, `npm run build`, `npm run test:short` (806 tests) and `npm run check-version` (0.15.0), all exit 0; `claude plugin validate plugins/runway`: passed; `claude plugin test plugins/runway`: 220 pass, 0 fail.
- New tests cover each line of each card, each missing reading, the clock times, the place of a card at each edge of the band, and the tree on every surface. They failed before the code change. In `plugins/runway/tests/runway.test.ts`, the tests that read all texts of the band leave out the hidden cards now, as the issue allows. What they check in the row is the same.
- Claude drew the band of this branch in a hidden terminal of 140 columns with the `5h` and `7d` parts: one row, as before.
- CI runs the build and the tests on Windows and Linux.
- Not checked: nobody has seen the card in the desktop app, the only surface that shows it. The tests prove the tree that the mod gives, not how the app draws it. The owner releases this version without that look (decision record 0020), and the mod's README says so.

## Plan comparison

Codex, Copilot CLI and Claude each planned this. The two reviewers saw the issue text and the code of #214 only.

- **Same in all three:** each part carries its lines of details from the pure functions. The width, the order and the drop rules do not read them. The card is a hidden `Box` inside the `Box` of its part, and the surface shows it with the `hover` style. One tree for every surface. A minor release.
- **The terminal:** Copilot CLI: no pointer there. Codex: to try, because the band can cut the card off. Claude tried it in a hidden terminal: the hover works, and a card above the row is cut off. A card on the row itself shows, but it covers the parts next to it. Taken: above the row, so there is no card in the terminal.
- **VS Code:** Codex found in the docs that the extension ignores the hover. Claude read the page: `display` is not ignored, so the card stays hidden there.
- **So the card shows in the desktop app only.** The issue allows this: the band is the same as today on the other two.
- **Clock times:** 24 hours, with the day of the week when it is not today. Rounded to the minute.
- **Added by the analysis and the plan review:** the card has a background, one line for each detail and at most the width of the band, and moves to the left near the right edge. No card for the cache after a model change. The cache line says "at the last count", and the 5-hour line says "since an earlier reading", because the first prompt counts from the start of the session. No test here can prove how the desktop app draws the card, so the PR and the mod's README say that nobody has seen it there.

Analyze: clean after 11 passes; left: none

Plan review: 3 rounds, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

## Review rounds

Review round (`code-review`, Codex, Copilot CLI): 3 rounds, last result Codex needs-attention, Copilot CLI approve, `code-review` approve, docs check approve.

- Round 1: Codex needs-attention, 1 finding; Copilot CLI needs-attention, 1 finding; `code-review` approve; docs check approve; 0 fixed, 2 rejected.
- Round 2: Codex needs-attention, 1 finding; Copilot CLI approve; `code-review` approve; docs check approve; 1 fixed, 0 rejected.
- Round 3: Codex needs-attention, 1 finding; Copilot CLI approve; `code-review` approve; docs check approve; 0 fixed, 1 rejected.
- Rejected: Copilot CLI: the hidden card cannot get the hover that opens it: wrong: the type file of the mod API says that the hover of an element applies while the pointer is on the nearest `Box` with a key, and gives this form for a card. A test mod in a terminal showed a hidden card in this way.
- Rejected: Codex: after a turn with no cost reading, the card can call the cost of two prompts the cost of the last one: rare case: the row shows the same figure today, and the README describes it with the same words.
- Rejected: Codex: in the hour that repeats when summer time ends, the clock time of the end and of the reset can look out of order: rare case: it is one hour a year, and the countdown in the row stays right.

PR review: 1 round, Copilot (GitHub) no open issues; CodeRabbit: not available (rate limited). The last online review that closed the loop: Copilot (GitHub), on 22855aa.

- Round 1: Copilot (GitHub) no open issues, with a note that nobody tried the card in the desktop app, which **Testing** says too; 0 fixed, 0 rejected.

## State

- The place of the card is counted in characters. The desktop app has letters of different widths, so there it is near, not exact.
- In the one hour that repeats when summer time ends, a clock time in the card can mean either of the two hours. The countdown in the row stays right.
- When the card is cut off or hard to read in the desktop app, that needs its own ticket. The band does not depend on it.

Closes #218

***

**Comment** by `coderabbitai[bot]`, 2026-12-27T05:23:25Z, https://github.com/tmathura/claude-runway/pull/241#issuecomment-8112780200

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- This is an auto-generated comment: rate limited by coderabbit.ai -->

> [!WARNING]
> ## Review limit reached
> 
> You've used all free OSS reviews for now. Wait for the free limit to reset to keep reviewing this public repository.
> 
> **Next included review available in 22 minutes.**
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
> - **Run ID**: `fe99c4c2-fa2d-48bd-b10c-515603c862a6`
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
> Reviewing files that changed from the base of the PR and between 0a81fe3e5808e8a8fc4fc9074bee42623f189385 and 22855aa712f42620d8859ef2b92b2ec06a0db206.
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
> <summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner.svg" width="16" height="16" align="absmiddle" alt=""></picture> Files selected for processing: 28</strong></summary>
> <dl>
> <dd>
> <br>
> 
> * `.claude-plugin/marketplace.json`
> * `.specify/specs/218-details-on-hover/plan.md`
> * `.specify/specs/218-details-on-hover/research.md`
> * `.specify/specs/218-details-on-hover/review.md`
> * `.specify/specs/218-details-on-hover/spec.md`
> * `.specify/specs/218-details-on-hover/tasks.md`
> * `NOTICE`
> * `README.md`
> * `docs/architecture.md`
> * `docs/configuration.md`
> * `package.json`
> * `plugins/runway/.claude-plugin/plugin.json`
> * `plugins/runway/CHANGELOG.md`
> * `plugins/runway/NOTICE`
> * `plugins/runway/README.md`
> * `plugins/runway/hooks/lib/cache.ts`
> * `plugins/runway/hooks/lib/format.ts`
> * `plugins/runway/hooks/lib/layout.ts`
> * `plugins/runway/hooks/lib/limits.ts`
> * `plugins/runway/hooks/lib/meters.ts`
> * `plugins/runway/hooks/lib/view.ts`
> * `plugins/runway/hooks/runway.ts`
> * `plugins/runway/tests/runway.test.ts`
> * `tests/cache.test.ts`
> * `tests/format.test.ts`
> * `tests/layout.test.ts`
> * `tests/limits.test.ts`
> * `tests/meters.test.ts`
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



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=241)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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

**Comment** by `tmathura`, 2026-12-27T05:28:25Z, https://github.com/tmathura/claude-runway/pull/241#issuecomment-8112861663

Release run v0.15.0

Merge commit: cac345c7d8aa60d76bdddef9b06cea2835245b52

| Step | Result | Note |
| --- | --- | --- |
| 1 `claude plugin validate` | pass | Exit 0, "Validation passed" |
| 2 `claude plugin test` | pass | Exit 0, 220 tests passed, none failed |
| 3 The band in a real session | unsure | Nobody read the band. The owner decided to publish the releases of #211 to #224 without the reading (decision record 0020) |
| 4 CI run on the merge commit | pass | https://github.com/tmathura/claude-runway/actions/runs/52062754110 |

***

**Review (COMMENTED, on commit `22855aa712f42620d8859ef2b92b2ec06a0db206`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-27T05:26:23Z, https://github.com/tmathura/claude-runway/pull/241#pullrequestreview-6519430562

<!-- ccr-overview-v2 -->

### 🔵 Needs a closer look

The desktop app remains untested, requiring a human check of card hover activation, wrapping, clipping, placement, and row layout that tree tests cannot verify.

**No open issues** 🎉

<details>
<summary><strong>1 file not reviewed</strong></summary>

<ul>
<li><strong><code>.specify/specs/218-details-on-hover/review.md</code></strong>: Generated file</li>
</ul>
</details>

<details>
<summary><strong>What changed in this PR</strong></summary>

Adds hover detail cards to Runway’s usage band for issue #218, preserving the visible row and its layout. Cards are intended for the desktop app; actual desktop rendering remains unverified.

**Changes:**
- Adds reset, forecast, cache and cost details through pure functions.
- Positions hidden cards within band boundaries and tests text, placement and surface trees.
- Documents surface limitations, credits the idea and updates the release to 0.15.0.

| File | Description |
| ---- | ----------- |
| `tests/​meters.test.ts` | Tests cost explanations and missing details. |
| `tests/​limits.test.ts` | Tests reset and forecast details. |
| `tests/​layout.test.ts` | Tests card placement and unchanged row layout. |
| `tests/​format.test.ts` | Tests local clock formatting and rounding. |
| `tests/​cache.test.ts` | Tests cache details and missing readings. |
| `README.md` | Introduces desktop hover cards. |
| `plugins/​runway/​tests/​runway.test.ts` | Tests card trees across surfaces. |
| `plugins/​runway/​README.md` | Documents cards and desktop verification limits. |
| `plugins/​runway/​NOTICE` | Credits the hover-card idea. |
| `plugins/​runway/​hooks/​runway.ts` | Draws hidden cards within keyed parts. |
| `plugins/​runway/​hooks/​lib/​view.ts` | Adds optional part details. |
| `plugins/​runway/​hooks/​lib/​meters.ts` | Generates cost explanations. |
| `plugins/​runway/​hooks/​lib/​limits.ts` | Generates reset and forecast details. |
| `plugins/​runway/​hooks/​lib/​layout.ts` | Calculates card width and position. |
| `plugins/​runway/​hooks/​lib/​format.ts` | Adds local clock formatting. |
| `plugins/​runway/​hooks/​lib/​cache.ts` | Generates expiry and cache-share details. |
| `plugins/​runway/​CHANGELOG.md` | Records the 0.15.0 feature. |
| `plugins/​runway/​.claude-plugin/​plugin.json` | Updates the plugin version. |
| `package.json` | Updates the package version. |
| `package-lock.json` | Synchronizes lockfile versions. |
| `NOTICE` | Adds repository-level attribution. |
| `docs/​configuration.md` | Documents surface behavior and local times. |
| `docs/​architecture.md` | Describes detail generation and rendering. |
| `.specify/​specs/​218-details-on-hover/​tasks.md` | Records implementation tasks. |
| `.specify/​specs/​218-details-on-hover/​spec.md` | Defines behavior and acceptance criteria. |
| `.specify/​specs/​218-details-on-hover/​research.md` | Records surface findings and design decisions. |
| `.specify/​specs/​218-details-on-hover/​plan.md` | Documents implementation and validation limits. |
| `.claude-plugin/​marketplace.json` | Synchronizes marketplace versions. |
</details>

<sub>Review effort: Balanced</sub>
