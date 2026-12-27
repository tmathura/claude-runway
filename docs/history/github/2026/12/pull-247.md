---
kind: "pull"
number: 247
title: "[#219] Add an option for less motion"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-27T09:26:54Z"
closed_at: "2026-12-27T09:30:42Z"
merged_at: "2026-12-27T09:30:42Z"
merge_commit: "a8db5ff023aef5f97edc4c8ec5fcf09aae78c6ce"
head: "feature/219-option-for-less-motion"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/247"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: "0.17.0"
release_runs: ["v0.17.0"]
---

# PR #247: [#219] Add an option for less motion

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-27T09:26:54Z, https://github.com/tmathura/claude-runway/pull/247

## Problem

The band has three short animations: the burn of the 5-hour share, the pulse of `ends in` and the bar that empties. They ran for everybody. Nothing let a person turn them off (#219).

## Change

- A new option of the mod, `Less motion` (`lessMotion`), off by default. With it on, no animation timer starts, and the band shows each new figure at once. The redraw every 30 seconds stays.
- The mod reads only its own option. It does not read "Reduce motion" or any other setting of Claude Code. This is a decision of the owner, in decision record 0023. A person who has "Reduce motion" on must turn on this option too, and the configuration page says so.
- One function, `canPlay`, guards each place in `runway.ts` that starts an animation.
- Two new tests of the repo: one fails when the code of the mod names a way to the settings of Claude Code. The other compares the options in the code with the ones in `plugin.json`.
- Contract: one new option. The stored view and the state types do not change.
- Release: minor, 0.17.0, because the mod gets an option.

## Testing

Claude ran on the branch: `npm ci --include=dev`, `npm run build`, `npm run test:short` (862 tests, none failed), `npm run check-version` (0.17.0) and `npm run history -- check`, all exit 0. `claude plugin validate plugins/runway` passed, and its list of calls has no `$.config`. `claude plugin test plugins/runway`: 245 pass, 0 fail. The new tests with the option on failed before the code was there. CI runs the tests on Windows and Linux.

Not checked: the option in a real `/config`, and the band in a real session. Nobody reads the band before this release (decision record 0020).

## Plan comparison

Codex and Copilot CLI each wrote a plan from the task alone. Both plans agree with the merged plan on the option `lessMotion`, off by default, on the docs, the tests and the version 0.17.0.

- **Where the option acts:** one check, `canPlay`, at each place that starts an animation, as Codex planned. Copilot CLI planned a `play` that jumps to the last frame. The option would then have to go through every function between the hook and `play`.
- **From Codex:** the tests also cover a reading of another session, which comes with the look every 30 seconds, and `NOTICE` credits claude-deck for the idea.
- **Not taken from Codex:** a new line in Principle I. The mod has three options of its own already, and their plans passed the principle.
- **Changed in the plan review:** `ends in` stays red only while the forecast is urgent, as today. The tests cover each event that can start an animation. A test fails when the code of the mod names one of the two ways to the setting.
- **Changed in the work:** the plan review rejected a test for the entry in `plugin.json` (Copilot CLI). The work showed that Copilot CLI was right, so a test now compares the options in the code with the ones in `plugin.json`. A value that is not on or off never reaches the mod, because Claude Code then does not load it.

Analyze: clean after 7 passes; left: none

Plan review: 2 rounds, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

## Review rounds

Review round (`code-review`, Codex, Copilot CLI): 1 round, last result Codex needs-attention (one wording finding, fixed), Copilot CLI approve, code-review approve, docs check approve.
- Round 1: Codex needs-attention, Copilot CLI approve, code-review approve, docs check approve; 1 fixed, 0 rejected.
PR review: 1 round, Copilot (GitHub) no open issues, CodeRabbit no comments; 0 fixed, 0 rejected. The last online review that closed the loop: CodeRabbit, on 789c027.

## State

Nothing is left open. The wisp gets its motion in #223 and uses the same option.

Closes #219

***

**Comment** by `coderabbitai[bot]`, 2026-12-27T09:27:05Z, https://github.com/tmathura/claude-runway/pull/247#issuecomment-8116915883

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- recent_review_status_start -->

No actionable comments were generated in the recent review.

<!-- recent_review_status_end -->
<strong>Merge Risk:</strong> <strong><picture><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/risk-unassessed-16.svg" width="16" height="16" align="absmiddle" alt=""></picture> Minimal</strong> · up to <code>789c0</code> · assessed changes only

<!-- final_review_risk_start -->
<!-- final_review_risk_label
**Merge Risk:** **⚪ Minimal** · up to `789c0`
-->
<!-- final_review_risk_coverage:{"sourceCommitId":"789c027c215f05f59ad223c7dd860d444877d5b6","coveredCommitId":"789c027c215f05f59ad223c7dd860d444877d5b6","kind":"reviewed","pathFiltersExcludedFiles":true} -->

Path filters excluded changed files. This rating applies only to the assessed changes.
<!-- final_review_risk_end -->
<!-- walkthrough_start -->

<details>
<summary><strong>Walkthrough</strong></summary>
<dl>
<dd>
<br>

Adds a default-off `lessMotion` option to the Runway plugin. When enabled, animation starts are gated while the 30-second redraw remains. The change adds tests, documentation, decision records, and version 0.17.0 release metadata.

**Changes: Runway Less Motion**

|Layer / File(s)|Summary|
|:---|:---|
|**Option contract and behavior** <br> `plugins/runway/.claude-plugin/plugin.json`, `.specify/specs/219-option-for-less-motion/*`|Adds the default-off `lessMotion` option and specifies the expected animation behavior, testing, and implementation constraints.|
|**Animation gating and tests** <br> `plugins/runway/hooks/runway.ts`, `plugins/runway/tests/runway.test.ts`, `tests/options.test.mjs`, `tests/privacy.test.mjs`|`canPlay` now checks the option and active timer before animation updates. Tests cover enabled and default-like values, continued slow-timer updates, manifest consistency, and restricted settings references.|
|**Documentation and release updates** <br> `docs/*`, `README.md`, `NOTICE`, `plugins/runway/README.md`, `plugins/runway/CHANGELOG.md`, `plugins/runway/NOTICE`, `plugins/runway/.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`, `package.json`|Documents the option and its limits, records the decision, adds attribution, and updates release documentation and versions to 0.17.0.|

<!-- change_assessment_start -->


**Estimated code review effort:** 3 (Moderate) | ~20 minutes

<!-- change_assessment_commit:"789c027c215f05f59ad223c7dd860d444877d5b6" -->
<!-- change_assessment_priority:{"version":1,"urgency":"p2","manual":false} -->
**Change:** Feature
<!-- change_assessment_end -->

### Sequence Diagram(s)

```mermaid
sequenceDiagram
  Person->>PluginConfig: Enable lessMotion in /config
  PluginConfig-->>runway.ts: Provide the lessMotion option
  runway.ts->>canPlay: Check timer state and lessMotion
  canPlay-->>runway.ts: Allow or suppress animation updates
  runway.ts->>Band: Show the resulting figure state
```

</dd>
</dl>
</details>

<!-- walkthrough_end -->
<!-- pre_merge_checks_walkthrough_start -->

<details>
<summary><strong>Pre-merge checks: <sup><picture><img src="https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-counter-passed-14-v2.svg" width="14" height="14" align="middle" alt="Passed" title="Passed"></picture></sup> 4</strong></summary>
<dl>
<dd>
<br>

| Check | Explanation |
| :- | :- |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Title check | The title "[`#219`] Add an option for less motion" names the main change: a new off-by-default `Less motion` option that stops the band's short animations. The raw summary and objectives confirm this is… |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Linked Issues check | Details from the previous assessment are unavailable. |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Out of Scope Changes check | Details from the previous assessment are unavailable. |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Description Check | Check skipped - CodeRabbit’s high-level summary is enabled. |

<details>
<summary><strong>Full details: Title check</strong></summary>
<dl>
<dd>
<br>

**Explanation**

The title "[`#219`] Add an option for less motion" names the main change: a new off-by-default `Less motion` option that stops the band's short animations. The raw summary and objectives confirm this is the primary change, with the linked issue `#219` as its source. The issue number prefix is a minor style point and does not affect the match.

</dd>
</dl>
</details>

</dd>
</dl>
</details>

<!-- pre_merge_checks_walkthrough_end -->
<!-- tips_start -->



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=247)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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



<!-- recent_review_start -->

<h6>
<details>
<summary><strong><picture><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/info.svg" width="12" height="12" align="absmiddle" alt=""></picture> Recent review info</strong></summary>
<dl>
<dd>
<br>

<!-- review_info_content -->
<details>
<summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/cog-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/cog.svg" width="16" height="16" align="absmiddle" alt=""></picture> Run configuration</strong></summary>
<dl>
<dd>
<br>

- **Source mode**: Auto
- **Repository**: Unavailable
- **Branch**: Unavailable
- **File**: No configuration file from this repository applied
- **Commit**: Unavailable
- **Layers**: Organization UI
- **Review profile**: CHILL
- **Plan**: Advanced
- **Run ID**: `8d6c0bf2-e835-4a8f-be9b-c274fb542701`

</dd>
</dl>
</details>

<details>
<summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/git-commit-horizontal-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/git-commit-horizontal.svg" width="16" height="16" align="absmiddle" alt=""></picture> Commits</strong></summary>
<dl>
<dd>
<br>

Reviewing files that changed from the base of the PR and between 1933e6f58359785a5472895779dcce80921b95ba and 789c027c215f05f59ad223c7dd860d444877d5b6.

</dd>
</dl>
</details>

<details>
<summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-minus-corner-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-minus-corner.svg" width="16" height="16" align="absmiddle" alt=""></picture> Files ignored due to path filters: 1</strong></summary>
<dl>
<dd>
<br>

* `package-lock.json` is excluded by `!**/package-lock.json`

</dd>
</dl>
</details>

<details>
<summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner.svg" width="16" height="16" align="absmiddle" alt=""></picture> Files selected for processing: 23</strong></summary>
<dl>
<dd>
<br>

* `.claude-plugin/marketplace.json`
* `.specify/specs/219-option-for-less-motion/plan.md`
* `.specify/specs/219-option-for-less-motion/research.md`
* `.specify/specs/219-option-for-less-motion/review.md`
* `.specify/specs/219-option-for-less-motion/spec.md`
* `.specify/specs/219-option-for-less-motion/tasks.md`
* `NOTICE`
* `README.md`
* `docs/architecture.md`
* `docs/configuration.md`
* `docs/decisions/0023-an-own-option-for-less-motion.md`
* `docs/decisions/README.md`
* `docs/history/current-state.md`
* `docs/operations.md`
* `package.json`
* `plugins/runway/.claude-plugin/plugin.json`
* `plugins/runway/CHANGELOG.md`
* `plugins/runway/NOTICE`
* `plugins/runway/README.md`
* `plugins/runway/hooks/runway.ts`
* `plugins/runway/tests/runway.test.ts`
* `tests/options.test.mjs`
* `tests/privacy.test.mjs`

</dd>
</dl>
</details>

**Included review availability:** This review used your included allowance. Your plan provides up to 1 included review per hour; 0 remain after this review.

</dd>
</dl>
</details>
</h6>

<!-- recent_review_end -->


<!-- internal state start -->


<!-- [left out: 18984 characters of encoded text] -->

<!-- internal state end -->

***

**Comment** by `tmathura`, 2026-12-27T09:32:22Z, https://github.com/tmathura/claude-runway/pull/247#issuecomment-8117011261

Release run v0.17.0

Merge commit: a8db5ff023aef5f97edc4c8ec5fcf09aae78c6ce

| Step | Result | Note |
| --- | --- | --- |
| 1 `claude plugin validate` | pass | Exit 0, "Validation passed" |
| 2 `claude plugin test` | pass | Exit 0, 245 tests passed, none failed |
| 3 The band in a real session | unsure | Nobody read the band. The owner decided to publish the releases of #211 to #224 without the reading (decision record 0020) |
| 4 CI run on the merge commit | pass | https://github.com/tmathura/claude-runway/actions/runs/52088428195 |

***

**Review (COMMENTED, on commit `789c027c215f05f59ad223c7dd860d444877d5b6`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-27T09:29:22Z, https://github.com/tmathura/claude-runway/pull/247#pullrequestreview-6520421882

<!-- ccr-overview-v2 -->

### 🟢 Approval recommended

No active review issues are recorded for the change adding Runway’s independent Less motion option.

**No open issues** 🎉

<details>
<summary><strong>What changed in this PR</strong></summary>

Adds Runway’s own **Less motion** option for #219, disabling animations while preserving immediate figure updates and the 30-second refresh.

**Changes:**
- Adds `lessMotion`, off by default, with a shared animation guard.
- Adds motion, privacy, and option-consistency tests.
- Documents the independent setting and prepares release 0.17.0.

| File | Description |
| ---- | ----------- |
| `tests/​privacy.test.mjs` | Guards against Claude Code settings access. |
| `tests/​options.test.mjs` | Checks option declarations and defaults. |
| `README.md` | Lists the new option. |
| `plugins/​runway/​tests/​runway.test.ts` | Tests reduced motion and unchanged defaults. |
| `plugins/​runway/​README.md` | Explains enabling less motion. |
| `plugins/​runway/​NOTICE` | Credits claude-deck’s idea. |
| `plugins/​runway/​hooks/​runway.ts` | Guards animation starts with `canPlay`. |
| `plugins/​runway/​CHANGELOG.md` | Records release 0.17.0. |
| `plugins/​runway/​.claude-plugin/​plugin.json` | Declares the option and release version. |
| `package.json` | Updates the release version. |
| `package-lock.json` | Synchronizes package versions. |
| `NOTICE` | Adds matching attribution. |
| `docs/​operations.md` | Documents stopping animations. |
| `docs/​history/​current-state.md` | Updates the decision-record count. |
| `docs/​decisions/​README.md` | Indexes decision 0023. |
| `docs/​decisions/​0023-an-own-option-for-less-motion.md` | Explains the independent setting. |
| `docs/​configuration.md` | Documents the option and colour behaviour. |
| `docs/​architecture.md` | Describes animation eligibility. |
| `.specify/​specs/​219-option-for-less-motion/​tasks.md` | Records completed tasks. |
| `.specify/​specs/​219-option-for-less-motion/​spec.md` | Defines requirements and acceptance scenarios. |
| `.specify/​specs/​219-option-for-less-motion/​review.md` | Provides a review companion. |
| `.specify/​specs/​219-option-for-less-motion/​research.md` | Records decisions and alternatives. |
| `.specify/​specs/​219-option-for-less-motion/​plan.md` | Describes implementation and validation. |
| `.claude-plugin/​marketplace.json` | Synchronizes marketplace release versions. |
</details>

<sub>Review effort: Balanced</sub>
