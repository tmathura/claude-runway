---
kind: "pull"
number: 131
title: "[#73] Stop workflow-pr from committing unreviewed changes"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-25T09:24:13Z"
closed_at: "2026-12-25T09:35:25Z"
merged_at: "2026-12-25T09:35:25Z"
merge_commit: "9341b17d0ebd0b66c0771bbb5aeaf9804a72ade3"
head: "bugfix/73-stop-workflow-pr-committing-changes"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/131"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: null
release_runs: []
---

# PR #131: [#73] Stop workflow-pr from committing unreviewed changes

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-25T09:24:13Z, https://github.com/tmathura/claude-runway/pull/131

## Problem

`workflow-pr` ran `workflow-commit` when `git status` was not empty, and then pushed that commit. It runs after the last review round, so no test and no reviewer saw the commit, and the PR could merge with it. The same check also stopped on an untracked file that has nothing to do with the ticket, though a push sends only commits.

## Change

- **`workflow-pr`, check 4:** the skill never commits. A tracked change, or an untracked file that the ticket made, stops the push and is named. A file in the planning folder, or one that nobody can place, counts as the ticket's. Any other untracked file is listed in the report, and the push goes on.
- **`workflow-manual` Step 8 and step 7 of the PR review loop:** they look for such a change before the push and send it back through the tests and a review round. They never commit a file when it is not clear that the ticket needs it; they stop and ask. An export branch skips this check in the loop.
- **The page step (`REFERENCE.md`):** it no longer commits Markdown of the planning folder, because no review saw that commit. The commit of the page itself still needs no round.
- **`workflow-commit`:** for the page commit it does not ask about untracked files.
- **The rules on untracked files** in `workflow-manual` and `workflow-auto` say now that a push and its page commit go on. The next other commit still asks, and so does Step 9, because the cleanup after the merge removes the worktree. Under `workflow-auto` that is Not done.
- The commit of a PR review round gets the list of its files, so that a new file is not left out.

The mod does not change, so this is not a release.

## Testing

- On the last commit, on Windows: `npm ci`, `npm run build`, `npm test` (430 passed, 10 skipped, which need CI or another system), `npm run check-version`, `claude plugin validate plugins/runway` and `claude plugin test plugins/runway` (33 passed) all ended with exit 0.
- New checks in `tests/workflow-reference.test.mjs` hold each rule, and one test forbids a commit in `workflow-pr`. They failed before the change.
- In a sample repo, `git status --porcelain --untracked-files=all` named a staged change, an unstaged change, a deleted file and each file in a new folder.

Not checked: a full run of the skills with a late change, with an unrelated file, or with a page commit. The owner did not try it.

## Plan comparison

- **Agree:** Codex, Copilot CLI and this plan name the same cause: check 4 treats every change alike and commits it after the last review. All three let the callers commit and review, stop on a change of the ticket, and only list an untracked file that is not the ticket's. When it is not clear whose a file is, the push stops.
- **Taken from Codex:** `--untracked-files=all`, so that each file in a new folder is named.
- **Differ, `resume.md`:** Codex and Copilot CLI add a rule for a worktree that has the lookup of #60 and the old check 4. This plan leaves it out, because no such worktree exists.
- **Differ, `REFERENCE.md`:** only this plan changes the page step, which could also commit Markdown that no review saw.
- **Differ, the test:** Codex also wants pushes in a sample repo. The rules are text that Claude follows, so a test can hold only the text.
- **Added by the plan review:** the page commit asks nothing about an untracked file that is not the ticket's, and `workflow-commit` holds that rule (Codex, Copilot CLI). A late change goes back to a step that runs the commands (Codex). Test rows for each rule (Copilot CLI). The full `npm test` (Codex).
  An untracked file in the planning folder counts as the ticket's, because the page builder reads it (Codex).
- **Rejected in the plan review:**
  - Codex: a note that a reviewer is not available also runs `workflow-pr`, which could push a local commit: the loop makes no commit while it waits, and the head that it waits for is the local `HEAD`.
  - Codex: a test change is "Not done" in `workflow-auto`: that row is about a test that would have to change its meaning. New rows are the tests of this ticket.
  - Codex: a push for each case in a sample repo: the rules are text that Claude follows, and a test can hold only the text.
  - Copilot CLI: a clean checkout can hold a commit that no review saw, when somebody commits by hand and runs `workflow-pr` alone: `main` does the same, and the issue is about the commit that the skill makes.
  - Copilot CLI: more than 3 hand-written files: `workflow-auto` goes on in this case, and the issue names most of these files.
  - Codex: a page step that was cut off with the page staged fails when it runs again in the same session: `main` does the same, it stops safely, and a resume clears the page.

Plan review: 3 rounds, Codex needs-attention, Copilot CLI approve; exit: no finding changed a requirement or a contract

## Review rounds

Review round (`code-review`, Codex, Copilot CLI): 2 rounds, last result: Codex needs-attention, Copilot CLI approve, `code-review` 1 finding, the docs check no finding. The confirmed findings of the last round are fixed, and the loop ended because none changed a requirement or a contract. Rejected findings:

- Codex: a clean online review skips the check for a late change in step 7: nothing is pushed then, and Step 9 finds the checkout not clean and sends the change back to Step 4
- Copilot CLI: sample runs for each kind of file and for the order of the steps: the rules are text that Claude follows, and a test can hold only the text

PR review: 2 rounds. Copilot (GitHub) found that no test held the new rule of the page step; a test row is added. On the last head it had no open issue. CodeRabbit had no finding on the first head. CodeRabbit: not available (rate limited) for the last head. Rejected findings:

- Copilot (GitHub): full runs of the skills with a late change, an unrelated file and a page commit are missing: this names no defect, "Not checked" says it, and a test can hold only the text

## State

- `workflow-pr` does not see a commit that somebody made by hand after the last review round. `main` does the same.

Closes #73

***

**Comment** by `coderabbitai[bot]`, 2026-12-25T09:24:22Z, https://github.com/tmathura/claude-runway/pull/131#issuecomment-8062199251

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- recent_review_status_start -->

No actionable comments were generated in the recent review.

<!-- recent_review_status_end -->
<strong>Merge Risk:</strong> <strong><picture><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/risk-unassessed-16.svg" width="16" height="16" align="absmiddle" alt=""></picture> Minimal</strong> · up to <code>0a44f</code>

<!-- final_review_risk_start -->
<!-- final_review_risk_label
**Merge Risk:** **⚪ Minimal** · up to `0a44f`
-->
<!-- final_review_risk_coverage:{"sourceCommitId":"0a44f1622802b394329781585cb1256d3384f4c8","coveredCommitId":"0a44f1622802b394329781585cb1256d3384f4c8","kind":"reviewed"} -->

The workflow now sends pending ticket changes back through tests and review before pushing, while allowing unrelated untracked files to remain. No concrete merge-blocking issue is established; full workflow execution remains unverified.
<!-- final_review_risk_end -->
<!-- walkthrough_start -->

<details>
<summary><strong>Walkthrough</strong></summary>
<dl>
<dd>
<br>

The workflow instructions now route uncommitted ticket changes through checks and review before invoking `workflow-pr`. The skill no longer commits changes and distinguishes ticket-related changes from unrelated untracked files.

**Changes: Pre-push review flow**

|Layer / File(s)|Summary|
|:---|:---|
|**Check and review ticket changes** <br> `.claude/skills/workflow-manual/pr-and-merge.md`, `.claude/skills/workflow-common/PR-REVIEW-LOOP.md`, `.claude/skills/workflow-common/REFERENCE.md`, `.claude/skills/workflow-auto/SKILL.md`, `.claude/skills/workflow-commit/SKILL.md`, `.claude/skills/workflow-manual/SKILL.md`|Manual and review-loop instructions check for uncommitted ticket changes before the page step and `workflow-pr`. If ticket changes are found, they return to checks and review. Related instructions clarify page commits and when unrelated untracked files stop the workflow.|
|**Apply the workflow-pr status gate** <br> `.claude/skills/workflow-pr/SKILL.md`, `tests/workflow-reference.test.mjs`|`workflow-pr` stops on tracked changes and ticket-related or unplaceable untracked files. It allows unrelated untracked files and requires their names in the report. Tests assert these instructions and that `workflow-pr` does not commit.|

<!-- change_assessment_start -->






**Estimated code review effort:** 2 (Simple) | ~15 minutes

<!-- change_assessment_commit:"0a44f1622802b394329781585cb1256d3384f4c8" -->
<!-- change_assessment_priority:{"version":1,"urgency":"p2","manual":false} -->
**Change:** Bug fix · **Severity of issue fixed:** Medium
<!-- change_assessment_end -->

</dd>
</dl>
</details>

<!-- walkthrough_end -->
<!-- pre_merge_checks_walkthrough_start -->

<details>
<summary><strong>Pre-merge checks: <sup><picture><img src="https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-counter-passed-14-v2.svg" width="14" height="14" align="middle" alt="Passed" title="Passed"></picture></sup> 4</strong></summary>
<dl>
<dd>
<br>

| Check | Explanation |
| :- | :- |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Title check | The title "[`#73`] Stop workflow-pr from committing unreviewed changes" matches the main change. The PR changes workflow guidance so workflow-pr never commits, and it stops the push when ticket changes … |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Linked Issues check | Details from the previous assessment are unavailable. |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Out of Scope Changes check | Details from the previous assessment are unavailable. |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Description Check | Check skipped - CodeRabbit’s high-level summary is enabled. |

<details>
<summary><strong>Full details: Title check</strong></summary>
<dl>
<dd>
<br>

**Explanation**

The title "[`#73`] Stop workflow-pr from committing unreviewed changes" matches the main change. The PR changes workflow guidance so workflow-pr never commits, and it stops the push when ticket changes remain uncommitted. The title names the ticket and the core behavior. It does not cover the related changes to workflow-manual, workflow-auto, workflow-commit, and the review loop, but it does not need to.

</dd>
</dl>
</details>

</dd>
</dl>
</details>

<!-- pre_merge_checks_walkthrough_end -->
<!-- tips_start -->



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=131)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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



<!-- recent_review_start -->

<h6>
<details>
<summary><strong><picture><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/info.svg" width="12" height="12" align="absmiddle" alt=""></picture> Recent review info</strong></summary>
<dl>
<dd>
<br>

<!-- review_info_content -->
<details>
<summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/cog-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/cog.svg" width="16" height="16" align="absmiddle" alt=""></picture> Run configuration</strong></summary>
<dl>
<dd>
<br>

- **Source mode**: Auto
- **Repository**: Unavailable
- **Branch**: Unavailable
- **File**: No configuration file from this repository applied
- **Commit**: Unavailable
- **Layers**: Organization UI
- **Review profile**: CHILL
- **Plan**: Advanced
- **Run ID**: `1e035677-d54b-42b8-b031-e57a3784558d`

</dd>
</dl>
</details>

<details>
<summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/git-commit-horizontal-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/git-commit-horizontal.svg" width="16" height="16" align="absmiddle" alt=""></picture> Commits</strong></summary>
<dl>
<dd>
<br>

Reviewing files that changed from the base of the PR and between 03b92433b04fbc0de1a6f568b6e1d609dbaafe2f and 0a44f1622802b394329781585cb1256d3384f4c8.

</dd>
</dl>
</details>

<details>
<summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner.svg" width="16" height="16" align="absmiddle" alt=""></picture> Files selected for processing: 8</strong></summary>
<dl>
<dd>
<br>

* `.claude/skills/workflow-auto/SKILL.md`
* `.claude/skills/workflow-commit/SKILL.md`
* `.claude/skills/workflow-common/PR-REVIEW-LOOP.md`
* `.claude/skills/workflow-common/REFERENCE.md`
* `.claude/skills/workflow-manual/SKILL.md`
* `.claude/skills/workflow-manual/pr-and-merge.md`
* `.claude/skills/workflow-pr/SKILL.md`
* `tests/workflow-reference.test.mjs`

</dd>
</dl>
</details>

**Included review availability:** This review used your included allowance. Your plan provides up to 1 included review per hour; 0 remain after this review.

</dd>
</dl>
</details>
</h6>

<!-- recent_review_end -->


<!-- internal state start -->


<!-- [left out: 11048 characters of encoded text] -->

<!-- internal state end -->

***

**Comment** by `tmathura`, 2026-12-25T09:35:12Z, https://github.com/tmathura/claude-runway/pull/131#issuecomment-8062425247

On the review of 5defcea ("Needs a closer look"): the full runs of the skills with a late change, an unrelated file and a page commit were not done. The PR body says so under "Not checked". The review names no defect, so nothing changes here. The next tickets use these steps in real work.

***

**Review (COMMENTED, on commit `0a44f1622802b394329781585cb1256d3384f4c8`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-25T09:28:48Z, https://github.com/tmathura/claude-runway/pull/131#pullrequestreview-6506315519

<!-- ccr-overview-v2 -->

### 🟡 Changes recommended

The no-commit regression test omits the shared reference’s Markdown prerequisite, allowing an unreviewed planning commit before push to be reintroduced without failing tests.

<details open>
<summary><strong>1 open issue</strong></summary>

- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.png" alt="Medium severity" width="62" height="18" align="texttop"></picture> [Add a regression test preventing unreviewed planning Markdown commits](https://github.com/tmathura/claude-runway/pull/131#discussion_r5054083514) · New
</details>

<details>
<summary><strong>What changed in this PR</strong></summary>

Addresses #73 by preventing workflow-generated commits from bypassing tests and review. Changes affect workflow instructions and tests, not the mod.

**Changes:**
- Makes `workflow-pr` refuse pending ticket changes without committing them.
- Routes late changes through tests and review while preserving page and export exceptions.
- Clarifies unrelated untracked-file handling and adds regression guards.

| File | Description |
| ---- | ----------- |
| `tests/​workflow-reference.test.mjs` | Adds workflow regression guards. |
| `.claude/​skills/​workflow-pr/​SKILL.md` | Removes automatic commits and classifies pending files. |
| `.claude/​skills/​workflow-manual/​SKILL.md` | Clarifies untracked-file handling. |
| `.claude/​skills/​workflow-manual/​pr-and-merge.md` | Routes late changes through tests and review. |
| `.claude/​skills/​workflow-common/​REFERENCE.md` | Requires planning Markdown to be committed before page generation. |
| `.claude/​skills/​workflow-common/​PR-REVIEW-LOOP.md` | Checks late changes and supplies explicit commit file lists. |
| `.claude/​skills/​workflow-commit/​SKILL.md` | Exempts page commits from untracked-file questions. |
| `.claude/​skills/​workflow-auto/​SKILL.md` | Defines automated handling of unrelated untracked files. |
</details>

<sub>Review effort: Balanced</sub>

***

**Review (COMMENTED, on commit `5defcea365a35cfe9238e11131d506a2935c3f7b`)** by `tmathura`, 2026-12-25T09:32:16Z, https://github.com/tmathura/claude-runway/pull/131#pullrequestreview-6506335087

_(empty)_

***

**Review (COMMENTED, on commit `5defcea365a35cfe9238e11131d506a2935c3f7b`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-25T09:34:46Z, https://github.com/tmathura/claude-runway/pull/131#pullrequestreview-6506349561

<!-- ccr-overview-v2 -->

### 🔵 Needs a closer look

Human validation is needed because late-change, unrelated-file, and page-commit end-to-end runs remain unvalidated, and text assertions cannot establish safe unattended push/merge sequencing.

**No open issues** 🎉

<details>
<summary><strong>1 resolved since last review</strong></summary>

- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.png" alt="Medium severity" width="62" height="18" align="texttop"></picture> [Add a regression test preventing unreviewed planning Markdown commits](https://github.com/tmathura/claude-runway/pull/131#discussion_r5054083514)
</details>

<sub>Review effort: Balanced</sub>

***

**Review thread on `.claude/skills/workflow-common/REFERENCE.md` line 357 (resolved)** by `copilot-pull-request-reviewer`, 2026-12-25T09:28:48Z, https://github.com/tmathura/claude-runway/pull/131#discussion_r5054083514

The new no-commit test checks only `workflow-pr/SKILL.md`; the existing page-step tests cover building and recovery, not this Markdown prerequisite. Restoring the old instruction to commit planning Markdown here would therefore pass the tests while reintroducing an unreviewed commit before the push. Please add a text guard in `tests/workflow-reference.test.mjs` for requiring committed Markdown and returning pending changes to the caller's tests and review.

***

**Reply in the thread** by `tmathura`, 2026-12-25T09:32:16Z, https://github.com/tmathura/claude-runway/pull/131#discussion_r5054099412

Fixed in 5defcea: a new row in the guards test holds both sentences of the rule. The old sentence has neither of them, so the test fails when it comes back.
