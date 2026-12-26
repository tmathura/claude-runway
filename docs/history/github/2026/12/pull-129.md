---
kind: "pull"
number: 129
title: "[#60] Open a new PR when the only PR of the branch is closed"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-25T08:34:29Z"
closed_at: "2026-12-25T08:51:19Z"
merged_at: "2026-12-25T08:51:19Z"
merge_commit: "d51fec9110497a8d1916cd4b29d063d178b0418e"
head: "bugfix/60-open-pr-after-closed-one"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/129"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: null
release_runs: []
---

# PR #129: [#60] Open a new PR when the only PR of the branch is closed

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-25T08:34:29Z, https://github.com/tmathura/claude-runway/pull/129

## Problem

`workflow-pr` looked for the PR of a branch with `gh pr view` and no number. When no PR is open, that command returns a closed or merged one. The skill had no case for that, so a run could edit the body of a closed PR and never open a new one. For example, the branch `export/32-history` has only the closed PR #34. The resume steps of `workflow-manual` had the same lookup.

## Change

- **`workflow-pr`:** a new section "Find the PR" lists the PRs of the branch to `main`, in all states, and leaves out PRs from forks. Only an open one is edited, by its number. With none open, the skill opens a new PR. It never edits or reopens a closed or merged PR, and it names each one in its report.
- A lookup that fails twice, or a list of 100 PRs that can be cut off, stops the skill.
- The lookup runs again just before the create or the edit. When the open PR was closed or merged in the meantime, the skill stops.
- The body of the newest closed PR is read for its rejected findings, so that a new PR keeps them.
- **`resume.md`:** it uses the same lookup. An open PR wins. A merged PR with none open stops the run. A closed PR counts as no PR. A worktree from before this change has an older `workflow-pr`; the run then follows the one of the main checkout.

The other places in the workflow skills that call `gh pr view` give a number already. The mod does not change, so this is not a release.

## Testing

- On the last commit, on Windows: `npm ci`, `npm run build`, `npm test` (429 passed, 10 skipped, which need CI or another system), `npm run check-version`, `claude plugin validate plugins/runway` and `claude plugin test plugins/runway` (33 passed) all ended with exit 0.
- New checks in `tests/workflow-reference.test.mjs` hold the rules in both files, and one test forbids `gh pr view` with an option and no number. They failed before the change.
- The lookup ran by hand: `export/32-history` gives the closed PR #34, `export/122-history` the merged PR #128, and a branch with no PR an empty list.

Not checked: a full run of the skill on a branch whose PR is closed. A PR from a fork, a failed lookup and a list of 100 PRs were not tried. The owner did not try it.

## Plan comparison

- **Agree:** Codex, Copilot CLI and this plan name the same cause: the lookup reads `state` and does not use it. All change `workflow-pr/SKILL.md` and `workflow-manual/resume.md`. Only an `OPEN` PR is edited, and a closed or merged one leads to a new PR.
- **Differ, the command:** Codex and Copilot CLI keep `gh pr view`, because that is the smaller change. This plan uses `gh pr list --head`, as `EXPORT-RECOVERY.md` does already. #73 asks this ticket to leave out PRs from forks and to name the closed PR, and one `gh pr view` shows only one PR.
- **Differ, a merged PR in `resume.md`:** Copilot CLI counts it as "no PR yet". Codex keeps it as a sign that the work after the merge is due. This plan stops and reports it, because #74 makes the rule for that case, and a new PR for merged work would be wrong.
- **Taken from Codex:** a lookup that fails is never "no PR".
- **Taken from Copilot CLI:** a test for the rules in both files. It is in this plan too.
- **Added by the plan review:**
  - Only PRs to `main` count (`--base main`).
  - A list of 100 PRs can be cut off, so it stops the run, as in `EXPORT-RECOVERY.md`.
  - The skill looks for the PR again just before it creates or edits one, because the PR can close while the body is written.
  - `resume.md` keeps the field `reviewDecision`. An open PR wins. With none open, a merged one stops the run, and a closed one counts as no PR.
- **Rejected in the plan review:**
  - Codex: the PR review loop needs a rule for a new PR number: step 1 of each round reads the number again, and `workflow-pr` prints it.
  - Codex: a run of the whole skill against a sample PR as a check: the lookup is run by hand on real branches, and a test holds the text of the rules.

Plan review: 1 round, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

## Review rounds

Review round (`code-review`, Codex, Copilot CLI): 1 round, last result: Codex needs-attention, Copilot CLI needs-attention, `code-review` 3 findings, the docs check no finding; the loop ended because no finding changed a requirement or a contract. Rejected findings:

- Codex and Copilot CLI: the test misses `gh pr view` with no option, or with a pipe, after it: normal text names the command in this form too, and the three calls that were wrong all had an option

PR review: 2 rounds. Copilot (GitHub) found that a resumed older worktree still used its old `workflow-pr`; this is fixed. On the last head it had no finding. CodeRabbit: not available (rate limited). Rejected findings of the local reviews of the fix:

- Codex and code-review: the main checkout can have an old `workflow-pr` too: the rule and the section came in the same commit, only a main checkout that was not pulled is behind, and the one worktree from before this ticket (#13) has no PR
- code-review: the rule to use the main checkout's `workflow-pr` is lost after a summary of the conversation: it holds only for a worktree from before this ticket, and the only one (#13) has no PR
- Codex: a merge of `origin/main` in point 4 changes the step where the run goes on: that merge was taken back
- code-review: a merge in point 4 skips tests, and stops on uncommitted work, on simple conflicts and on `test.md`: that merge was taken back

## State

- #73 is next: `workflow-pr` still makes a commit when the checkout is not clean.
- #74 makes the rule for the resume of a ticket whose PR is merged. Until then the resume stops and reports it.

Closes #60

***

**Comment** by `coderabbitai[bot]`, 2026-12-25T08:34:38Z, https://github.com/tmathura/claude-runway/pull/129#issuecomment-8061146153

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- This is an auto-generated comment: rate limited by coderabbit.ai -->

> [!WARNING]
> ## Review limit reached
> 
> You've used all free OSS reviews for now. Wait for the free limit to reset to keep reviewing this public repository.
> 
> **Next included review available in 27 minutes.**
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
> - **Run ID**: `db08dccd-6b9a-45b5-a3bb-4e0c3b771d5d`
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
> Reviewing files that changed from the base of the PR and between 5407bed125021c7e181d18b80ace8b530be21b09 and bf2c43a99d2ad64f759329861760614f5e1d5454.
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
> * `.claude/skills/workflow-manual/resume.md`
> * `.claude/skills/workflow-pr/SKILL.md`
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



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=129)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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

**Review (COMMENTED, on commit `c0934c1565edad2ee193f448cb63161fae098ac5`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-25T08:37:46Z, https://github.com/tmathura/claude-runway/pull/129#pullrequestreview-6505990219

<!-- ccr-overview-v2 -->

### 🟡 Changes recommended

The resume flow can skip refreshing older worktrees, leaving stale workflow-pr instructions that may edit a closed PR instead of opening a new one.

<details open>
<summary><strong>1 open issue</strong></summary>

- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.png" alt="Medium severity" width="62" height="18" align="texttop"></picture> [Refresh stale worktree instructions before targeting the PR](https://github.com/tmathura/claude-runway/pull/129#discussion_r5053829869) · New
</details>

<details>
<summary><strong>What changed in this PR</strong></summary>

Updates the ticket workflow to open a new PR when a branch has only closed or merged PRs, without changing the Runway mod.

**Changes:**
- Adds state-aware PR lookup and rechecks before creating or editing.
- Updates resume handling for open, closed, and merged PRs.
- Adds regression checks for lookup rules.

| File | Description |
| ---- | ----------- |
| `tests/​workflow-reference.test.mjs` | Guards lookup rules and rejects option-first, unnumbered PR-view calls. |
| `.claude/​skills/​workflow-pr/​SKILL.md` | Adds state-aware lookup, rechecks, and closed-PR reporting. |
| `.claude/​skills/​workflow-manual/​resume.md` | Uses the shared lookup and stops on merged PRs when none are open. |
</details>

<sub>Review effort: Balanced</sub>

***

**Review (COMMENTED, on commit `bf2c43a99d2ad64f759329861760614f5e1d5454`)** by `tmathura`, 2026-12-25T08:48:22Z, https://github.com/tmathura/claude-runway/pull/129#pullrequestreview-6506065563

_(empty)_

***

**Review (COMMENTED, on commit `bf2c43a99d2ad64f759329861760614f5e1d5454`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-25T08:50:35Z, https://github.com/tmathura/claude-runway/pull/129#pullrequestreview-6506078243

<!-- ccr-overview-v2 -->

### 🟢 Approval recommended

There are no active review issues for the workflow PR-handling changes.

**No open issues** 🎉

<details>
<summary><strong>1 resolved since last review</strong></summary>

- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.png" alt="Medium severity" width="62" height="18" align="texttop"></picture> [Refresh stale worktree instructions before targeting the PR](https://github.com/tmathura/claude-runway/pull/129#discussion_r5053829869)
</details>

<sub>Review effort: Balanced</sub>

***

**Review thread on `.claude/skills/workflow-manual/resume.md` (resolved, outdated)** by `copilot-pull-request-reviewer`, 2026-12-25T08:37:46Z, https://github.com/tmathura/claude-runway/pull/129#discussion_r5053829869

An older worktree that already has `REFERENCE.md` and `REVIEW-LOOP.md` skips the refresh in step 4, so this fallback updates only the lookup. Step 8 still uses that worktree's old `workflow-pr`, as required by `workflow-common/REFERENCE.md:37–40`, and can edit the closed PR instead of opening a new one. Extend step 4's refresh check to cover a missing "Find the PR" section before continuing.

***

**Reply in the thread** by `tmathura`, 2026-12-25T08:48:22Z, https://github.com/tmathura/claude-runway/pull/129#discussion_r5053886270

Fixed in bf2c43a. When the `workflow-pr` of the worktree has no section "Find the PR", the run follows the one of the main checkout in its place, at each step. I did not extend the merge in point 4: it would skip tests and reviews, and it would stop on uncommitted work and on simple conflicts.
