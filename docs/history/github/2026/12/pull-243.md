---
kind: "pull"
number: 243
title: "[#221] Set the drawing standard and draw the wisp"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-27T05:53:53Z"
closed_at: "2026-12-27T05:58:00Z"
merged_at: "2026-12-27T05:58:00Z"
merge_commit: "f936fbf8c1ec504a1ed2d42bc785214b779c0ff0"
head: "feature/221-draw-the-wisp"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/243"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: "0.15.1"
release_runs: ["v0.15.1"]
---

# PR #243: [#221] Set the drawing standard and draw the wisp

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-27T05:53:53Z, https://github.com/tmathura/claude-runway/pull/243

## Problem

The band can get a wisp, a small flame with two eyes (#222 to #224). There is no drawing of it yet, and no rule that says how to draw one. The drawing in the issue also breaks the rule of two colours in a cell in two places, so a terminal cannot show it as it is.

## Change

- **The drawings:** `plugins/runway/hooks/lib/wisp.ts` holds eleven drawings as rows of dots: calm with the tip in three places, eyes closed, eyes wide, yellow, red, costly prompt, asleep, the ember and the small flame. A pure function in the same file changes the dots into characters with colours. It refuses a drawing that would lose a dot, and names the place.
- **The standard:** `docs/wisp.md` gives the size, the characters, the colours, the eyes and the rules, and the steps to add a drawing.
- **The picture:** [docs/wisp.svg](https://github.com/tmathura/claude-runway/blob/8da747c17d7a8d56dfcb36f203b79e43b4e6d3d9/docs/wisp.svg) shows every drawing on a dark and on a light background. `scripts/wisp-picture.mjs` makes it from the same dots, and a test fails when it is old.
- One dot on each side of the drawing in the issue changes from the light part to the body, as in the trial that the owner approved.
- Both `NOTICE` files say that an AI tool made the drawings, and credit claude-deck for the idea of such a character. No drawing and no code was copied.
- The band does not change.
- This is a release: patch, 0.15.1, because a file of the mod is new and users see nothing new.

## Testing

- Claude ran on the branch: `npm ci --include=dev`, `npm run build`, `npm run test:short` (847 tests) and `npm run check-version` (0.15.1), all exit 0; `claude plugin validate plugins/runway`: passed; `claude plugin test plugins/runway`: 220 pass, 0 fail, with no change in these tests.
- New tests check each drawing by its name, read the characters and colours back into dots, try each way to fill a cell, and give the function eight wrong drawings. One of them is the drawing of the issue. They failed before the code was there.
- Claude compared each dot and colour with the spec folder, and looked at the picture on both backgrounds in a browser.
- CI runs the build and the tests on Windows and Linux.
- Not checked: nobody has seen the characters in a real terminal, because nothing draws the wisp yet. The owner approved the trial, not these exact drawings: the ember, the small flame and the tops of four poses are new.

## Plan comparison

Codex, Copilot CLI and Claude each planned this. The two reviewers saw the issue text and the code of #217 only.

- **Same in all three:** one pure file `hooks/lib/wisp.ts` with the drawings as rows of dots, a function that changes each 2 x 2 cell into one character with colours and refuses a cell that needs more, one page with the standard, an SVG made from the same dots, and tests that show that a wrong drawing is found.
- **The drawing in the issue breaks its own rule** in two cells. Codex and Claude found this. Both change one light dot on each side into a body dot. The trial that the owner approved drew it like that.
- **Where the picture is made:** Copilot CLI: in the file of the mod. Taken: a script outside the mod, because a user never needs it. A test compares the file with the drawings, as Copilot CLI planned.
- **Release:** Copilot CLI: none, because the band does not change. Codex: by the workflow of the repo. Taken: a patch release, because `docs/development.md` asks for one for each change under `plugins/runway/`.
- **Added by the plan review:** the function refuses also rows of different length, an odd size and an unknown dot, and the tests check each drawing by its name.

Analyze: clean after 7 passes; left: none

Plan review: 2 rounds, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

## Review rounds

Review round (`code-review`, Codex, Copilot CLI): 1 round, last result Codex needs-attention, Copilot CLI approve, `code-review` approve, docs check approve.

- Round 1: Codex needs-attention, 1 finding; Copilot CLI approve; `code-review` approve; docs check approve; 0 fixed, 1 rejected.
- Rejected: Codex: the check counts the letters and not the colours, so it refuses a cell with the body, the light part and an empty dot when both have one colour: rare case: every drawing has two different colours, and a drawing with one colour writes `A` for each dot.

PR review: 1 round, Copilot (GitHub) no open issues; CodeRabbit no comments. The last online review that closed the loop: CodeRabbit, on 7c3a152.

## State

- The next step is #222, which shows the calm wisp at the right edge of the band.
- A change that the owner wants in a drawing is a new ticket.

Closes #221

***

**Comment** by `coderabbitai[bot]`, 2026-12-27T05:54:04Z, https://github.com/tmathura/claude-runway/pull/243#issuecomment-8113280687

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- recent_review_status_start -->

No actionable comments were generated in the recent review.

<!-- recent_review_status_end -->
<strong>Merge Risk:</strong> <strong><picture><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/risk-unassessed-16.svg" width="16" height="16" align="absmiddle" alt=""></picture> Minimal</strong> · up to <code>7c3a1</code> · assessed changes only

<!-- final_review_risk_start -->
<!-- final_review_risk_label
**Merge Risk:** **⚪ Minimal** · up to `7c3a1`
-->
<!-- final_review_risk_coverage:{"sourceCommitId":"7c3a152bd2806b9e5180e65115902ddf221aa731","coveredCommitId":"7c3a152bd2806b9e5180e65115902ddf221aa731","kind":"reviewed","pathFiltersExcludedFiles":true} -->

Path filters excluded changed files. This rating applies only to the assessed changes.
<!-- final_review_risk_end -->
<!-- walkthrough_start -->

<details>
<summary><strong>Walkthrough</strong></summary>
<dl>
<dd>
<br>

The change adds eleven wisp drawings, a function that validates and converts their dot patterns into colored cells, and a script that generates an SVG showing the drawings on dark and light backgrounds. It also adds tests and documentation and updates attribution and version metadata.

**Changes: Wisp drawings and rendering**

|Layer / File(s)|Summary|
|:---|:---|
|**Drawing definitions and cell validation** <br> `plugins/runway/hooks/lib/wisp.ts`, `tests/wisp.test.ts`, `docs/wisp.md`, `.specify/specs/221-draw-the-wisp/*`|The module defines named drawings and converts valid dot patterns into colored cells. It rejects invalid dimensions, symbols, and cell patterns. Tests cover conversion, validation errors, and pose differences. The standard and specification documents describe the drawings and rules.|
|**SVG generation and verification** <br> `scripts/wisp-picture.mjs`, `tests/wisp-picture.test.mjs`|The script generates SVG tiles from the drawings for dark and light panels. Tests compare generated markup with the saved picture and check that invalid drawings cause an error.|
|**Project documentation and release metadata** <br> `CLAUDE.md`, `NOTICE`, `docs/architecture.md`, `package.json`, `plugins/runway/*`|Project documentation lists the drawing module and generator. Attribution notices and the changelog are updated, and package and plugin versions change to `0.15.1`.|

<!-- change_assessment_start -->
**Estimated code review effort:** 3 (Moderate) | ~20 minutes

<!-- change_assessment_commit:"7c3a152bd2806b9e5180e65115902ddf221aa731" -->
<!-- change_assessment_priority:{"version":1,"urgency":"p3","manual":false} -->
**Change:** Other
<!-- change_assessment_end -->

### Sequence Diagram(s)

```mermaid
sequenceDiagram
  wisp.ts->>wisp-picture.mjs: Provide dot drawings
  wisp-picture.mjs->>cellsOf: Validate each drawing
  cellsOf-->>wisp-picture.mjs: Return colored cells
  wisp-picture.mjs->>docs/wisp.svg: Write dark and light panels
  tests/wisp-picture.test.mjs->>wisp-picture.mjs: Generate expected markup
  tests/wisp-picture.test.mjs->>docs/wisp.svg: Compare saved picture
```

</dd>
</dl>
</details>

<!-- walkthrough_end -->
<!-- pre_merge_checks_walkthrough_start -->

<details>
<summary><strong>Pre-merge checks: <sup><picture><img src="https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-counter-passed-14-v2.svg" width="14" height="14" align="middle" alt="Passed" title="Passed"></picture></sup> 3 · <sup><picture><img src="https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-counter-inconclusive-14-v2.svg" width="14" height="14" align="middle" alt="Inconclusive" title="Inconclusive"></picture></sup> 1</strong></summary>
<dl>
<dd>
<br>

<strong><sup><picture><img src="https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-counter-failed-14-v2.svg" width="14" height="14" align="middle" alt="Failed" title="Failed"></picture></sup> Failed checks: 1 inconclusive</strong>

| Check | Details |
| :- | :- |
| ![Inconclusive](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-inconclusive.svg)&nbsp;Linked Issues check | [`#221`] Most coding requirements have supporting evidence in the change summary. `plugins/runway/hooks/lib/wisp.ts` holds eleven named drawings: calm (three tip positions), eyes closed, eyes wide, yell…<br><br>**Resolution:** Confirm that `docs/wisp.svg` at head matches the output of `picture()` in `scripts/wisp-picture.mjs`. Confirm that it shows all eleven drawings on a light and a dark background, and that `tests/wisp-picture.test.mjs` passes at head. Exclude… |

<details>
<summary><strong><sup><picture><img src="https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-counter-passed-14-v2.svg" width="14" height="14" align="middle" alt="Passed" title="Passed"></picture></sup> Passed checks: 3 passed</strong></summary>
<dl>
<dd>
<br>

| Check | Explanation |
| :- | :- |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Description Check | Check skipped - CodeRabbit’s high-level summary is enabled. |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Title check | The title names the two main changes: the wisp drawing standard in docs/wisp.md and the eleven wisp drawings with their conversion function. It also includes the issue number, `#221`, which fits the con… |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Out of Scope Changes check | Each changed file connects to `#221` or to the repo release rules. `wisp.ts`, `wisp-picture.mjs`, and the tests implement the drawings, conversion, and picture. `docs/wisp.md`, `docs/architecture.md`, a… |

<details>
<summary><strong>Full details: Title check</strong></summary>
<dl>
<dd>
<br>

**Explanation**

The title names the two main changes: the wisp drawing standard in docs/wisp.md and the eleven wisp drawings with their conversion function. It also includes the issue number, `#221`, which fits the convention of the linked issue. The changeset covers both parts of the title, so the title is related to the main change.

</dd>
</dl>
</details>

<details>
<summary><strong>Full details: Out of Scope Changes check</strong></summary>
<dl>
<dd>
<br>

**Explanation**

Each changed file connects to `#221` or to the repo release rules. `wisp.ts`, `wisp-picture.mjs`, and the tests implement the drawings, conversion, and picture. `docs/wisp.md`, `docs/architecture.md`, and `CLAUDE.md` document the standard and the layout. The two NOTICE files implement the credit requirement. The version bumps in `package.json`, `marketplace.json`, `plugin.json`, and `CHANGELOG.md` apply the patch release that the PR says `docs/development.md` requires for changes under `plugins/runway/`. The `.specify/specs/221-draw-the-wisp/` files are the spec artifacts for `#221` and record the plan and review. The band behaviour is unchanged, which matches the issue scope, since `#222` covers band display. No change was found that is unrelated to `#221`.

</dd>
</dl>
</details>

</dd>
</dl>
</details>

<details>
<summary><strong>Full details: Linked Issues check</strong></summary>
<dl>
<dd>
<br>

**Explanation**

[`#221`] Most coding requirements have supporting evidence in the change summary. `plugins/runway/hooks/lib/wisp.ts` holds eleven named drawings: calm (three tip positions), eyes closed, eyes wide, yellow, red, costly prompt, asleep, ember, and small flame. The pure `cellsOf` function converts dots to characters and colours and rejects invalid layouts. `docs/wisp.md` is the standard, and `docs/architecture.md` links to it. Both NOTICE files credit claude-deck and state that an AI tool made the drawings. `tests/wisp.test.ts` checks names, sizes, colours, eye heights, the two-colour rule, and eight wrong drawings. The issue drawing needed one light dot on each side changed to a body dot to satisfy the two-colour rule. The issue says to start from that drawing, and the PR states the owner approved this change in the trial, so this adjustment is acceptable. The picture criterion depends on `docs/wisp.svg`, which is in the ignored files list (`!**/*.svg`). I could not read its contents. The change summary says `tests/wisp-picture.test.mjs` checks that the SVG matches `scripts/wisp-picture.mjs` output and that it contains the named drawings on dark and light backgrounds. That test is reviewable, but I did not confirm it passed at the reviewed head. The PR also reports that the characters were not checked in a real terminal. That is a manual check, so it does not affect this coding verdict.

**Resolution**

Confirm that `docs/wisp.svg` at head matches the output of `picture()` in `scripts/wisp-picture.mjs`. Confirm that it shows all eleven drawings on a light and a dark background, and that `tests/wisp-picture.test.mjs` passes at head. Excluded-file contents were not inspected; this verdict depends on that path and the `!**/*.svg` exclusion rule.

</dd>
</dl>
</details>

</dd>
</dl>
</details>

<!-- pre_merge_checks_walkthrough_end -->
<!-- tips_start -->



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=243)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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
- **Run ID**: `5d88d634-14cc-40ca-840c-5b2d48f92f24`

</dd>
</dl>
</details>

<details>
<summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/git-commit-horizontal-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/git-commit-horizontal.svg" width="16" height="16" align="absmiddle" alt=""></picture> Commits</strong></summary>
<dl>
<dd>
<br>

Reviewing files that changed from the base of the PR and between a9a52532ab22deb9439d40bd2e9db5f024390693 and 7c3a152bd2806b9e5180e65115902ddf221aa731.

</dd>
</dl>
</details>

<details>
<summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-minus-corner-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-minus-corner.svg" width="16" height="16" align="absmiddle" alt=""></picture> Files ignored due to path filters: 2</strong></summary>
<dl>
<dd>
<br>

* `docs/wisp.svg` is excluded by `!**/*.svg`
* `package-lock.json` is excluded by `!**/package-lock.json`

</dd>
</dl>
</details>

<details>
<summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner.svg" width="16" height="16" align="absmiddle" alt=""></picture> Files selected for processing: 18</strong></summary>
<dl>
<dd>
<br>

* `.claude-plugin/marketplace.json`
* `.specify/specs/221-draw-the-wisp/plan.md`
* `.specify/specs/221-draw-the-wisp/research.md`
* `.specify/specs/221-draw-the-wisp/review.md`
* `.specify/specs/221-draw-the-wisp/spec.md`
* `.specify/specs/221-draw-the-wisp/tasks.md`
* `CLAUDE.md`
* `NOTICE`
* `docs/architecture.md`
* `docs/wisp.md`
* `package.json`
* `plugins/runway/.claude-plugin/plugin.json`
* `plugins/runway/CHANGELOG.md`
* `plugins/runway/NOTICE`
* `plugins/runway/hooks/lib/wisp.ts`
* `scripts/wisp-picture.mjs`
* `tests/wisp-picture.test.mjs`
* `tests/wisp.test.ts`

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


<!-- [left out: 17784 characters of encoded text] -->

<!-- internal state end -->

***

**Comment** by `tmathura`, 2026-12-27T05:59:34Z, https://github.com/tmathura/claude-runway/pull/243#issuecomment-8113369307

Release run v0.15.1

Merge commit: f936fbf8c1ec504a1ed2d42bc785214b779c0ff0

| Step | Result | Note |
| --- | --- | --- |
| 1 `claude plugin validate` | pass | Exit 0, "Validation passed" |
| 2 `claude plugin test` | pass | Exit 0, 220 tests passed, none failed |
| 3 The band in a real session | unsure | Nobody read the band. The owner decided to publish the releases of #211 to #224 without the reading (decision record 0020) |
| 4 CI run on the merge commit | pass | https://github.com/tmathura/claude-runway/actions/runs/52065805714 |

***

**Review (COMMENTED, on commit `7c3a152bd2806b9e5180e65115902ddf221aa731`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-27T05:56:24Z, https://github.com/tmathura/claude-runway/pull/243#pullrequestreview-6519552322

<!-- ccr-overview-v2 -->

### 🟢 Approval recommended

No active review issues are reported for the wisp drawing foundation change.

**No open issues** 🎉

<details>
<summary><strong>1 file not reviewed</strong></summary>

<ul>
<li><strong><code>.specify/specs/221-draw-the-wisp/review.md</code></strong>: Generated file</li>
</ul>
</details>

<details>
<summary><strong>What changed in this PR</strong></summary>

Adds the wisp drawing foundation for future band integration, without changing the displayed band.

**Changes:**
- Adds eleven drawings and a pure, validated converter to coloured terminal cells.
- Documents the drawing standard and generates a light/dark SVG preview, with conversion and freshness tests.
- Adds artwork attribution and updates release metadata to 0.15.1.

| File | Description |
| ---- | ----------- |
| `tests/​wisp.test.ts` | Tests drawings, conversion and invalid inputs. |
| `tests/​wisp-picture.test.mjs` | Checks preview freshness and accuracy. |
| `scripts/​wisp-picture.mjs` | Generates the SVG preview. |
| `plugins/​runway/​NOTICE` | Adds mod artwork attribution. |
| `plugins/​runway/​hooks/​lib/​wisp.ts` | Defines drawings and validated cell conversion. |
| `plugins/​runway/​CHANGELOG.md` | Records the drawing foundation release. |
| `plugins/​runway/​.claude-plugin/​plugin.json` | Updates the plugin version. |
| `package.json` | Updates the package version. |
| `package-lock.json` | Synchronizes version metadata. |
| `NOTICE` | Adds artwork attribution. |
| `docs/​wisp.svg` | Shows all drawings on both backgrounds. |
| `docs/​wisp.md` | Defines the drawing standard. |
| `docs/​architecture.md` | Links the module and standard. |
| `CLAUDE.md` | Lists the preview generator. |
| `.specify/​specs/​221-draw-the-wisp/​tasks.md` | Tracks implementation tasks. |
| `.specify/​specs/​221-draw-the-wisp/​spec.md` | Defines requirements and acceptance criteria. |
| `.specify/​specs/​221-draw-the-wisp/​research.md` | Records drawing choices and constraints. |
| `.specify/​specs/​221-draw-the-wisp/​plan.md` | Documents implementation and release planning. |
| `.claude-plugin/​marketplace.json` | Updates marketplace versions. |
</details>

<sub>Review effort: Balanced</sub>
