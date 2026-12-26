---
kind: "pull"
number: 181
title: "[#88] Keep an owner's answer for a later hold"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-26T02:26:01Z"
closed_at: "2026-12-26T02:29:00Z"
merged_at: "2026-12-26T02:28:59Z"
merge_commit: "9e7968c377c142a886d2fda78986d537f1065595"
head: "feature/88-keep-answer-for-later-hold"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/181"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: null
release_runs: []
---

# PR #181: [#88] Keep an owner's answer for a later hold

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-26T02:26:01Z, https://github.com/tmathura/claude-runway/pull/181

## Problem

A `decision:` comment counted only when it came after the last hold comment. After a second hold for another question, the first answer was lost, and the ticket was held again for it.

## Change

- **`workflow-auto`, "Answers that stay":** the run reads all holds with their answers. The newest answer to the same question with the same facts counts, and the report lists it with its link.
- **Asked again each time,** because the facts are new: the merge, a merge conflict, a changed test, a moved head, a reviewer that is not ready, CI, a release and a secret.
- **A decision to stop** holds the ticket before any work starts, until a newer decision says to go on, also when the label is gone.
- **The hold comment** has one `question:` line for each question.

No mod file changes, so this is not a release.

## Testing

- `npm ci --include=dev`, `npm run build`, `npm test` (489 tests: 479 pass, 0 fail, 10 skipped), `npm run check-version`, `claude plugin validate plugins/runway` and `claude plugin test plugins/runway` (33 pass) ended with exit 0.
- New rows in the text test check each rule.

Not checked: a real ticket that is held twice.

## Plan comparison

Codex and Copilot CLI each wrote a plan from the issue text alone.

- **All agree:** each hold comment names its question; an answer stays valid for the same question after a hold for another one; the newest answer wins; the holds with new facts (a merge conflict, a changed test, a moved head, a reviewer that is not ready) are asked again; an answer to stop keeps the ticket held until a newer answer; a reused answer is listed under "To verify"; only the skill and its text test change.
- **Different:** both give each question a fixed ID. The plan compares the text and the facts of the question, because the owner would have to copy an ID into each answer, and old comments have none.
- **Added by the plan:** a CI wait, a release with its band reading, and a secret are asked again too, because their facts are new each time.

Changed by the plan review:

- Only a decision to stop keeps the ticket held. A decision to wait longer lets the run go on with the wait (Copilot CLI).
- Decisions in review threads count too, as today (Copilot CLI).
- With more than one question in a hold, each has a number. A decision that fits no single question is not used again (Copilot CLI).

Plan review: 1 round, Codex not available (usage limit), Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

## Review rounds

Review round (`code-review`, Copilot CLI): 1 round. The loop ended because no finding changed a requirement or a contract. Codex: not available (usage limit).
- Round 1: Copilot CLI needs-attention, 1 finding, code-review 8 findings, docs check approve; 8 fixed, 1 rejected.
- Rejected: code-review: the same instruction given again wins over an older decision: by design: the newest word of the owner wins, and a plan that does not fit it holds the ticket

PR review: 1 round, no finding is left. The last online review that closed the loop: Copilot (GitHub), on 61185b5. CodeRabbit: not available (skipped by the owner, out of credits).
- Round 1: Copilot (GitHub) no open issue, it asks for a look by a person at a ticket that is held twice; 0 fixed, 0 rejected.

## State

Nothing is left open.

Closes #88

***

**Comment** by `coderabbitai[bot]`, 2026-12-26T02:26:10Z, https://github.com/tmathura/claude-runway/pull/181#issuecomment-8082423162

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- This is an auto-generated comment: rate limited by coderabbit.ai -->

> [!WARNING]
> ## Review limit reached
> 
> You've used all free OSS reviews for now. Wait for the free limit to reset to keep reviewing this public repository.
> 
> **Next included review available in 3 minutes.**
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
> - **Run ID**: `d35886ab-9600-4771-bf68-5b4eaab3be0d`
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
> Reviewing files that changed from the base of the PR and between 58e38bb944ef5357cf4031dce4f8dc9d9c07ac9a and 61185b5841efac2adc5b3f79845dfe9cc0cfe5c9.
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
> * `.claude/skills/workflow-auto/SKILL.md`
> * `tests/workflow-reference.test.mjs`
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



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=181)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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

**Review (COMMENTED, on commit `61185b5841efac2adc5b3f79845dfe9cc0cfe5c9`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-26T02:28:20Z, https://github.com/tmathura/claude-runway/pull/181#pullrequestreview-6511869825

<!-- ccr-overview-v2 -->

### 🔵 Needs a closer look

Human validation is needed because owner-answer reuse and persistent stop decisions govern autonomous ticket execution, while tests only check text presence and the twice-held-ticket scenario remains unverified.

**No open issues** 🎉

<details>
<summary><strong>What changed in this PR</strong></summary>

Addresses #88 by preserving owner answers across later holds in `workflow-auto`, without changing mod code.

**Changes:**
- Reuses the newest answer for the same question and facts, and reports its link.
- Keeps stop decisions effective while requiring fresh answers for holds with new facts.
- Adds numbered hold questions and text tests for the rules.

| File | Description |
| ---- | ----------- |
| `tests/​workflow-reference.test.mjs` | Checks the new answer and hold rules. |
| `.claude/​skills/​workflow-auto/​SKILL.md` | Defines answer persistence, precedence, and hold formatting. |
</details>

<sub>Review effort: Balanced</sub>
