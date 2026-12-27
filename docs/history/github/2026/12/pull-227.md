---
kind: "pull"
number: 227
title: "[#220] Write the rules for a wisp in the band"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-27T00:10:50Z"
closed_at: "2026-12-27T00:13:24Z"
merged_at: "2026-12-27T00:13:24Z"
merge_commit: "9614bfb5cbad40381d1a3bb0f767ce5a7ce17e5d"
head: "feature/220-write-rules-for-a-wisp"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/227"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: null
release_runs: []
---

# PR #227: [#220] Write the rules for a wisp in the band

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-27T00:10:50Z, https://github.com/tmathura/claude-runway/pull/227

## Problem

The owner wants a small character in the band that shows what the session does. The rules did not allow it: Principle IV of the constitution says that the band is one row, Principle III says that the default answer to a new part is no, and record 0017 allows no constant animation.

## Change

- The constitution goes from 1.5.1 to 1.6.0. A new section, "The wisp", holds the rules: off by default, three rows with a fixed place of 10 columns at the right, the band goes first, motion only on an event, over the text only at a reset, only the figures of version 0.7.0, drawn as text, and own pictures.
- Principle III and Principle IV each get one line that points to that section. Their present lines do not change, so without the wisp the rules are the same as before.
- Decision record 0021 holds the nine answers of the owner and the dropped options with their reasons. Record 0017 stays in force and links to it.
- The list of the records and the current state page are built again by `npm run history -- build`.
- No file of the mod changes, so this is no release.

## Testing

- Claude ran on the branch: `npm ci --include=dev`, `npm run build`, `npm run test:short` (with the check of the history record) and `npm run check-version`, all exit 0; `claude plugin validate plugins/runway`: passed; `claude plugin test plugins/runway`: 175 pass, 0 fail.
- Each of the nine answers was compared with the constitution and with record 0021.
- Not checked: nothing in the code follows these rules yet. #221 to #224 do that.

## Plan comparison

- **All three plans agree:** version 1.6.0 of the constitution, a new record 0021 with the nine answers and the dropped options, a link from record 0017, the built pages, and no file of the mod.
- **Where the rules go:** Copilot CLI puts all wisp rules in a section of their own. Codex puts the exception in Principles III and IV and the rest in the constitution too. Taken: a section "The wisp", with one short line in Principle III and one in Principle IV, so that a reader of these principles sees the exception.
- **The reasons for two dropped options:** the issue gives no reason for rows of their own above the band and for the left edge. Codex wants to mark the reasons as a guess. Not needed: the owner gave the choice in the chat of 2026-12-26, and the record says that.
- **`NOTICE`:** Codex leaves it to #221, with the drawings. Taken.
- **Dropped:** only a decision record and no change of the constitution, because its rule of one row would then still forbid the wisp.
- **Changed in the plan review:** one rule says when the wisp is shown (it is on, three rows or more, every part with a reading fits). In every other case it goes away before a part of the band does. "Today" in answer 6 is version 0.7.0, the version of that day. The limit of 2 seconds is for every animation other than the one that crosses the band.

Plan review: 3 rounds, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

## Review rounds

Review round (`code-review`, Codex, Copilot CLI): 2 rounds, last result Codex 1 finding (fixed), Copilot CLI approve, `code-review` approve, docs check approve.
- Round 1: Codex needs-attention, 1 finding; Copilot CLI approve; `code-review` 1 finding; docs check approve; 1 fixed, 1 rejected.
- Round 2: Codex needs-attention, 1 finding; Copilot CLI approve; `code-review` approve; docs check approve; 1 fixed, 0 rejected. The loop ended here, because no finding changed a requirement or a contract.
- Rejected: Codex: the release checklist says that the band is one row: out of scope: it is right until the wisp exists. #222 has the change of that line as a requirement.

PR review: 1 round, Copilot (GitHub) approve, no findings. CodeRabbit: not available (rate limited). The last online review that closed the loop: Copilot (GitHub), on 87f5c34.

## State

Two points for later tickets: the plan of #219 checks how the choice for less motion fits Principle I, and the plan of #223 checks the same for the state "a turn runs". Nothing else is left open.

Closes #220

***

**Comment** by `coderabbitai[bot]`, 2026-12-27T00:10:58Z, https://github.com/tmathura/claude-runway/pull/227#issuecomment-8107152816

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- This is an auto-generated comment: rate limited by coderabbit.ai -->

> [!WARNING]
> ## Review limit reached
> 
> You've used all free OSS reviews for now. Wait for the free limit to reset to keep reviewing this public repository.
> 
> **Next included review available in 19 minutes.**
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
> - **Run ID**: `ff25660e-e5e1-401c-89d1-4dd38b21a1db`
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
> Reviewing files that changed from the base of the PR and between 443da550cc7e777ea89cc846fbf85ec6c28a21d8 and 87f5c346276b83c0a4ed7c9cdcc1d1de0fcf1062.
> 
> </dd>
> </dl>
> </details>
> 
> <details>
> <summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner.svg" width="16" height="16" align="absmiddle" alt=""></picture> Files selected for processing: 5</strong></summary>
> <dl>
> <dd>
> <br>
> 
> * `.specify/memory/constitution.md`
> * `docs/decisions/0017-no-constant-animation-in-the-band.md`
> * `docs/decisions/0021-a-wisp-in-the-band.md`
> * `docs/decisions/README.md`
> * `docs/history/current-state.md`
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



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=227)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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

**Review (COMMENTED, on commit `87f5c346276b83c0a4ed7c9cdcc1d1de0fcf1062`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-27T00:12:35Z, https://github.com/tmathura/claude-runway/pull/227#pullrequestreview-6518131896

<!-- ccr-overview-v2 -->

### 🟢 Approval recommended

There are no active review issues for the documentation-only wisp rules update.

**No open issues** 🎉

<details>
<summary><strong>What changed in this PR</strong></summary>

Defines the rules for an optional wisp in the band before implementation in #221–#224. This is documentation-only; no mod files change or release is introduced.

**Changes:**
- Raises the constitution to 1.6.0 with wisp rules, preserving existing behavior when it is off.
- Records the nine owner decisions and rejected alternatives.
- Links existing animation restrictions and refreshes generated documentation.

| File | Description |
| ---- | ----------- |
| `docs/​history/​current-state.md` | Updates the decision-record count to 21. |
| `docs/​decisions/​README.md` | Adds record 0021 to the generated index. |
| `docs/​decisions/​0021-a-wisp-in-the-band.md` | Documents the decisions and rejected alternatives. |
| `docs/​decisions/​0017-no-constant-animation-in-the-band.md` | Links the wisp decision to existing animation restrictions. |
| `.specify/​memory/​constitution.md` | Adds wisp rules and a conditional three-row exception. |
</details>

<sub>Review effort: Balanced</sub>
