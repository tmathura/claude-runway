---
kind: "pull"
number: 157
title: "[#58] Start the CodeQL scan of a PR when GitHub does not start it"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-25T19:20:45Z"
closed_at: "2026-12-25T19:24:56Z"
merged_at: "2026-12-25T19:24:56Z"
merge_commit: "07f9c90f3cd1805fa91800685b3d8777b2527a95"
head: "feature/58-start-missing-codeql-scan"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/157"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: null
release_runs: []
---

# PR #157: [#58] Start the CodeQL scan of a PR when GitHub does not start it

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-25T19:20:45Z, https://github.com/tmathura/claude-runway/pull/157

## Problem

On 2026-12-22 GitHub did not start the CodeQL scan of PR #56 and PR #57. The ruleset needs that scan, so both PRs stayed blocked with every check green. The workflow skills did not name this case, and `workflow-auto` could hold a finished ticket for it.

The cause was a fault at GitHub, which GitHub reported and repaired on the same day: https://www.githubstatus.com/incidents/m2td10j57zfm. Each ticket and export PR after them got its scan by itself. So no repo setting and no workflow file changes here.

## Change

- **`REFERENCE.md`, "A missing CodeQL scan":** a new section for ticket PRs and export PRs.
  - How to see it: no CodeQL run for the head of the PR, 2 minutes after the push.
  - How to start it: an empty commit, only when the online reviewers are done with the present head. A second one after 30 minutes, then the run stops and asks.
  - The reviews stay valid when the new head has the same content. This also holds after a resume.
- **The review loop, Step 9 and the export** point to it. `workflow-commit` allows this empty commit.
- **`workflow-auto`:** a missing scan is started first. A ticket is Not done for it only when both empty commits start no scan.

The ruleset is never bypassed. No mod file changes, so this is not a release.

## Testing

- `npm ci --include=dev`, `npm run build`, `npm test` (481 tests, 471 pass, 0 fail, 10 skipped), `npm run check-version`, `claude plugin validate plugins/runway` and `claude plugin test plugins/runway` (33 pass) ended with exit 0.
- New rows in the text test check each rule.
- The query ran on real commits: it gives 0 for the head of PR #56 before its empty commit, and 1 for the head of PR #153.

Not checked: a new missing scan, because GitHub starts them again.

## Plan comparison

Codex and Copilot CLI each wrote a plan from the issue text alone.

- **All agree:** one shared check for a CodeQL run on the exact head, right after a push and again before the merge, for ticket and export PRs; `workflow-auto` starts the scan before it holds a ticket; a head that differs only by an empty commit keeps its reviews; the ruleset is never bypassed.
- **Why GitHub did not start the scan:** a fault at GitHub, which GitHub reported and repaired on 2026-12-22 (https://www.githubstatus.com/incidents/m2td10j57zfm). Each ticket and export PR after #57 got its scan by itself.
- **Different:** Codex and Copilot CLI prefer a CodeQL workflow file in the repo. Not taken: the cause was not in the repo, and a workflow file would need the owner to turn the default setup off.
- **Taken from them:** no push while a reviewer still works on the present head (Codex); the reviewed head must be the only parent of the empty commit, with the same content (Codex, Copilot CLI).
- **From the plan review:** the report of GitHub about the fault; one more look just before the empty commit; the reviews and comments are read again before the merge (Codex); a resume does not start a new round for the empty commit (Codex, Copilot CLI); `workflow-commit` allows this empty commit (Copilot CLI); a second try after 30 minutes, before the run gives up. Rejected: a ticket whose scan never starts is never Not done (Codex): without a scan GitHub refuses the merge, so the run must end somewhere, and it says that the fault is at GitHub.

Plan review: 1 round, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

## Review rounds

Review round (`code-review` with the docs check, Codex, Copilot CLI): 1 round, last result: `code-review` 4 findings, Codex 2, Copilot CLI 1, all fixed. The loop ended because no finding changed a requirement or a contract. Rejected findings: none.

PR review: 1 round, Copilot (GitHub): no finding. CodeRabbit: not available (skipped by the owner, out of credits). Rejected findings: none.

## State

Nothing is left open.

Closes #58

***

**Comment** by `coderabbitai[bot]`, 2026-12-25T19:20:54Z, https://github.com/tmathura/claude-runway/pull/157#issuecomment-8074451906

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- This is an auto-generated comment: rate limited by coderabbit.ai -->

> [!WARNING]
> ## Review limit reached
> 
> You've used all free OSS reviews for now. Wait for the free limit to reset to keep reviewing this public repository.
> 
> **Next included review available in 6 minutes.**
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
> - **Run ID**: `26c90cc8-305f-423d-92b7-027d3df8cd44`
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
> Reviewing files that changed from the base of the PR and between 8148e1cb45662abd12ed49edc42a5baa4933bb50 and f87d5823bb5021c1d7877316466ab1b6c0298423.
> 
> </dd>
> </dl>
> </details>
> 
> <details>
> <summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner.svg" width="16" height="16" align="absmiddle" alt=""></picture> Files selected for processing: 8</strong></summary>
> <dl>
> <dd>
> <br>
> 
> * `.claude/skills/workflow-auto/SKILL.md`
> * `.claude/skills/workflow-commit/SKILL.md`
> * `.claude/skills/workflow-common/EXPORT.md`
> * `.claude/skills/workflow-common/PR-REVIEW-LOOP.md`
> * `.claude/skills/workflow-common/REFERENCE.md`
> * `.claude/skills/workflow-manual/pr-and-merge.md`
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



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=157)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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

**Review (COMMENTED, on commit `f87d5823bb5021c1d7877316466ab1b6c0298423`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-25T19:23:44Z, https://github.com/tmathura/claude-runway/pull/157#pullrequestreview-6509904860

<!-- ccr-overview-v2 -->

### 🟢 Approval recommended

There are no active review issues with the CodeQL scan-recovery workflow guidance.

**No open issues** 🎉

<details>
<summary><strong>What changed in this PR</strong></summary>

Adds workflow guidance to recover missing CodeQL scans for ticket and history-export PRs without bypassing merge rules or repeating reviews of unchanged content.

**Changes:**
- Defines missing-scan detection and bounded empty-commit retries.
- Integrates recovery into review, merge, export, and automated ticket workflows.
- Adds text tests for the recovery rules.

| File | Description |
| ---- | ----------- |
| `tests/​workflow-reference.test.mjs` | Checks recovery rules and workflow references. |
| `docs/​development.md` | Documents the CodeQL recovery path. |
| `.claude/​skills/​workflow-manual/​pr-and-merge.md` | Adds recovery to merge readiness checks. |
| `.claude/​skills/​workflow-common/​REFERENCE.md` | Defines detection, retries, and review validity. |
| `.claude/​skills/​workflow-common/​PR-REVIEW-LOOP.md` | Preserves reviews across recovery-only commits. |
| `.claude/​skills/​workflow-common/​EXPORT.md` | Integrates recovery into history exports. |
| `.claude/​skills/​workflow-commit/​SKILL.md` | Permits empty commits for scan recovery. |
| `.claude/​skills/​workflow-auto/​SKILL.md` | Requires recovery attempts before holding a ticket. |
</details>

<sub>Review effort: Balanced</sub>
