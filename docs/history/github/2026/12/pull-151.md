---
kind: "pull"
number: 151
title: "[#74] Resume a merged ticket, and stop on a closed issue"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-25T17:57:16Z"
closed_at: "2026-12-25T18:00:59Z"
merged_at: "2026-12-25T18:00:59Z"
merge_commit: "4577f329f7328521071c3c700d3599ddccb9ea1f"
head: "feature/74-resume-merged-ticket-stop-closed"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/151"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: null
release_runs: []
---

# PR #151: [#74] Resume a merged ticket, and stop on a closed issue

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-25T17:57:16Z, https://github.com/tmathura/claude-runway/pull/151

## Problem

`workflow-manual` never read the state of the issue and never looked for a merged PR before it started.

- A run that ended after the merge, but before the cleanup, the release run or the history export, could not go on in a new session.
- A run on a closed issue edited the issue, planned it again and made a branch.
- Nothing checked that the merge closed the issue.

## Change

- **`workflow-manual`, "The state of the ticket":** a new first step for a ticket id. It reads the state of the issue and the PRs of the ticket before the issue is changed or a branch is looked for.
  - Closed, with a merged PR: the run goes on with the steps after the merge.
  - Closed, with no merged PR: the run stops and changes nothing.
  - Open, with a merged PR: it asks. The answers are to go on with an open PR, to finish the merged PR, or to stop. New work with no open PR gets a new ticket.
- **`resume.md`, "A merged ticket":** a new section that does points 4 to 9 of Step 9 (cleanup, pull, release run, export, report). Each point is safe to repeat. It never deletes a branch on GitHub or work that did not merge.
- **Step 9, point 3:** after the merge of the ticket's own PR, an issue that is still open is closed with a comment that names the PR.
- **`workflow-auto`:** says that closed issues are never taken and how the owner finishes such a ticket. An open issue with a merged PR and no open PR waits for the owner.
- `REFERENCE.md` names the new section, and says that a merged PR is also the permission for its export. `docs/development.md` has the check in step 11.

No mod file changes, so this is not a release.

## Testing

- `npm ci --include=dev`, `npm run build`, `npm test` (481 tests, 471 pass, 0 fail, 10 skipped), `npm run check-version`, `claude plugin validate plugins/runway` and `claude plugin test plugins/runway` (33 pass) ended with exit 0.
- New tests check that the state is read before the issue is changed, and that each case and each guard is in the text. One test on `main` asked for the old stop at a merged PR. It now asks for the new way.
- The PR query ran on this repo: #72 gives its PR and its export PR, and #82 gives none.

Not checked: a full run of the skill on a ticket that merged in an earlier session.

## Plan comparison

Blind plans by Codex and Copilot CLI, before they saw Claude's plan.

- **Agree:** one check of the issue state and of all PRs before the ticket is edited or a branch is looked for; the PRs are filtered by branch name; a merged ticket goes on at Step 9 point 4 with steps that are safe to repeat; the issue is checked again after a merge; no release.
- **Differ:** Copilot CLI puts the check in `resume.md` and calls it from "Input". Codex and Claude put it in "Input", because a closed issue with no branch never reaches `resume.md`.
- **Differ:** Codex wants the check of the version from the merge commit and its first parent. Taken.
- **Taken from them:** `docs/development.md` names the check (Codex); the state is read again after the close (Codex); a PR that merges after the check goes to the new section too (Codex).
- **Added by Claude after the comparison:** new work on a reopened ticket gets a branch with another name.
- **From the plan review, round 1:** a merged PR with an open issue always asks, also with an open PR and when the merge is found late (Codex, Copilot CLI); an issue that cannot be closed is reported (Codex); the export is not skipped when an earlier one merged, and its CI run is checked (Codex, Copilot CLI); a leftover remote branch is reported, not deleted (Codex); the export of a merged ticket needs no new merge answer (Codex). Nothing was rejected.
- **From the plan review, round 2:** the close of the issue holds only for the ticket's own PR, so the export of a reopened ticket cannot close it (Codex); new work never picks up the branch of the merged PR (Codex); a test on `main` that asks for the old stop changes with the rule (Codex); the same list of PRs gives the export PR (Copilot CLI).
- **Rejected in round 2:** a recovery for a half-finished export of a lost session: `EXPORT.md` leaves the pieces of another run alone, the report names them, and the next export of any ticket holds this history too (Codex). A rule for worktrees made between #60 and this ticket: there are none (Codex). A split because more than 3 files change: `workflow-auto` goes on in this case (Copilot CLI).
- **Changed in the code review, round 2:** new work on a reopened ticket is not done under the old issue any more. It gets a new ticket, because a ticket has one change, one plan and one history entry. A ticket that already has a second, open PR goes on with it.

Plan review: 2 rounds, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

## Review rounds

Review round (`code-review` with the docs check, Codex, Copilot CLI): 3 rounds, last result: Copilot CLI approve, Codex 2 findings and `code-review` 5 findings, of which 3 are fixed. The loop ended because no finding changed a requirement or a contract. Rejected findings:

- Codex: a retry of the close can post the comment a second time: a second comment does no harm, and a check for it needs more rules.
- code-review: going on with an open PR can use the plan of the merged PR: main goes on with an open PR in the same way.
- code-review: leftover export pieces of the merged PR can block the export of the open PR: main does the same, EXPORT.md reports them, and the next export holds the history.
- code-review: an old decision comment can close a ticket that was reopened later: the general rule for these comments is the one on main, and an issue can be opened again.
- Codex: the close after the merge can hit an issue that the owner reopened: that needs a reopen within the 10 seconds after the merge.
- Copilot CLI: the issue can be closed between the check and the first edit: the two steps follow each other within seconds, and main has no check at all.

PR review: 1 round, Copilot (GitHub): no finding, it asks for a real run of the recovery (see "Not checked"); CodeRabbit: not available (skipped by the owner, out of credits). Rejected findings: none.

## State

Nothing is left open.

Closes #74

***

**Comment** by `coderabbitai[bot]`, 2026-12-25T17:57:23Z, https://github.com/tmathura/claude-runway/pull/151#issuecomment-8072849860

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
> - **Run ID**: `59995e1a-5832-43d2-969d-35796ab5b99c`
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
> Reviewing files that changed from the base of the PR and between 68aa355d1448f40e121678c2b936c935c34b9181 and c25d3137d24369cbf54228a9bf4f5fc671921855.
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
> * `.claude/skills/workflow-common/REFERENCE.md`
> * `.claude/skills/workflow-manual/SKILL.md`
> * `.claude/skills/workflow-manual/pr-and-merge.md`
> * `.claude/skills/workflow-manual/resume.md`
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



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=151)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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

**Review (COMMENTED, on commit `c25d3137d24369cbf54228a9bf4f5fc671921855`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-25T18:00:26Z, https://github.com/tmathura/claude-runway/pull/151#pullrequestreview-6509529903

<!-- ccr-overview-v2 -->

### 🔵 Needs a closer look

The recovery path performs destructive local cleanup and resumes release/export operations, but tests cover only instruction wording, leaving end-to-end recovery unverified and requiring human runtime validation.

**No open issues** 🎉

<details>
<summary><strong>What changed in this PR</strong></summary>

Updates the ticket workflow to resume post-merge work safely and stop closed tickets that have no merged PR. No mod code changes or release are included.

**Changes:**
- Checks issue and PR state before editing a ticket or entering a worktree.
- Adds repeatable post-merge recovery and verifies issue closure after merging.
- Updates automated-workflow guidance, documentation and regression tests.

| File | Description |
| ---- | ----------- |
| `tests/​workflow-reference.test.mjs` | Adds state-routing and recovery-guard assertions. |
| `docs/​development.md` | Documents issue closure and post-merge recovery. |
| `.claude/​skills/​workflow-manual/​SKILL.md` | Routes tickets by issue and PR state. |
| `.claude/​skills/​workflow-manual/​resume.md` | Defines merged-ticket cleanup, release and export recovery. |
| `.claude/​skills/​workflow-manual/​pr-and-merge.md` | Checks and closes the issue after merging its PR. |
| `.claude/​skills/​workflow-common/​REFERENCE.md` | Links recovery guidance and clarifies export permission. |
| `.claude/​skills/​workflow-auto/​SKILL.md` | Clarifies closed-issue skips and owner intervention. |
</details>

<sub>Review effort: Balanced</sub>
