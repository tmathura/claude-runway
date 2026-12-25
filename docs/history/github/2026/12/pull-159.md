---
kind: "pull"
number: 159
title: "[#76] Limit the CI wait before a merge, and rerun an unrelated failed job once"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-25T19:40:50Z"
closed_at: "2026-12-25T19:54:17Z"
merged_at: "2026-12-25T19:54:17Z"
merge_commit: "d5f17d4a8bf5c7908a016e28250fe9f2949085cc"
head: "feature/76-limit-ci-wait-before-merge"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/159"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: null
release_runs: []
---

# PR #159: [#76] Limit the CI wait before a merge, and rerun an unrelated failed job once

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-25T19:40:50Z, https://github.com/tmathura/claude-runway/pull/159

## Problem

- Step 9 waited for the CI checks with no time limit. A check that never ends blocked the run.
- A manual run sent every failed check to **Fix first**, also when the PR did not cause it. Only `workflow-auto` reran such a job.
- Nothing checked that the PR goes into `main`.

## Change

- **`pr-and-merge.md`, "The CI wait":** the wait ends after 30 minutes. A check that still runs then makes the PR not ready. `workflow-manual` asks, `workflow-auto` marks the ticket Not done, and an export is a failed export.
- **`pr-and-merge.md`, "A failed check":** the cause is found before anything is changed. When the PR caused a failure, or the cause is not clear, it is fixed. When the PR caused none of them, the failed jobs run once more with `gh run rerun <run id> --failed`. The `attempt` number of the run on GitHub shows that the rerun is used, also after a resume.
- **The base of the PR** must be `main`. It is read in the readiness check, just before the merge command and after the merge.
- **`workflow-auto`** and **`EXPORT.md`** point to these rules. The rerun rule for a PR is written in one place.

No mod file changes, so this is not a release.

## Testing

- `npm ci --include=dev`, `npm run build`, `npm test` (482 tests, 472 pass, 0 fail, 10 skipped), `npm run check-version`, `claude plugin validate plugins/runway` and `claude plugin test plugins/runway` (33 pass) ended with exit 0.
- New rows in the text test check each rule, and a new test checks that the rerun rule for a PR is in one place.

Not checked: a real CI wait that runs out, and a real rerun of a failed job by these rules.

## Plan comparison

Codex and Copilot CLI each wrote a plan from the issue text alone.

- **All agree:** Step 9 holds the one rule for the wait, the sorting of a failed check and the one rerun. `workflow-auto` and the export point to it. The base is read before and after the merge. A check that never starts for CodeQL is another case (#58).
- **Different:** Codex gives the rerun only the rest of the first 30 minutes. The plan gives each wait its own 30 minutes, because a rerun late in the first wait would fail for no reason. There is one rerun only, so the whole wait still has an end.
- **Taken from Codex:** the limit of one rerun also holds for the readiness check just before the merge.

Changed by the plan review:

- The jobs are rerun with `gh run rerun <run id> --failed` and not with `--job`. The `attempt` number of the run then shows on GitHub that the one rerun is used, also after a resume. A run with one failure that the PR caused gets no rerun, because the fix starts a new run (Codex, Copilot CLI).
- The rules read how each job ended, because a job with no runner has no log (Codex).
- The base is read once more just before the merge command (Codex).
- A time-out or a wrong base just before the merge has the same result as in the first check (Codex).

Rejected:

- Codex: a check that ends in the same moment as the timer still counts as a time-out: the last read shows that all checks passed, so the PR is ready.
- Copilot CLI: a job that still waits for a runner after 30 minutes is rerun: the issue says that a wait that runs out makes the PR not ready, and GitHub does not rerun a job of a run that has not ended.

Plan review: 1 round, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

## Review rounds

Review round (`code-review` with the docs check, Codex, Copilot CLI): 1 round, last result: `code-review` 7 findings, Codex 3, Copilot CLI 3; all fixed but one. The loop ended because no finding changed a requirement or a contract. Rejected findings:

- Copilot CLI: the base can change between the last read and the merge: GitHub has no merge condition on the base, the time between is under a second, and the check after the merge finds it

PR review: 2 rounds, Copilot (GitHub): 1 finding in round 1, fixed; no finding in round 2. CodeRabbit: not available (skipped by the owner, out of credits). Rejected findings: none.

## State

Nothing is left open.

Closes #76

***

**Comment** by `coderabbitai[bot]`, 2026-12-25T19:40:57Z, https://github.com/tmathura/claude-runway/pull/159#issuecomment-8074830241

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- This is an auto-generated comment: rate limited by coderabbit.ai -->

> [!WARNING]
> ## Review limit reached
> 
> You've used all free OSS reviews for now. Wait for the free limit to reset to keep reviewing this public repository.
> 
> **Next included review available in 38 minutes.**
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
> - **Run ID**: `f30e4bfd-ee3c-4cc9-a7d1-000363d834d1`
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
> Reviewing files that changed from the base of the PR and between 7bddb86d95376527df27a898026bb5b5002b8857 and 6fa2adcc0313ecf2c0f67a90cb5f258223814611.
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
> * `.claude/skills/workflow-common/EXPORT-RECOVERY.md`
> * `.claude/skills/workflow-common/EXPORT.md`
> * `.claude/skills/workflow-manual/pr-and-merge.md`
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



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=159)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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

**Review (COMMENTED, on commit `fd2c8dc51ef44f4fad634af832a9531f81b97581`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-25T19:44:39Z, https://github.com/tmathura/claude-runway/pull/159#pullrequestreview-6509997472

<!-- ccr-overview-v2 -->

### 🟡 Changes recommended

Both PR queries omit `baseRefName`, leaving the recovery guard without a base value after resume and potentially blocking a valid merge into `main`.

<details open>
<summary><strong>1 open issue</strong></summary>

- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.png" alt="Medium severity" width="62" height="18" align="texttop"></picture> [Fetch baseRefName before validating resumed PRs](https://github.com/tmathura/claude-runway/pull/159#discussion_r5056825273) · New
</details>

<details>
<summary><strong>What changed in this PR</strong></summary>

Updates the shared merge workflow to bound CI waits, retry unrelated failures once, and require PRs to target `main`. No mod files change.

**Changes:**
- Limits each CI wait to 30 minutes with explicit timeout outcomes.
- Centralizes failure classification and the one-rerun rule.
- Adds base checks to merge readiness and export recovery.

| File | Description |
| ---- | ----------- |
| `tests/​workflow-reference.test.mjs` | Adds assertions for shared workflow rules. |
| `.claude/​skills/​workflow-manual/​pr-and-merge.md` | Defines bounded waits, reruns, and base checks. |
| `.claude/​skills/​workflow-common/​EXPORT.md` | Applies shared rules to export merges. |
| `.claude/​skills/​workflow-common/​EXPORT-RECOVERY.md` | Adds a base guard for merged-export recovery. |
| `.claude/​skills/​workflow-auto/​SKILL.md` | Updates automatic outcomes and shared-rule references. |
</details>

<sub>Review effort: Balanced</sub>

***

**Review (COMMENTED, on commit `6fa2adcc0313ecf2c0f67a90cb5f258223814611`)** by `tmathura`, 2026-12-25T19:50:51Z, https://github.com/tmathura/claude-runway/pull/159#pullrequestreview-6510024206

_(empty)_

***

**Review (COMMENTED, on commit `6fa2adcc0313ecf2c0f67a90cb5f258223814611`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-25T19:53:13Z, https://github.com/tmathura/claude-runway/pull/159#pullrequestreview-6510034650

<!-- ccr-overview-v2 -->

### 🔵 Needs a closer look

The new background-watch timeout and GitHub rerun-attempt paths, including after resume, remain unvalidated and require human verification before approval.

**No open issues** 🎉

<details>
<summary><strong>1 resolved since last review</strong></summary>

- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.png" alt="Medium severity" width="62" height="18" align="texttop"></picture> [Fetch baseRefName before validating resumed PRs](https://github.com/tmathura/claude-runway/pull/159#discussion_r5056825273)
</details>

<sub>Review effort: Balanced</sub>

***

**Review thread on `.claude/skills/workflow-common/EXPORT-RECOVERY.md` (resolved, outdated)** by `copilot-pull-request-reviewer`, 2026-12-25T19:44:39Z, https://github.com/tmathura/claude-runway/pull/159#discussion_r5056825273

Neither the PR list in point 1 nor the fallback `gh pr view` in point 3 requests `baseRefName`, so this new guard has no base value after a resume. A valid merge into `main` can therefore hit the stop condition instead of completing recovery. Request the field in both queries, or explicitly read it here before recording the outcome.

***

**Reply in the thread** by `tmathura`, 2026-12-25T19:50:51Z, https://github.com/tmathura/claude-runway/pull/159#discussion_r5056848476

Fixed. The recovery now reads the base itself with `gh pr view <pr> --json baseRefName` before it takes the merged PR as a success, and goes on only when the command prints `main`. A read that fails twice keeps the record open and is reported.
