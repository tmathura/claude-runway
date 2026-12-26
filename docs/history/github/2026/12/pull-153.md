---
kind: "pull"
number: 153
title: "[#75] Catch up with the remote branch when a ticket is resumed"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-25T18:19:42Z"
closed_at: "2026-12-25T18:23:32Z"
merged_at: "2026-12-25T18:23:32Z"
merge_commit: "9740479a5ffb02cbfaf0ebe782ec1db1bd5e76ea"
head: "feature/75-catch-up-remote-on-resume"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/153"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: null
release_runs: []
---

# PR #153: [#75] Catch up with the remote branch when a ticket is resumed

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-25T18:19:42Z, https://github.com/tmathura/claude-runway/pull/153

## Problem

A resumed ticket could miss commits. When its worktree was here already, nothing compared the branch with its branch on `origin`. A commit from another computer or from GitHub was missed until the push was refused. Two branches of one ticket were not handled either.

## Change

- **`workflow-branch`, "Catch up":** a new section for a branch that is here already. It fetches and compares the two sides:
  - only the remote has new commits: a fast-forward;
  - only this side has new commits: they stay;
  - both have new commits, or git refuses the fast-forward: stop and ask. Nothing is merged, rebased or reset.
- **`resume.md`:** more than one branch of the ticket stops and asks which one to resume. The branch of a merged PR does not count. The catch-up runs before any step, and its text comes from the main checkout, because a worktree can be older.
- **`workflow-auto`:** a new row "Resume stops": Not done.

No mod file changes, so this is not a release.

## Testing

- `npm ci --include=dev`, `npm run build`, `npm test` (481 tests, 471 pass, 0 fail, 10 skipped), `npm run check-version`, `claude plugin validate plugins/runway` and `claude plugin test plugins/runway` (33 pass) ended with exit 0.
- New rows in the text test check each case.
- The git commands ran in a throwaway repo: behind, ahead, both, behind with a local change in the same file, and a remote branch that was deleted. Each gave the result that the text expects.

Not checked: a full resume of a real ticket from another computer.

## Plan comparison

Blind plans by Codex and Copilot CLI, before they saw Claude's plan.

- **Agree:** resume counts the different branch names here and on `origin` and stops at more than one; one catch-up in `workflow-branch` with `rev-list --left-right --count` and `merge --ff-only`; it stops on a branch that has diverged and on local changes in the way; a new row in `workflow-auto`; no release.
- **Differ:** Codex makes the catch-up a section of its own that resume uses directly, so that a branch with a worktree does not run the whole setup again. Taken. Claude's first plan sent such a branch through `workflow-branch`.
- **Taken from them:** the catch-up runs before the planning files are moved and the dependencies are installed (Copilot CLI).
- **Added by Claude:** `ls-remote` decides whether the remote branch exists, because the local copy of a deleted remote branch stays here. The row "Resume stops" that the issue names is not on `main` any more, so the row is new.
- **From the plan review (Codex):** resume takes the catch-up from the main checkout, because an older worktree does not have it; when the branch is behind, a merge that is not committed yet stops the catch-up and asks (with nothing to catch up, the merge goes on as before); after the answer to go on with an open PR, the branch of that PR is the one, also when there are others. Nothing was rejected.

Plan review: 1 round, Codex needs-attention, Copilot CLI approve; exit: no finding changed a requirement or a contract

## Review rounds

Review round (`code-review` with the docs check, Codex, Copilot CLI): 1 round, last result: Copilot CLI approve, `code-review` no finding, Codex 2 findings, of which 1 is fixed. The loop ended because no finding changed a requirement or a contract. Rejected findings:

- Codex: a push from another computer between the fetch and ls-remote is missed: that needs a push within a second, and the later push of this run is then refused, so nothing is lost.

PR review: 1 round, Copilot (GitHub): 1 finding, rejected (below); CodeRabbit: not available (skipped by the owner, out of credits).

Rejected finding of the PR review:

- Copilot (GitHub): an unfinished merge must also stop when there is nothing to catch up: the run left that merge staged on purpose, and `resume.md` on `main` goes on with it. The issue does not ask to change that.

## State

Nothing is left open.

Closes #75

***

**Comment** by `coderabbitai[bot]`, 2026-12-25T18:19:49Z, https://github.com/tmathura/claude-runway/pull/153#issuecomment-8073283050

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- This is an auto-generated comment: rate limited by coderabbit.ai -->

> [!WARNING]
> ## Review limit reached
> 
> You've used all free OSS reviews for now. Wait for the free limit to reset to keep reviewing this public repository.
> 
> **Next included review available in 2 minutes.**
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
> - **Run ID**: `a71677ad-dbfc-42f7-9b1e-ec96f78cfef2`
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
> Reviewing files that changed from the base of the PR and between 1d39f92407e57f2e11c37768bb257e52b2013ce9 and cca9788ee50e665cf6072fb73fa960cba402c6db.
> 
> </dd>
> </dl>
> </details>
> 
> <details>
> <summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner.svg" width="16" height="16" align="absmiddle" alt=""></picture> Files selected for processing: 4</strong></summary>
> <dl>
> <dd>
> <br>
> 
> * `.claude/skills/workflow-auto/SKILL.md`
> * `.claude/skills/workflow-branch/SKILL.md`
> * `.claude/skills/workflow-manual/resume.md`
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



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=153)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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

**Review (COMMENTED, on commit `cca9788ee50e665cf6072fb73fa960cba402c6db`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-25T18:22:45Z, https://github.com/tmathura/claude-runway/pull/153#pullrequestreview-6509630019

<!-- ccr-overview-v2 -->

### 🟡 Changes recommended

An in-progress merge can bypass the catch-up check and be continued by resume instructions instead of stopping and asking as agreed.

<details open>
<summary><strong>1 open issue</strong></summary>

- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-light.png" alt="Low severity" width="62" height="18" align="texttop"></picture> [Stop catch-up when a merge is already in progress](https://github.com/tmathura/claude-runway/pull/153#discussion_r5056506953) · New
</details>

<details>
<summary><strong>What changed in this PR</strong></summary>

This PR makes ticket resumes check for remote commits before continuing the workflow.

**Changes:**
- Adds fast-forward catch-up for existing branches, with stops for divergence or blocked updates.
- Requires branch selection when multiple ticket branches exist.
- Marks automatic resume stops as Not done and adds text-based regression checks.

| File | Description |
| ---- | ----------- |
| `tests/​workflow-reference.test.mjs` | Checks branch selection and catch-up instructions. |
| `.claude/​skills/​workflow-manual/​resume.md` | Selects the resume branch and runs catch-up early. |
| `.claude/​skills/​workflow-branch/​SKILL.md` | Adds remote comparison and fast-forward handling. |
| `.claude/​skills/​workflow-auto/​SKILL.md` | Classifies resume stops as Not done. |
</details>

<sub>Review effort: Balanced</sub>

***

**Review (COMMENTED, on commit `cca9788ee50e665cf6072fb73fa960cba402c6db`)** by `tmathura`, 2026-12-25T18:23:16Z, https://github.com/tmathura/claude-runway/pull/153#pullrequestreview-6509632389

_(empty)_

***

**Review thread on `.claude/skills/workflow-branch/SKILL.md` line 74 (resolved)** by `copilot-pull-request-reviewer`, 2026-12-25T18:22:44Z, https://github.com/tmathura/claude-runway/pull/153#discussion_r5056506953

The agreed plan in #75 says an uncommitted merge stops catch-up and asks. However, with `MERGE_HEAD` present and counts of `0 0` (or local-only commits), this returns without checking the merge; `resume.md` then explicitly continues the staged merge. Check for an in-progress merge before this early return, and align the resume and automatic-workflow instructions with the agreed stop.

***

**Reply in the thread** by `tmathura`, 2026-12-25T18:23:16Z, https://github.com/tmathura/claude-runway/pull/153#discussion_r5056508935

Rejected. With `0 0` there is nothing to catch up, so nothing can conflict with the staged merge. The run itself leaves that merge staged ("Bring the branch up to date" in Step 9), and `resume.md` on `main` goes on with it. The issue does not ask to change that. The catch-up stops on it only when the branch is behind, because git then refuses the fast-forward. The sentence in the plan was not clear about this. It is corrected in the issue and in the PR.
