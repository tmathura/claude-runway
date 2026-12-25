---
kind: "pull"
number: 161
title: "[#80] Leave open requirements, drift and scope changes to the owner"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-25T20:09:24Z"
closed_at: "2026-12-25T20:28:03Z"
merged_at: "2026-12-25T20:28:03Z"
merge_commit: "dfd41b5d2bfb0be9d4e64b915007f3ef9453e7dc"
head: "feature/80-leave-scope-decisions-to-owner"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/161"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: null
release_runs: []
---

# PR #161: [#80] Leave open requirements, drift and scope changes to the owner

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-25T20:09:24Z, https://github.com/tmathura/claude-runway/pull/161

## Problem

`workflow-auto` took the (Recommended) option for every question that its table does not name. So a run could decide things that belong to the owner, and then merge them: an open requirement, a cut of the scope, or a finding that adds a dependency or changes a contract.

## Change

- **`workflow-manual`, "When to ask the user"** has three new cases: an open requirement, drift, and a finding that changes the scope. An open requirement is never answered with a guess. An answer that the owner gave already to the same question, with the same facts, counts. An approval to merge holds only for its commit.
- **`workflow-auto`** has one row for each case. The ticket is Not done, and the comment names the question, its options and the recommendation.
- **`REFERENCE.md`:** a finding that changes the scope is never applied without the owner's answer. The review loops point to this rule.
- **Step 7:** in Claude plan mode, the docs check also reads the acceptance criteria of the issue.
- **`docs/development.md`:** the owner decides a scope change before the issue is edited.

Runs of `workflow-auto` will hold more tickets for the owner than before.

No mod file changes, so this is not a release.

## Testing

- `npm ci --include=dev`, `npm run build`, `npm test` (482 tests, 472 pass, 0 fail, 10 skipped), `npm run check-version`, `claude plugin validate plugins/runway` and `claude plugin test plugins/runway` (33 pass) ended with exit 0.
- New rows in the text test check each rule.

Not checked: a real run that holds a ticket for one of these cases.

## Plan comparison

Codex and Copilot CLI each wrote a plan from the issue text alone.

- **All agree:** three new cases in "When to ask the user"; three rows in `workflow-auto` above "Any other choice", with the question in the comment; the reference says that a finding that changes the scope is never applied without asking; in plan mode the docs check reads the acceptance criteria; a normal fix stays a normal fix.
- **Different:** Copilot CLI puts the definition of the cases in the reference. The plan puts it in "When to ask the user", because the issue asks for that place, and the other files point to it.
- **Taken from Codex:** the lists of allowed questions in both review loops name the new case too.
- **Only in Claude's plan:** an answer that the owner gave already, also in the chat, counts, so a run does not hold a ticket for a question that has its answer.

Changed by the plan review:

- The question comes before the plan or the spec changes, and an approved change also corrects the acceptance criteria in the issue, so that the docs check reads the new ones (Codex).

Rejected:

- Codex: ask the owner also about a finding that is rejected because it would change what `main` does and the issue does not ask for it: such a finding is not applied, so the scope does not change. Its reason names the problem, and it can get its own ticket, as today.

Plan review: 1 round, Codex needs-attention, Copilot CLI approve; exit: no finding changed a requirement or a contract

## Review rounds

Review round (`code-review`, Codex, Copilot CLI): 1 round. Last result: code-review 7 findings, Copilot CLI needs-attention with 2 findings; all fixed but one. Codex: not available (usage limit). The loop ended because no finding changed a requirement or a contract. Rejected findings:

- code-review: an answer from before the last hold is lost: main does the same, and #88 changes it

PR review: 3 rounds, Copilot (GitHub): 1 finding in round 1 and 1 in round 2, both fixed; no finding in round 3. CodeRabbit: not available (skipped by the owner, out of credits). Rejected findings of the local rounds on these fixes:

- Copilot CLI: an old merge answer could be used for a new head: the text says that it holds only for its commit, and Step 9 goes back to the question when the head changed
- Copilot CLI: `workflow-auto` ignores an answer from before the last hold: `main` does the same, and #88 changes it

## State

Nothing is left open.

Closes #80

***

**Comment** by `coderabbitai[bot]`, 2026-12-25T20:09:32Z, https://github.com/tmathura/claude-runway/pull/161#issuecomment-8075365694

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- This is an auto-generated comment: rate limited by coderabbit.ai -->

> [!WARNING]
> ## Review limit reached
> 
> You've used all free OSS reviews for now. Wait for the free limit to reset to keep reviewing this public repository.
> 
> **Next included review available in 4 minutes.**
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
> - **Run ID**: `f50e8202-49b8-4179-9ce6-8f57397a0731`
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
> Reviewing files that changed from the base of the PR and between 745763c34e2f657c6a4a251daa7dfda7ad6aaac2 and 00d690c4538067293e85b569fe04b15bd3d69461.
> 
> </dd>
> </dl>
> </details>
> 
> <details>
> <summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner.svg" width="16" height="16" align="absmiddle" alt=""></picture> Files selected for processing: 7</strong></summary>
> <dl>
> <dd>
> <br>
> 
> * `.claude/skills/workflow-auto/SKILL.md`
> * `.claude/skills/workflow-common/PR-REVIEW-LOOP.md`
> * `.claude/skills/workflow-common/REFERENCE.md`
> * `.claude/skills/workflow-common/REVIEW-LOOP.md`
> * `.claude/skills/workflow-manual/SKILL.md`
> * `docs/development.md`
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



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=161)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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

**Review (COMMENTED, on commit `6b37de57e3f5cd95cce3908deb3eace2856f37fd`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-25T20:12:47Z, https://github.com/tmathura/claude-runway/pull/161#pullrequestreview-6510120512

<!-- ccr-overview-v2 -->

### 🟡 Changes recommended

The manual workflow mistakes the authenticated account for the repository owner, allowing a collaborator’s `decision:` comment to authorize a scope change without owner approval.

<details open>
<summary><strong>1 open issue</strong></summary>

- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.png" alt="Medium severity" width="62" height="18" align="texttop"></picture> [Validate scope-change approval against repository owner](https://github.com/tmathura/claude-runway/pull/161#discussion_r5056932530) · New
</details>

<details>
<summary><strong>What changed in this PR</strong></summary>

This PR adds owner-decision safeguards to the ticket workflow without changing the mod.

**Changes:**
- Requires owner answers for open requirements, drift, and scope-changing findings.
- Adds corresponding automatic-workflow holds.
- Checks issue acceptance criteria in plan-mode reviews and expands rule tests.

| File | Description |
| ---- | ----------- |
| `tests/​workflow-reference.test.mjs` | Tests the new workflow safeguards. |
| `docs/​development.md` | Requires owner decisions before scope edits. |
| `.claude/​skills/​workflow-manual/​SKILL.md` | Adds decision gates and acceptance-criteria checks. |
| `.claude/​skills/​workflow-common/​REVIEW-LOOP.md` | Allows scope questions during local review. |
| `.claude/​skills/​workflow-common/​REFERENCE.md` | Gates scope-changing fixes on owner answers. |
| `.claude/​skills/​workflow-common/​PR-REVIEW-LOOP.md` | Allows scope questions during PR review. |
| `.claude/​skills/​workflow-auto/​SKILL.md` | Adds three explicit owner-decision hold cases. |
</details>

<sub>Review effort: Balanced</sub>

***

**Review (COMMENTED, on commit `6285efb947eca1e96b9dfe3ed7ee21fb78b7fffb`)** by `tmathura`, 2026-12-25T20:15:38Z, https://github.com/tmathura/claude-runway/pull/161#pullrequestreview-6510133081

_(empty)_

***

**Review (COMMENTED, on commit `6285efb947eca1e96b9dfe3ed7ee21fb78b7fffb`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-25T20:18:47Z, https://github.com/tmathura/claude-runway/pull/161#pullrequestreview-6510147075

<!-- ccr-overview-v2 -->

### 🟡 Changes recommended

The unqualified “do not ask again” guidance could reuse merge approval for a changed commit, conflicting with the requirement for fresh approval when the approved head changes.

<details open>
<summary><strong>1 open issue</strong></summary>

- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/high-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/high-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/high-v2-light.png" alt="High severity" width="62" height="18" align="texttop"></picture> [Limit reused approval to unchanged facts and preserve fresh-approval gates](https://github.com/tmathura/claude-runway/pull/161#discussion_r5056955067) · New
</details>

<details>
<summary><strong>1 resolved since last review</strong></summary>

- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.png" alt="Medium severity" width="62" height="18" align="texttop"></picture> [Validate scope-change approval against repository owner](https://github.com/tmathura/claude-runway/pull/161#discussion_r5056932530)
</details>

<sub>Review effort: Balanced</sub>

***

**Review (COMMENTED, on commit `00d690c4538067293e85b569fe04b15bd3d69461`)** by `tmathura`, 2026-12-25T20:24:31Z, https://github.com/tmathura/claude-runway/pull/161#pullrequestreview-6510172231

_(empty)_

***

**Review (COMMENTED, on commit `00d690c4538067293e85b569fe04b15bd3d69461`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-25T20:26:45Z, https://github.com/tmathura/claude-runway/pull/161#pullrequestreview-6510181937

<!-- ccr-overview-v2 -->

### 🟢 Approval recommended

No active review issues are reported for the owner-decision and scope-control workflow updates.

**No open issues** 🎉

<details>
<summary><strong>1 resolved since last review</strong></summary>

- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/high-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/high-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/high-v2-light.png" alt="High severity" width="62" height="18" align="texttop"></picture> [Limit reused approval to unchanged facts and preserve fresh-approval gates](https://github.com/tmathura/claude-runway/pull/161#discussion_r5056955067)
</details>

<sub>Review effort: Balanced</sub>

***

**Review thread on `.claude/skills/workflow-manual/SKILL.md` (resolved, outdated)** by `copilot-pull-request-reviewer`, 2026-12-25T20:12:47Z, https://github.com/tmathura/claude-runway/pull/161#discussion_r5056932530

`gh api user` identifies the authenticated account, not necessarily the repository owner. The manual workflow only requires push permission (`workflow-common/REFERENCE.md:79`), unlike auto's explicit owner-login check, so a collaborator's `decision:` comment would count as owner approval for a scope change. Compare the comment author with the repository owner's login instead.

***

**Reply in the thread** by `tmathura`, 2026-12-25T20:15:38Z, https://github.com/tmathura/claude-runway/pull/161#discussion_r5056943075

Fixed. The author of a `decision:` comment must now be the owner of the repo, read with `gh repo view --json owner --jq .owner.login`.

***

**Review thread on `.claude/skills/workflow-manual/SKILL.md` (resolved, outdated)** by `copilot-pull-request-reviewer`, 2026-12-25T20:18:47Z, https://github.com/tmathura/claude-runway/pull/161#discussion_r5056955067

The unqualified “do not ask again” can also be read as covering merge approval, conflicting with `pr-and-merge.md:107-110`, which requires a new answer when the approved head changes. An earlier “Merge now” must not authorize a different commit. Limit answer reuse to the three new cases with unchanged facts, and explicitly preserve gates that require fresh approval.

***

**Reply in the thread** by `tmathura`, 2026-12-25T20:24:31Z, https://github.com/tmathura/claude-runway/pull/161#discussion_r5056977102

Fixed. An earlier answer counts only for the same question with the same facts, and not when the step says to ask again. An approval to merge holds only for the commit that it was given for.
