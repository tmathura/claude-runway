---
kind: "pull"
number: 187
title: "[#91] Colour changed boxes on the review page"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-26T04:25:04Z"
closed_at: "2026-12-26T04:27:23Z"
merged_at: "2026-12-26T04:27:23Z"
merge_commit: "009e816a934d75e9b3c539df86b84c17f7c06e19"
head: "feature/91-colour-changed-diagram-boxes"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/187"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: null
release_runs: []
---

# PR #187: [#91] Colour changed boxes on the review page

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-26T04:25:04Z, https://github.com/tmathura/claude-runway/pull/187

## Problem

The diagrams of the spec review page did not show at a glance which box is removed, new or changed. The page also had no sign for the one thing that a reader must not miss.

## Change

Only the text of the `spec-review-page` skill, and its test:

- **Colours:** in a flowchart that compares before and after, a removed box is red, a new one is green and a changed one is yellow. The words still say what changed. A sequence diagram gets no colours.
- **Alert boxes:** at most two on a page, with a use for each kind and the form that GitHub needs.
- **What the build cannot check:** the colours, the choice of a box, and how the page looks. The owner looks at it on GitHub, in the light and the dark theme.

No mod file changes, so this is not a release.

## Testing

- `npm ci --include=dev`, `npm run build`, `npm test` (514 tests: 507 pass, 0 fail, 7 skipped), `npm run check-version`, `claude plugin validate plugins/runway` and `claude plugin test plugins/runway` (33 pass) ended with exit 0.
- A new test checks each colour and each rule of the alert boxes.
- A made-up sample went through GitHub's renderer: both alert boxes came back as alert boxes, and the diagram as a diagram block.
- Mermaid itself read a sample with the three classes, with no error and no warning.

Not checked: how the colours look in the light and the dark theme. Only a person can judge that.

## Plan comparison

Copilot CLI wrote a plan from the issue text alone. The plan of Codex is missing: its account hit the usage limit on 2026-12-25.

- **Both agree:** only the skill text changes; the exact colours for a removed, a new and a changed box; the words still say what changed; no colours in a `sequenceDiagram`; the limit, the use and the form of the alert boxes; the text says what the build cannot check; "note boxes" becomes "note fields for the reviewer"; the owner looks at the page in both themes.
- **Different:** nothing in the approach.
- **Added by the plan:** a row in the test of the skill text, and one sample that goes through GitHub's renderer.

Changed by the plan review:

- The test checks each colour line in its exact form and each rule for the alert boxes (Copilot CLI).

Rejected:

- Copilot CLI: the skill still builds HTML: this ticket starts only after #90 is merged.

Plan review: 1 round, Codex not available (usage limit), Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

## Review rounds

Review round (`code-review`, Copilot CLI): 1 round, last result: no finding changed a requirement or a contract. Codex: not available (usage limit).
- Round 1: Copilot CLI needs-attention, code-review 1 finding, docs check approve; 1 fixed, 0 rejected.
- Rejected: none.

PR review: 1 round, no finding is left. The last online review that closed the loop: Copilot (GitHub), on f80e44d. CodeRabbit: not available (skipped by the owner, out of credits).
- Round 1: Copilot (GitHub) no open issue, and it asks for a look by a person at the light and the dark theme (see "Not checked"); 0 fixed, 0 rejected.

## State

Nothing is left open.

Closes #91

***

**Comment** by `coderabbitai[bot]`, 2026-12-26T04:25:12Z, https://github.com/tmathura/claude-runway/pull/187#issuecomment-8084474382

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- This is an auto-generated comment: rate limited by coderabbit.ai -->

> [!WARNING]
> ## Review limit reached
> 
> You've used all free OSS reviews for now. Wait for the free limit to reset to keep reviewing this public repository.
> 
> **Next included review available in 16 minutes.**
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
> - **Run ID**: `ac308ffe-38a5-47fb-b2d3-1010eb771630`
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
> Reviewing files that changed from the base of the PR and between 504d11375746d14a4271653aad5e0de949c1363b and f80e44d57d4769cc53361e4713db5a3301aeabfa.
> 
> </dd>
> </dl>
> </details>
> 
> <details>
> <summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner.svg" width="16" height="16" align="absmiddle" alt=""></picture> Files selected for processing: 2</strong></summary>
> <dl>
> <dd>
> <br>
> 
> * `.claude/skills/spec-review-page/SKILL.md`
> * `tests/spec-review-page.test.mjs`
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



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=187)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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

**Review (COMMENTED, on commit `f80e44d57d4769cc53361e4713db5a3301aeabfa`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-26T04:26:44Z, https://github.com/tmathura/claude-runway/pull/187#pullrequestreview-6512336047

<!-- ccr-overview-v2 -->

### 🔵 Needs a closer look

The required visual checks of coloured diagrams and alert boxes in GitHub’s light and dark themes remain unperformed and require owner verification.

**No open issues** 🎉

<details>
<summary><strong>What changed in this PR</strong></summary>

Updates the spec review-page guidance to make changed diagram boxes and key information easier to identify. No runtime mod files change.

**Changes:**
- Defines flowchart colours and rules for up to two GitHub alert boxes.
- Requires owner visual checks in both themes and adds tests for the guidance.

| File | Description |
| ---- | ----------- |
| `tests/​spec-review-page.test.mjs` | Checks colour definitions and alert-box rules. |
| `.claude/​skills/​spec-review-page/​SKILL.md` | Adds colour, alert-box and visual-check guidance; clarifies prohibited reviewer controls. |
</details>

<sub>Review effort: Balanced</sub>
