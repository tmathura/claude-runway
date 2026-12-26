---
kind: "pull"
number: 155
title: "[#53] Check each red CI run on main once, with one fix ticket at most"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-25T18:41:55Z"
closed_at: "2026-12-25T19:04:54Z"
merged_at: "2026-12-25T19:04:54Z"
merge_commit: "f68454a577923ddcf53dd2b342a4a28fa2a43448"
head: "feature/53-check-red-ci-on-main"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/155"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: null
release_runs: []
---

# PR #155: [#53] Check each red CI run on main once, with one fix ticket at most

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-25T18:41:55Z, https://github.com/tmathura/claude-runway/pull/155

## Problem

`workflow-auto` did not handle each red CI run on `main` once. A release run at the start of a run was never checked, and neither was one whose Setup ended before step 4. "New tickets", the retry of a failed step skill and a release record that cannot be read could each lead to two issues for one defect.

## Change

`workflow-auto` has one new passage, "A red CI run on `main`". It is used after each merge and after a release run at the start of a run.

- **Which commits:** the merge commit of the PR, of its export PR, and of a release run at the start. Each one is checked once: a result that exists already is taken. While a release run of another session is not finished, its CI run is only read, not rerun.
- **No fix ticket** when the release record is `failed`, when it cannot be found or read, or when another session still works on it. The red run goes under "For you".
- **`main` is green again** on a newer commit: no ticket, only a line under "For you".
- **One fix ticket for each defect:** an open ticket of the owner for the same failure is used. When it is closed or has a label that a run skips, the run makes no second one and stops, and the owner decides.
- **A read or a search that fails twice** gives no ticket. The run stops.
- **No retry** when `workflow-ticket` fails for such a ticket, because GitHub may have made the issue.
- "New tickets" leaves out red runs on `main`.

No step of the release run changes. No mod file changes, so this is not a release.

## Testing

- `npm ci --include=dev`, `npm run build`, `npm test` (481 tests, 471 pass, 0 fail, 10 skipped), `npm run check-version`, `claude plugin validate plugins/runway` and `claude plugin test plugins/runway` (33 pass) ended with exit 0.
- New rows in the text test check each case.

Not checked: a real red CI run on `main`.

## Plan comparison

Codex and Copilot CLI each wrote a plan from the issue text alone.

- **All agree:** one shared rule for a red CI run on `main` in `workflow-auto`, used after a merge and after a release run at the start of a run, also when Setup ended that run. "New tickets" leaves these runs out. A record that cannot be read gives no fix ticket, and a failed `workflow-ticket` call is not retried. No step of the release run changes.
- **Taken from Codex:** the result of each check is noted in the report, so a run that goes on after a summary does not check the same commit again.
- **Only in Claude's plan:** an open issue for the same failure is used as the fix ticket, in place of a second one.
- **Not taken:** nothing.
- **From the plan review (Codex):** the result of step 12 of the export is used too, so a commit is not checked twice; a release run of another session that is not finished also gives no fix ticket; before an early stop, all merge commits are checked, so each red run is listed. Nothing was rejected.

Plan review: 1 round, Codex needs-attention, Copilot CLI approve; exit: no finding changed a requirement or a contract

## Review rounds

Review round (`code-review` with the docs check, Codex, Copilot CLI): 1 round, last result: `code-review` 4 findings and Codex 1 finding, all fixed; Copilot CLI 1 finding, rejected. The loop ended because no finding changed a requirement or a contract. Rejected findings:

- Copilot CLI: the stop on an unfinished release record at the start comes before the CI check: the issue is about the release runs of this run, and the stop on an older record is the same on main. That record names the state of its own CI step.

PR review: 2 rounds, Copilot (GitHub): no open issue (it asks a person to look at a real red CI run); CodeRabbit: not available (skipped by the owner, out of credits). Copilot (GitHub) had 1 finding in round 1, fixed. The local reviews of this fix ran until `code-review` had nothing left.

- `code-review`: a red run with a later green run gets no link on an open ticket: the issue asks for one fix ticket or one "For you" line, and the line is there.
- `code-review`: an old red run can stop the run while the newest run on `main` is red for another defect: `main` is not green then, and a stop that asks the owner is safe.

## State

Nothing is left open.

Closes #53

***

**Comment** by `coderabbitai[bot]`, 2026-12-25T18:42:02Z, https://github.com/tmathura/claude-runway/pull/155#issuecomment-8073711713

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- This is an auto-generated comment: rate limited by coderabbit.ai -->

> [!WARNING]
> ## Review limit reached
> 
> You've used all free OSS reviews for now. Wait for the free limit to reset to keep reviewing this public repository.
> 
> **Next included review available in 25 minutes.**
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
> - **Run ID**: `547c247a-3a56-4dbd-b5d6-b92811453523`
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
> Reviewing files that changed from the base of the PR and between 7cbefcc46c63733caaddfaa5b291ed23fc352ffe and 1bee7eb2f3dec5bc6cdea4eac89bcfecf2246417.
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



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=155)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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

**Review (COMMENTED, on commit `ea1e0a2a458793cd9529c189ec0b5737bab5a002`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-25T18:45:53Z, https://github.com/tmathura/claude-runway/pull/155#pullrequestreview-6509734064

<!-- ccr-overview-v2 -->

### 🟡 Changes recommended

The workflow can create a duplicate issue when Input skips an existing ticket for the same failure, violating the one-ticket rule.

<details open>
<summary><strong>1 open issue</strong></summary>

- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-light.png" alt="Low severity" width="62" height="18" align="texttop"></picture> [Avoid duplicate tickets when an existing ticket is skipped by Input](https://github.com/tmathura/claude-runway/pull/155#discussion_r5056597925) · New
</details>

<details>
<summary><strong>What changed in this PR</strong></summary>

This PR centralizes failed CI handling in `workflow-auto`, aiming to check each relevant `main` commit once without creating duplicate fix tickets.

**Changes:**
- Covers merge, export, and startup release commits, reusing recorded results.
- Adds release-record safeguards and prevents retries after uncertain ticket creation.
- Extends text tests for the workflow rules.

| File | Description |
| ---- | ----------- |
| `tests/​workflow-reference.test.mjs` | Checks the added CI-handling instructions. |
| `.claude/​skills/​workflow-auto/​SKILL.md` | Defines shared CI checks, ticket handling, and reporting rules. |
</details>

<sub>Review effort: Balanced</sub>

***

**Review (COMMENTED, on commit `1bee7eb2f3dec5bc6cdea4eac89bcfecf2246417`)** by `tmathura`, 2026-12-25T19:01:25Z, https://github.com/tmathura/claude-runway/pull/155#pullrequestreview-6509803044

_(empty)_

***

**Review (COMMENTED, on commit `1bee7eb2f3dec5bc6cdea4eac89bcfecf2246417`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-25T19:04:04Z, https://github.com/tmathura/claude-runway/pull/155#pullrequestreview-6509814937

<!-- ccr-overview-v2 -->

### 🔵 Needs a closer look

Human validation is needed for execution ordering and duplicate prevention in live GitHub CI reruns and issue creation, since tests only assert text presence and no real red-CI run was performed.

**No open issues** 🎉

<details>
<summary><strong>1 resolved since last review</strong></summary>

- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-light.png" alt="Low severity" width="62" height="18" align="texttop"></picture> [Avoid duplicate tickets when an existing ticket is skipped by Input](https://github.com/tmathura/claude-runway/pull/155#discussion_r5056597925)
</details>

<sub>Review effort: Balanced</sub>

***

**Review thread on `.claude/skills/workflow-auto/SKILL.md` (resolved, outdated)** by `copilot-pull-request-reviewer`, 2026-12-25T18:45:53Z, https://github.com/tmathura/claude-runway/pull/155#discussion_r5056597925

An existing ticket for the same failure is ignored if `Input` skips it (for example, an owner-created ticket with the `question` label). Case 4 then creates a second issue for that defect, defeating the one-ticket rule. Keep such a ticket as the existing fix ticket without running it; report the red run under "For you" and stop rather than creating another issue.

***

**Reply in the thread** by `tmathura`, 2026-12-25T19:01:25Z, https://github.com/tmathura/claude-runway/pull/155#discussion_r5056657872

Fixed. An open ticket of the owner that "Input" skips for its label, or a closed one, now gets no second issue next to it. The red run goes under "For you" with that ticket, the run stops early, and the owner decides. The cases around it are simpler now, too.
