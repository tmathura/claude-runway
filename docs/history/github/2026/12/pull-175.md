---
kind: "pull"
number: 175
title: "[#85] Allow a refactor that a change needs"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-26T00:38:49Z"
closed_at: "2026-12-26T00:41:43Z"
merged_at: "2026-12-26T00:41:43Z"
merge_commit: "93b2ab5b1b897d0fec0bdaa64553b5f0d53101c5"
head: "feature/85-allow-refactor-change-needs"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/175"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: null
release_runs: []
---

# PR #175: [#85] Allow a refactor that a change needs

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-26T00:38:49Z, https://github.com/tmathura/claude-runway/pull/175

## Problem

The constitution said nothing about a refactor that a change needs, so a review could reject it as outside the ticket. It also did not say that code in the repo comes before new code.

## Change

- **The constitution** allows a refactor that the change needs, when the plan names it with its callers and the reason. Any other refactor is its own ticket. Code that is in the repo already is used before new code is written, and it is not copied. A copy on `main` that the change does not need is out of scope. The version goes from 1.4.0 to 1.5.0.
- **`docs/conventions.md` and `workflow-manual` Step 4** point to the rule.

No mod file changes, so this is not a release.

## Testing

- `npm ci --include=dev`, `npm run build`, `npm test` (489 tests: 479 pass, 0 fail, 10 skipped), `npm run check-version`, `claude plugin validate plugins/runway` and `claude plugin test plugins/runway` (33 pass) ended with exit 0.
- New rows in the text test check each rule.

## Plan comparison

Codex and Copilot CLI each wrote a plan from the issue text alone.

- **All agree:** the rule is in the constitution, in `docs/conventions.md` and in Step 4, in about 8 lines; the planning text names the refactor with its callers and the reason; the limits on code from other mods and on `hooks/lib` stay; `workflow-auto` lists a needed refactor.
- **Different:** Copilot CLI writes the rule for the report in Step 4 only. The plan writes it in the report section of `workflow-auto`, because that is the place that the run reads for its report.

Changed by the plan review:

- The constitution also says that a copy on `main` that the change does not need is out of scope (Copilot CLI).
- Step 4 names the callers and the reason, and points to Principle III (Codex).

Rejected:

- Codex: the plan changes more than three files: the stop at three files asks the owner, and `workflow-auto` goes on.
- Codex: the version becomes 1.4.0: #84 merges first and takes that number, so this ticket takes 1.5.0.

Plan review: 1 round, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

## Review rounds

Review round (`code-review`, Copilot CLI): 1 round. The loop ended because no finding changed a requirement or a contract. Codex: not available (usage limit).
- Round 1: Copilot CLI needs-attention, 2 findings, code-review 2 findings, docs check approve; 3 fixed, 2 rejected.
- Rejected: Copilot CLI: no test for the texts of the constitution and docs/conventions.md: out of scope: the text test reads the workflow skills only
- Rejected: code-review: a refactor whose tests must change is still stopped: by design: a test on main changes only when the issue names it, and the issue can name it in its plan comparison
- Rejected: Copilot CLI: no test for the texts of the constitution and docs/conventions.md: out of scope: the text test reads the workflow skills only
- Rejected: code-review: a refactor whose tests must change is still stopped: by design: a test on main changes only when the issue names it, and the issue can name it in its plan comparison

PR review: 1 round, no finding is left. The last online review that closed the loop: Copilot (GitHub), on ad6f4dd. CodeRabbit: not available (skipped by the owner, out of credits).
- Round 1: Copilot (GitHub) approve; 0 fixed, 0 rejected.

## State

Nothing is left open.

Closes #85

***

**Comment** by `coderabbitai[bot]`, 2026-12-26T00:38:56Z, https://github.com/tmathura/claude-runway/pull/175#issuecomment-8080343823

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- This is an auto-generated comment: rate limited by coderabbit.ai -->

> [!WARNING]
> ## Review limit reached
> 
> You've used all free OSS reviews for now. Wait for the free limit to reset to keep reviewing this public repository.
> 
> **Next included review available in 39 minutes.**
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
> - **Run ID**: `4bb132b5-490a-4f06-841a-46709a5aaa9d`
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
> Reviewing files that changed from the base of the PR and between 78b29991de47ad0637ae5b3c15bc88021ac890f0 and ad6f4dddd715fd7ec596e25e9738b4ed6dd169a2.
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
> * `.claude/skills/workflow-auto/SKILL.md`
> * `.claude/skills/workflow-manual/SKILL.md`
> * `.specify/memory/constitution.md`
> * `docs/conventions.md`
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



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=175)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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

**Review (COMMENTED, on commit `ad6f4dddd715fd7ec596e25e9738b4ed6dd169a2`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-26T00:40:47Z, https://github.com/tmathura/claude-runway/pull/175#pullrequestreview-6511303756

<!-- ccr-overview-v2 -->

### 🟢 Approval recommended

No active review issues were identified for the contribution-rule and workflow documentation changes.

**No open issues** 🎉

<details>
<summary><strong>What changed in this PR</strong></summary>

Clarifies claude-runway’s contribution rules so changes can include necessary, documented refactors while requiring reuse of existing code. No mod behavior changes.

**Changes:**
- Defines refactor scope and reuse requirements in constitution version 1.5.0.
- Aligns conventions and workflow instructions, including the automated “To verify” report.
- Adds text checks for the workflow rules.

| File | Description |
| ---- | ----------- |
| `tests/​workflow-reference.test.mjs` | Checks the new workflow instructions. |
| `docs/​conventions.md` | Points to the refactor and reuse rules. |
| `.specify/​memory/​constitution.md` | Defines the rules and raises the constitution version. |
| `.claude/​skills/​workflow-manual/​SKILL.md` | Requires naming needed refactors, callers, and reasons. |
| `.claude/​skills/​workflow-auto/​SKILL.md` | Lists needed refactors under “To verify.” |
</details>

<sub>Review effort: Balanced</sub>
