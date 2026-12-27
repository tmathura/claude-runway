---
kind: "pull"
number: 245
title: "[#222] Show the wisp at the right edge of the band"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-27T06:39:56Z"
closed_at: "2026-12-27T06:44:04Z"
merged_at: "2026-12-27T06:44:04Z"
merge_commit: "5fe7e897cc0c6cff1e260a5a7c9c031ceb379590"
head: "feature/222-wisp-at-right-edge"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/245"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: "0.16.0"
release_runs: ["v0.16.0"]
---

# PR #245: [#222] Show the wisp at the right edge of the band

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-27T06:39:56Z, https://github.com/tmathura/claude-runway/pull/245

## Problem

The mod holds the drawings of the wisp since #221, but the band is one row of text and has no place for it.

## Change

- **A new option, `Wisp` (`wisp`)**, with `off` and `water`. It is `off` by default, and any other value counts as `off`. Then the tree of the band is the same as before.
- **With `water`, the band has 3 rows:** the text in the middle row, and the calm wisp in the last 10 columns. It stands still. #223 adds the states and the motion.
- **The band goes first:** the wisp shows only with 3 rows and when every part that has a reading fits beside it. It needs 4 free columns more to appear than to stay, so the band does not change its height again and again. In every other case, and when the code of the wisp fails, the band is the one row of before.
- **One grid:** `plugins/runway/hooks/lib/grid.ts` puts the text and the wisp in one grid of cells. A dot of the wisp wins over the text in its cell, which #223 needs.
- **The card with the details of a part** stays beside the wisp and has one line when that fits. With the wisp, a full-screen terminal shows the card too, because there is a row above the text now.
- In `hooks/runway.ts`, the code that draws one part moved into two local functions, because the row and the grid both need it.
- Step 3 of the release run says how the band looks with the wisp off and on.
- This is a release: minor, 0.16.0, because the mod has a new option.

## Testing

- Claude ran on the branch: `npm ci --include=dev`, `npm run build`, `npm run test:short` (859 tests), `npm run check-version` (0.16.0) and `npm run history -- check`, all exit 0; `claude plugin validate plugins/runway`: passed; `claude plugin test plugins/runway`: 233 pass, 0 fail. No present test changed.
- New hooks tests cover the option, the width (1 to 200 columns), the height, a collapsed band, a survey, no reading, a failure and the card, on all three surfaces. The tests with the option on failed before the code was there.
- Claude looked at the band in a real full-screen session in a hidden terminal on Windows, at 6 widths: the wisp stands at the right edge, the card shows above its part and does not touch the wisp, and at 50 columns the band is one row.
- CI runs the build and the tests on Windows and Linux.
- Not checked: nobody has seen the wisp in the desktop app, in VS Code or in a terminal that is not full-screen, and the owner has not seen it in Windows Terminal yet. The long card of the cost was not seen beside the wisp.

## Plan comparison

Codex, Copilot CLI and Claude each planned this. The two reviewers saw the issue text, the text of #221 and the code of #217.

- **Same in all three:** the option `wisp` with `off` and `water`; a new pure file that puts the text and the wisp in one grid of cells; the room is counted with every part, never by dropping one; the row of today is drawn in every other case and after an error; `Box` with `mono`; a minor release.
- **No change of height again and again:** all three let the wisp come only with some free columns more than it needs to stay. Codex: 1 column. Copilot CLI: 2. Taken: 4, because the time to a reset can go from `2h1m` to `2h` and then to `1h59m`, which is 3 characters more.
- **Taken from Codex:** the memory for this is kept for each surface. The extra texts of the parts use only room that is left beside the wisp.
- **Added by Claude:** with the wisp, the card with the details of a part (#218) has one line, because the terminal shows only the one row above the text.
- **Added by the analysis and the plan review:** each cell of the drawing has its own box, so that a wide letter in the text does not move the wisp. The card has one line only when it fits, and it never covers the wisp. A full-screen terminal shows the card too with the wisp, but only the row just above the text.
- **Dropped by all three:** two boxes next to each other. #223 lets the wisp cross the text.

Analyze: clean after 10 passes; left: none

Plan review: 3 rounds, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

## Review rounds

Review round (`code-review`, Codex, Copilot CLI): 1 round, last result Codex needs-attention, Copilot CLI approve, `code-review` approve, docs check approve.

- Round 1: Codex needs-attention, 1 finding; Copilot CLI approve; `code-review` approve; docs check approve; 0 fixed, 1 rejected.
- Rejected: Codex: a draw that waits while a survey clears the memory can mark the wisp as shown again: rare case: two draws of one surface must overlap by milliseconds around a survey, and the only effect is that the wisp can come back with less than 4 spare columns, where it still fits.

PR review: 1 round, Copilot (GitHub) no open issues; CodeRabbit: not available (rate limited). The last online review that closed the loop: Copilot (GitHub), on ff1aa18.

## State

- With the wisp, a long card in a full-screen terminal shows only its last words. A wider window helps.
- Letters of a font that are wider than their cells can move the wisp when they need more room than the free columns. No such font is known.
- The motion of #223 waits for a decision of the owner in #219.

Closes #222

***

**Comment** by `coderabbitai[bot]`, 2026-12-27T06:40:07Z, https://github.com/tmathura/claude-runway/pull/245#issuecomment-8114049740

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- This is an auto-generated comment: rate limited by coderabbit.ai -->

> [!WARNING]
> ## Review limit reached
> 
> You've used all free OSS reviews for now. Wait for the free limit to reset to keep reviewing this public repository.
> 
> **Next included review available in 13 minutes.**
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
> - **Run ID**: `4bec0c1f-e342-4223-9f66-ebaf9332d6f7`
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
> Reviewing files that changed from the base of the PR and between 50f24e0dc4e84f46644948d9970285b006adb87d and ff1aa18b3ac95d77e2121c54b8fd400371ebca3a.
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
> * `.claude/skills/workflow-common/RELEASE.md`
> * `.specify/specs/222-wisp-at-right-edge/plan.md`
> * `.specify/specs/222-wisp-at-right-edge/research.md`
> * `.specify/specs/222-wisp-at-right-edge/review.md`
> * `.specify/specs/222-wisp-at-right-edge/spec.md`
> * `.specify/specs/222-wisp-at-right-edge/tasks.md`
> * `README.md`
> * `docs/architecture.md`
> * `docs/configuration.md`
> * `docs/operations.md`
> * `docs/wisp.md`
> * `package.json`
> * `plugins/runway/.claude-plugin/plugin.json`
> * `plugins/runway/CHANGELOG.md`
> * `plugins/runway/README.md`
> * `plugins/runway/hooks/lib/grid.ts`
> * `plugins/runway/hooks/lib/layout.ts`
> * `plugins/runway/hooks/lib/wisp.ts`
> * `plugins/runway/hooks/runway.ts`
> * `plugins/runway/tests/runway.test.ts`
> * `tests/grid.test.ts`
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



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=245)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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

**Comment** by `tmathura`, 2026-12-27T06:45:00Z, https://github.com/tmathura/claude-runway/pull/245#issuecomment-8114128948

Release run v0.16.0

Merge commit: 5fe7e897cc0c6cff1e260a5a7c9c031ceb379590

| Step | Result | Note |
| --- | --- | --- |
| 1 `claude plugin validate` | pass | Exit 0, "Validation passed" |
| 2 `claude plugin test` | pass | Exit 0, 233 tests passed, none failed |
| 3 The band in a real session | unsure | Nobody read the band. The owner decided to publish the releases of #211 to #224 without the reading (decision record 0020) |
| 4 CI run on the merge commit | pass | https://github.com/tmathura/claude-runway/actions/runs/52070574246 |

***

**Review (COMMENTED, on commit `ff1aa18b3ac95d77e2121c54b8fd400371ebca3a`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-27T06:43:34Z, https://github.com/tmathura/claude-runway/pull/245#pullrequestreview-6519735586

<!-- ccr-overview-v2 -->

### 🟢 Approval recommended

The optional right-edge wisp change has no active review issues blocking approval.

**No open issues** 🎉

<details>
<summary><strong>1 file not reviewed</strong></summary>

<ul>
<li><strong><code>.specify/specs/222-wisp-at-right-edge/review.md</code></strong>: Generated file</li>
</ul>
</details>

<details>
<summary><strong>What changed in this PR</strong></summary>

Adds an optional, still wisp at the right edge of the usage band, building on #221’s drawings and preparing for #223’s animation work.

**Changes:**
- Adds `wisp: off | water`, defaulting to the existing one-row band.
- Introduces three-row grid rendering, space-based fallback, and hover-card positioning.
- Adds tests and documentation and bumps the release to 0.16.0.

| File | Description |
| ---- | ----------- |
| `tests/​grid.test.ts` | Tests grid composition and space rules. |
| `README.md` | Introduces the option and terminal cards. |
| `plugins/​runway/​tests/​runway.test.ts` | Covers surfaces and fallback cases. |
| `plugins/​runway/​README.md` | Explains wisp behavior and card limitations. |
| `plugins/​runway/​hooks/​runway.ts` | Integrates grid rendering and shared part rendering. |
| `plugins/​runway/​hooks/​lib/​wisp.ts` | Exports the drawing cell type. |
| `plugins/​runway/​hooks/​lib/​layout.ts` | Exports character-width calculation. |
| `plugins/​runway/​hooks/​lib/​grid.ts` | Composes cells and checks available space. |
| `plugins/​runway/​CHANGELOG.md` | Records the feature release. |
| `plugins/​runway/​.claude-plugin/​plugin.json` | Adds configuration and updates the version. |
| `package.json` | Updates the package version. |
| `package-lock.json` | Synchronizes package versions. |
| `docs/​wisp.md` | Documents reserved drawing columns. |
| `docs/​operations.md` | Adds wisp configuration guidance. |
| `docs/​configuration.md` | Documents defaults and display requirements. |
| `docs/​architecture.md` | Describes grid rendering and fallback behavior. |
| `.specify/​specs/​222-wisp-at-right-edge/​tasks.md` | Records implementation completion. |
| `.specify/​specs/​222-wisp-at-right-edge/​spec.md` | Defines requirements and acceptance criteria. |
| `.specify/​specs/​222-wisp-at-right-edge/​research.md` | Records layout decisions and limitations. |
| `.specify/​specs/​222-wisp-at-right-edge/​plan.md` | Documents implementation scope and contracts. |
| `.claude/​skills/​workflow-common/​RELEASE.md` | Updates visual release checks. |
| `.claude-plugin/​marketplace.json` | Synchronizes marketplace versions. |
</details>

<sub>Review effort: Balanced</sub>
