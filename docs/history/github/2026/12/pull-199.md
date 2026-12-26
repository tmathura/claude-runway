---
kind: "pull"
number: 199
title: "[#21] Give the calm band more colour"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-26T09:59:12Z"
closed_at: "2026-12-26T10:02:41Z"
merged_at: "2026-12-26T10:02:41Z"
merge_commit: "5807235d9e721b800dda831f13e1cfd8016cd1b8"
head: "feature/21-colour-calm-band"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/199"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: "0.4.0"
release_runs: ["v0.4.0"]
---

# PR #199: [#21] Give the calm band more colour

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-26T09:59:12Z, https://github.com/tmathura/claude-runway/pull/199

## Problem

A calm band was one row of grey and white text. Colour came only with a warning, so the parts were hard to tell apart at a glance, and a healthy limit did not look healthy.

## Change

- **Labels:** `5h`, `7d`, `ctx` and `cache` have the accent colour of the theme. A label inside a text that warns keeps the colour of the warning, as before.
- **Limit bars:** while the part is calm, each filled cell is green. Before, a calm bar could have yellow cells in the first tenth of a window.
- **Context chart:** each bar is green, yellow or red by its share of the window, with the limits of the `ctx` part (75% and 90%). The drawn height does not decide, because the chart draws the highest of the last 8 values at full height even when the context is small.
- **Cost:** a second colour that is not a warning colour.
- **Theme names:** the colours are `suggestion`, `success`, `merged`, `warning` and `error` of the type `ThemeKey`. The issue names `ThemeColorName`, but a drawn text does not take those names.
- The text and the width of the band do not change. No option, no stored field.
- **Release: minor, 0.4.0.** The look changes, and nothing breaks.

## Testing

- `npm ci --include=dev`, `npm run build`, `npm test` (579 tests: 572 pass, 0 fail, 7 skipped), `npm run check-version`, `claude plugin validate plugins/runway` and `claude plugin test plugins/runway` (62 pass) ended with exit 0.
- The tests check the style of each run in a calm, a warning and an alert case of each part. A hooks test reads the colours of a full band on each surface.

Not checked: the look in a real terminal, with a light and a dark theme. Only a person can judge it, and nobody did before this release, by the owner's decision (record 0019).

## Plan comparison

Copilot CLI wrote a plan from this issue alone, before it saw Claude's plan. The plan of Codex is missing: it is at its usage limit until 2026-12-30.

- **Agreed:** new styles in `Style` and `LOOKS` only; one run for the label and one for the figure; a bar of the chart gets its colour from its own share of the window, with 75% and 90% as the limits; `chart()` stays; `layout.ts` does not change; the same tests; release 0.4.0.
- **Different, filled cells ahead of the clock:** Copilot CLI keeps them yellow in a calm part. Claude's plan makes them green, because this issue asks for the success colour while the part is calm, and for yellow only where the band warns.
- **Different, the empty green cells:** Copilot CLI proposes a new dim green for them, next to the green filled cells. Claude's plan leaves them as they are: a dim run is drawn in the dim colour of the theme, not in a darker green, and the character already differs (`▱` and `▰`).
- **Different, the chart runs:** Copilot CLI joins bars with the same style in one run. Claude's plan has one run for each bar, as the notes of this issue say.
- **Different, `cache compacted`:** Copilot CLI keeps all of it dim. Claude's plan gives its label the accent colour, as in each calm state.
- **Taken from Copilot CLI:** the tests at 74%, 75%, 89% and 90%.
- **Changed from this issue:** the colour names come from the type `ThemeKey`, because a drawn text does not take the names of `ThemeColorName`. The labels get `suggestion` and the cost gets `merged`.

Analyze: clean after 2 passes; left: no task for the sentence in the PR: it is a step of the workflow, and the main session writes it

Plan review: 1 round, Copilot CLI needs-attention, Codex not available (usage limit); exit: no finding changed a requirement or a contract


## Review rounds

Review round (`code-review`, Codex, Copilot CLI): 1 round, last result: `code-review` approve, Copilot CLI approve, docs check approve. Codex: not available (usage limit). The loop ended because every reviewer approves.
- Round 1: Copilot CLI approve, `code-review` approve; 0 fixed, 0 rejected.
- Rejected: none.

PR review: 1 round, no finding. The last online review that closed the loop: Copilot (GitHub), on c312c82.
- Round 1: Copilot (GitHub) approve, no finding; 0 fixed, 0 rejected. CodeRabbit: not available (rate limit).

## State

Known limits, all accepted:

- The share that Claude Code reports can differ a little from the tokens divided by the window. Near 75% or 90%, the `ctx` figure and the newest bar can then have different colours.
- A calm part can show a yellow or red bar in the chart, for example after a compaction. The issue asks for this.

Closes #21

***

**Comment** by `coderabbitai[bot]`, 2026-12-26T09:59:26Z, https://github.com/tmathura/claude-runway/pull/199#issuecomment-8090273246

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- This is an auto-generated comment: rate limited by coderabbit.ai -->

> [!WARNING]
> ## Review limit reached
> 
> You've used all free OSS reviews for now. Wait for the free limit to reset to keep reviewing this public repository.
> 
> **Next included review available in 20 minutes.**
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
> - **Run ID**: `881712c3-94bd-430c-85d6-e0cbaf7c755c`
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
> Reviewing files that changed from the base of the PR and between 10cf6e003035741b9420f29aef4d6a2d7d26e1fc and c312c82679bfc13430261b254ed7a00dc5f612a1.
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
> <summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner.svg" width="16" height="16" align="absmiddle" alt=""></picture> Files selected for processing: 22</strong></summary>
> <dl>
> <dd>
> <br>
> 
> * `.claude-plugin/marketplace.json`
> * `.specify/specs/021-colour-calm-band/plan.md`
> * `.specify/specs/021-colour-calm-band/research.md`
> * `.specify/specs/021-colour-calm-band/review.md`
> * `.specify/specs/021-colour-calm-band/spec.md`
> * `.specify/specs/021-colour-calm-band/tasks.md`
> * `docs/configuration.md`
> * `package.json`
> * `plugins/runway/.claude-plugin/plugin.json`
> * `plugins/runway/CHANGELOG.md`
> * `plugins/runway/README.md`
> * `plugins/runway/hooks/lib/cache.ts`
> * `plugins/runway/hooks/lib/context.ts`
> * `plugins/runway/hooks/lib/limits.ts`
> * `plugins/runway/hooks/lib/meters.ts`
> * `plugins/runway/hooks/lib/view.ts`
> * `plugins/runway/hooks/runway.ts`
> * `plugins/runway/tests/runway.test.ts`
> * `tests/cache.test.ts`
> * `tests/context.test.ts`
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



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=199)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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

**Comment** by `tmathura`, 2026-12-26T10:03:59Z, https://github.com/tmathura/claude-runway/pull/199#issuecomment-8090355106

Release run v0.4.0

Merge commit: 5807235d9e721b800dda831f13e1cfd8016cd1b8

| Step | Result | Note |
| --- | --- | --- |
| 1 `claude plugin validate` | pass | Exit 0, "Validation passed". One warning: the plugin has no icon. |
| 2 `claude plugin test` | pass | Exit 0. 62 tests passed, 0 failed. |
| 3 The band in a real session | unsure | Not read by anybody. The owner decided on 2026-12-26 to publish without this check (decision record 0019). |
| 4 The CI run on the merge commit | pass | `success`: https://github.com/tmathura/claude-runway/actions/runs/51931921123 |

The owner decided to publish v0.4.0 without step 3. All other steps passed.

***

**Review (COMMENTED, on commit `c312c82679bfc13430261b254ed7a00dc5f612a1`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-26T10:01:42Z, https://github.com/tmathura/claude-runway/pull/199#pullrequestreview-6513759767

<!-- ccr-overview-v2 -->

### 🟢 Approval recommended

No active review issues are reported for the theme-based calm-band colour changes.

**No open issues** 🎉

<details>
<summary><strong>1 file not reviewed</strong></summary>

<ul>
<li><strong><code>.specify/specs/021-colour-calm-band/review.md</code></strong>: Generated file</li>
</ul>
</details>

<details>
<summary><strong>What changed in this PR</strong></summary>

Makes Runway’s calm band easier to scan with theme-based colours, while preserving its text, width and warning behaviour.

**Changes:**
- Adds accent labels, green calm limit bars, usage-based context chart colours and distinct cost styling.
- Adds style coverage for individual parts and full bands across supported surfaces.
- Documents the colour scheme and prepares release 0.4.0. Real-terminal appearance remains unverified.

| File | Description |
| ---- | ----------- |
| `tests/​meters.test.ts` | Checks cost and agent styles. |
| `tests/​limits.test.ts` | Checks calm and warning bar styles. |
| `tests/​context.test.ts` | Checks chart thresholds and warning styles. |
| `tests/​cache.test.ts` | Checks cache-state styles. |
| `plugins/​runway/​tests/​runway.test.ts` | Checks full-band colours across surfaces. |
| `plugins/​runway/​README.md` | Explains bar colours. |
| `plugins/​runway/​hooks/​runway.ts` | Maps styles to theme colours. |
| `plugins/​runway/​hooks/​lib/​view.ts` | Defines two new styles. |
| `plugins/​runway/​hooks/​lib/​meters.ts` | Adds distinct cost styling. |
| `plugins/​runway/​hooks/​lib/​limits.ts` | Colours labels and calm filled cells. |
| `plugins/​runway/​hooks/​lib/​context.ts` | Styles labels and individual chart bars. |
| `plugins/​runway/​hooks/​lib/​cache.ts` | Separates calm cache labels for styling. |
| `plugins/​runway/​CHANGELOG.md` | Adds 0.4.0 release notes. |
| `plugins/​runway/​.claude-plugin/​plugin.json` | Updates plugin version. |
| `package.json` | Updates package version. |
| `package-lock.json` | Synchronizes lockfile versions. |
| `docs/​configuration.md` | Documents colour meanings. |
| `.specify/​specs/​021-colour-calm-band/​tasks.md` | Records completed tasks. |
| `.specify/​specs/​021-colour-calm-band/​spec.md` | Defines behaviour and requirements. |
| `.specify/​specs/​021-colour-calm-band/​research.md` | Explains colour decisions. |
| `.specify/​specs/​021-colour-calm-band/​plan.md` | Records implementation approach. |
| `.claude-plugin/​marketplace.json` | Updates marketplace versions. |
</details>

<sub>Review effort: Balanced</sub>
