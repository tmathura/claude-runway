---
kind: "pull"
number: 179
title: "[#87] Let workflow-auto start from a new task text"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-26T01:49:57Z"
closed_at: "2026-12-26T02:10:01Z"
merged_at: "2026-12-26T02:10:01Z"
merge_commit: "7da6b56c23ccf7e363fb1f350efb8f01ede875a7"
head: "feature/87-start-auto-from-task-text"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/179"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: null
release_runs: []
---

# PR #179: [#87] Let workflow-auto start from a new task text

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-26T01:49:57Z, https://github.com/tmathura/claude-runway/pull/179

## Problem

`workflow-auto` could only run issues that exist. A new idea needed `workflow-manual` first.

## Change

- **`/workflow-auto new [--ask-band] [--ask-merge] <task text>`** plans the task, creates its issue and runs it as one ticket. `new` with no text stops before anything is done.
- **The run approves** the plan and the draft of the issue itself, and lists both under "To verify". An open requirement is never filled in: the run stops and names the question.
- **The task text is checked** for secrets and private details as the first step, before the report is written.
- **After a failed `workflow-ticket`,** the run first looks for the issue on GitHub, so that no second one is made.
- **`docs/development.md`** names the form.

No mod file changes, so this is not a release.

## Testing

- `npm ci --include=dev`, `npm run build`, `npm test` (489 tests: 479 pass, 0 fail, 10 skipped), `npm run check-version`, `claude plugin validate plugins/runway` and `claude plugin test plugins/runway` (33 pass) ended with exit 0.
- New rows in the text test check each rule.

Not checked: a real run from a task text.

## Plan comparison

Codex and Copilot CLI each wrote a plan from the issue text alone.

- **All agree:** `new <task text>` starts Step 1 of `workflow-manual` and goes on as a one-ticket run; `new` with no text stops before anything is done; the local reviewers are checked before an issue is made; the run approves the plan and the draft and lists both under "To verify"; a stop before the issue exists goes under "Not done" with the text, the question and the state; both flags work; the skill, `docs/development.md` and the text test change.
- **Different:** nothing in the approach.
- **Taken from Codex:** a text of only spaces counts as no text.

Changed by the plan review:

- After a failed `workflow-ticket`, the run looks for the issue on GitHub before it tries again, so that no second issue is made (Copilot CLI).

Plan review: 1 round, Codex not available (usage limit), Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

## Review rounds

Review round (`code-review`, Copilot CLI): 1 round. The loop ended because no finding changed a requirement or a contract. Codex: not available (usage limit).
- Round 1: Copilot CLI needs-attention, 1 finding, code-review 6 findings, docs check approve; 6 fixed, 0 rejected.
- Rejected: none.

PR review: 2 rounds, no finding is left. The last online review that closed the loop: Copilot (GitHub), on 577483c. CodeRabbit: not available (skipped by the owner, out of credits).
- Round 1: Copilot (GitHub) needs-attention, 3 findings; 3 fixed. Local rounds on the fix: Copilot CLI approve (on its first version), code-review until no confirmed finding was left; the gaps it found are fixed, 3 findings rejected.
- Rejected: code-review: a planning folder that stays in the main checkout blocks the next ticket: by design: a run with new has one ticket, and the report names the folder
- Rejected: code-review: the folder has no number when the last step of workflow-ticket fails twice: rare case: the ticket is Not done, and the report names what is left
- Rejected: code-review: no search after a failed retry of workflow-ticket: rare case: the report says that the issue can exist

## State

Nothing is left open.

Closes #87

***

**Comment** by `coderabbitai[bot]`, 2026-12-26T01:50:05Z, https://github.com/tmathura/claude-runway/pull/179#issuecomment-8081742652

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- This is an auto-generated comment: rate limited by coderabbit.ai -->

> [!WARNING]
> ## Review limit reached
> 
> You've used all free OSS reviews for now. Wait for the free limit to reset to keep reviewing this public repository.
> 
> **Next included review available in 22 minutes.**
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
> - **Run ID**: `b5e5d1e6-5a7c-4378-b743-b36e6f5218ec`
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
> Reviewing files that changed from the base of the PR and between 2cb1685bd8b7341f6d6379ef93c4c359cbdb0036 and 577483c58dee637cd2c42e05f324cec485d41b57.
> 
> </dd>
> </dl>
> </details>
> 
> <details>
> <summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner.svg" width="16" height="16" align="absmiddle" alt=""></picture> Files selected for processing: 3</strong></summary>
> <dl>
> <dd>
> <br>
> 
> * `.claude/skills/workflow-auto/SKILL.md`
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



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=179)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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

**Review (COMMENTED, on commit `72f50166e56d1444f60a716e1710630ca5f07152`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-26T01:55:18Z, https://github.com/tmathura/claude-runway/pull/179#pullrequestreview-6511706707

<!-- ccr-overview-v2 -->

### 🟡 Changes recommended

The report can expose credentials by copying task text before sensitive-text checks run, and startup failures can return it without any scan.

<details open>
<summary><strong>3 open issues</strong></summary>

- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/high-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/high-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/high-v2-light.png" alt="High severity" width="62" height="18" align="texttop"></picture> [Scan task text before adding it to the report header](https://github.com/tmathura/claude-runway/pull/179#discussion_r5058251188) · New
- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.png" alt="Medium severity" width="62" height="18" align="texttop"></picture> [Resume known issue instead of searching by its modified draft](https://github.com/tmathura/claude-runway/pull/179#discussion_r5058251204) · New
- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.png" alt="Medium severity" width="62" height="18" align="texttop"></picture> [Update the feature pointer when moving the spec folder](https://github.com/tmathura/claude-runway/pull/179#discussion_r5058251217) · New
</details>

<details>
<summary><strong>What changed in this PR</strong></summary>

Extends `workflow-auto` to plan, create, and run a single ticket directly from task text, without first using `workflow-manual`.

**Changes:**
- Adds `new <task text>` with both existing flags and empty-input rejection.
- Defines automatic approvals, requirement holds, reporting, and issue-creation recovery.
- Documents the command and adds text-based safeguard checks.

| File | Description |
| ---- | ----------- |
| `tests/​workflow-reference.test.mjs` | Checks that new-task safeguards remain documented. |
| `docs/​development.md` | Documents the new command form. |
| `.claude/​skills/​workflow-auto/​SKILL.md` | Defines new-task planning, issue creation, and failure handling. |
</details>

<sub>Review effort: Balanced</sub>

***

**Review (COMMENTED, on commit `577483c58dee637cd2c42e05f324cec485d41b57`)** by `tmathura`, 2026-12-26T02:06:55Z, https://github.com/tmathura/claude-runway/pull/179#pullrequestreview-6511770649

_(empty)_

***

**Review (COMMENTED, on commit `577483c58dee637cd2c42e05f324cec485d41b57`)** by `tmathura`, 2026-12-26T02:06:57Z, https://github.com/tmathura/claude-runway/pull/179#pullrequestreview-6511770908

_(empty)_

***

**Review (COMMENTED, on commit `577483c58dee637cd2c42e05f324cec485d41b57`)** by `tmathura`, 2026-12-26T02:06:59Z, https://github.com/tmathura/claude-runway/pull/179#pullrequestreview-6511771151

_(empty)_

***

**Review (COMMENTED, on commit `577483c58dee637cd2c42e05f324cec485d41b57`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-26T02:09:16Z, https://github.com/tmathura/claude-runway/pull/179#pullrequestreview-6511781823

<!-- ccr-overview-v2 -->

### 🔵 Needs a closer look

Human runtime validation is needed because wording-only tests and no real Claude Code run leave the unattended issue-creation and merge path’s approval controls, startup checks, flags, and failure recovery unverified.

**No open issues** 🎉

<details>
<summary><strong>3 resolved since last review</strong></summary>

- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/high-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/high-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/high-v2-light.png" alt="High severity" width="62" height="18" align="texttop"></picture> [Scan task text before adding it to the report header](https://github.com/tmathura/claude-runway/pull/179#discussion_r5058251188)
- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.png" alt="Medium severity" width="62" height="18" align="texttop"></picture> [Update the feature pointer when moving the spec folder](https://github.com/tmathura/claude-runway/pull/179#discussion_r5058251217)
- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.png" alt="Medium severity" width="62" height="18" align="texttop"></picture> [Resume known issue instead of searching by its modified draft](https://github.com/tmathura/claude-runway/pull/179#discussion_r5058251204)
</details>

<sub>Review effort: Balanced</sub>

***

**Review thread on `.claude/skills/workflow-auto/SKILL.md` (resolved, outdated)** by `copilot-pull-request-reviewer`, 2026-12-26T01:55:17Z, https://github.com/tmathura/claude-runway/pull/179#discussion_r5058251188

The task-text check runs too late: "Input" already initializes the report, whose header includes `$ARGUMENTS`. A task containing a credential is therefore copied before this scan, and a startup failure can return the report without scanning it at all. Keep only `new` and the flags in the initial header, and require both sensitive-text checks before including the task text anywhere in the report, including early-stop entries.

***

**Reply in the thread** by `tmathura`, 2026-12-26T02:06:55Z, https://github.com/tmathura/claude-runway/pull/179#discussion_r5058303457

Fixed. The task text is checked as the first step of the run, before the report is written. On a find, or when the check does not end, the run stops and writes no report.

***

**Review thread on `.claude/skills/workflow-auto/SKILL.md` (resolved, outdated)** by `copilot-pull-request-reviewer`, 2026-12-26T01:55:18Z, https://github.com/tmathura/claude-runway/pull/179#discussion_r5058251204

If `workflow-ticket` fails after Step 4 appends the numbered `Spec:` or `Bug notes:` line, the existing issue no longer matches the approved draft body. This search can then return none and trigger duplicate creation despite the issue number already being known. Resume the known issue's remaining steps directly, and search by draft only when no number is known.

***

**Reply in the thread** by `tmathura`, 2026-12-26T02:06:57Z, https://github.com/tmathura/claude-runway/pull/179#discussion_r5058303685

Fixed. When `workflow-ticket` gave a number, the run takes that issue and does the steps that are left. It searches only when there is no number.

***

**Review thread on `.claude/skills/workflow-auto/SKILL.md` (resolved, outdated)** by `copilot-pull-request-reviewer`, 2026-12-26T01:55:18Z, https://github.com/tmathura/claude-runway/pull/179#discussion_r5058251217

Spec-flow planning also leaves `.specify/feature.json` pointing to this folder. Moving only the folder leaves that pointer targeting a nonexistent directory, so subsequent Spec Kit commands using the saved context fail with "Feature directory not found". Update the pointer to the saved location when it belongs to this task.

***

**Reply in the thread** by `tmathura`, 2026-12-26T02:06:59Z, https://github.com/tmathura/claude-runway/pull/179#discussion_r5058303879

Fixed in another way. The folder is not moved any more, so `.specify/feature.json` stays right. The report names the folder and says how to go on.
