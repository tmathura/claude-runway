---
kind: "pull"
number: 193
title: "[#13] Show the save after a turn in the diagram"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-26T05:24:37Z"
closed_at: "2026-12-26T05:26:59Z"
merged_at: "2026-12-26T05:26:58Z"
merge_commit: "62977bbe2c8c6059e4b7f9fb431954baf2e5edcc"
head: "feature/13-limits-save-architecture-diagram"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/193"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: null
release_runs: []
---

# PR #193: [#13] Show the save after a turn in the diagram

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-26T05:24:37Z, https://github.com/tmathura/claude-runway/pull/193

## Problem

The diagram "From an event to the view" in `docs/architecture.md` showed the save of the limits only after `session.measure`. In the code, the end of a turn of the main thread does the same (`follow` in `plugins/runway/hooks/runway.ts`). A reader could think that an answer never writes the saved reading.

## Change

- The `turn.complete` block shows that the limits and the cost in the view change too, and that the limits are saved or deleted as after a measure.
- The rule for which limits are saved stays in `docs/configuration.md` only.

Steps of the diagram that were compared with the code, and that are right as they are:

- `session.start`: read the saved limits, change the view, start the timer, and read again before a delete;
- `session.measure`: change the view, save or delete;
- `session.compact`: only after it happened, and only in the main thread;
- `session.end`: clear or resume resets the figures of the conversation, any other reason stops the timer.

The diagram does not show the count of the agents. The text below it does.

No code changes, so this is not a release.

## Testing

- `npm ci --include=dev`, `npm run build`, `npm test` (514 tests: 507 pass, 0 fail, 7 skipped), `npm run check-version`, `claude plugin validate plugins/runway` and `claude plugin test plugins/runway` (33 pass) ended with exit 0.
- Mermaid read all 3 diagrams of `docs/architecture.md` with no error, and none has a `;`.

Not checked: how the diagram looks on GitHub.

## Plan comparison

Copilot CLI wrote a plan from the issue text alone. The plan of Codex is missing: its account hit the usage limit on 2026-12-25.

- **Both agree:** only the `turn.complete` block of the diagram changes, with the limits in the view line and one new line for the save or delete of the saved reading. No code changes.
- **Different:** Copilot CLI also wants a shorter text at `session.measure`. The plan keeps that line: it is right, and the new line points to it.
- **Taken from Copilot CLI:** nothing new.

Changed by the plan review:

- The PR names each step of the diagram that was compared with the code (Copilot CLI).

Rejected:

- Copilot CLI: the `session.compact` step must name the compactions that change nothing: the step says "after it happened, main thread", and a compaction made ahead of time or skipped has not happened.

Plan review: 1 round, Codex not available (usage limit), Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

## Review rounds

Review round (`code-review`, Copilot CLI): 1 round, last result: every reviewer approves. Codex: not available (usage limit).
- Round 1: Copilot CLI approve, code-review approve, docs check approve; 0 fixed, 0 rejected.
- Rejected: none.

PR review: 1 round, no finding is left. The last online review that closed the loop: Copilot (GitHub), on 5cedd61. CodeRabbit: not available (skipped by the owner, out of credits).
- Round 1: Copilot (GitHub) approve; 0 fixed, 0 rejected.

## State

Nothing is left open.

Closes #13

***

**Comment** by `coderabbitai[bot]`, 2026-12-26T05:24:43Z, https://github.com/tmathura/claude-runway/pull/193#issuecomment-8085484845

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- This is an auto-generated comment: rate limited by coderabbit.ai -->

> [!WARNING]
> ## Review limit reached
> 
> You've used all free OSS reviews for now. Wait for the free limit to reset to keep reviewing this public repository.
> 
> **Next included review available in 23 minutes.**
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
> - **Run ID**: `62348661-5837-4ab1-af14-b710cc37df0e`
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
> Reviewing files that changed from the base of the PR and between 3c25715a95bdd1ba2bc6c40c8904a3fa464d2c6b and 5cedd610f423f52a4c1a895f516630fe580a8211.
> 
> </dd>
> </dl>
> </details>
> 
> <details>
> <summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner.svg" width="16" height="16" align="absmiddle" alt=""></picture> Files selected for processing: 1</strong></summary>
> <dl>
> <dd>
> <br>
> 
> * `docs/architecture.md`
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



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=193)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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

**Review (COMMENTED, on commit `5cedd610f423f52a4c1a895f516630fe580a8211`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-26T05:26:09Z, https://github.com/tmathura/claude-runway/pull/193#pullrequestreview-6512586466

<!-- ccr-overview-v2 -->

### 🟢 Approval recommended

No active review issues are reported for the documentation-only architecture diagram update.

**No open issues** 🎉

<details>
<summary><strong>What changed in this PR</strong></summary>

Updates the architecture diagram for #13 to reflect the existing behavior after a main-thread turn completes. No runtime code changes.

**Changes:**
- Shows limits and cost updates after `turn.complete`.
- Shows the saved limits being saved or deleted, while keeping persistence rules in `docs/configuration.md`.

| File | Description |
| ---- | ----------- |
| `docs/​architecture.md` | Aligns the turn-completion diagram with existing view updates and limits persistence. |
</details>

<sub>Review effort: Balanced</sub>
