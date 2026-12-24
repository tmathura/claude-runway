---
kind: "pull"
number: 110
title: "[#66] Split workflow-manual into files read at the step"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-24T14:18:34Z"
closed_at: "2026-12-24T14:22:17Z"
merged_at: "2026-12-24T14:22:16Z"
merge_commit: "eb39f665460f44a0cf02a17ed8d357afb4c3b780"
head: "feature/66-split-workflow-manual-steps"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/110"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: null
release_runs: []
---

# PR #110: [#66] Split workflow-manual into files read at the step

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-24T14:18:34Z, https://github.com/tmathura/claude-runway/pull/110

## Problem
`.claude/skills/workflow-manual/SKILL.md` was one file of 23,032 bytes. Each run read all of it at its start and after each summary. "Resume" is needed only for a ticket that has a branch, and Steps 8, 8b and 9 only at the end.

## Change
- `resume.md` holds "Resume", and `pr-and-merge.md` holds Steps 8, 8b and 9. Both are next to `SKILL.md`, which has a stub for each.
- "Reading these files" in `REFERENCE.md` names both files, their sections and when to read them. They are a list under the table, because the table has one row for each file of `workflow-common/`.
- The after-compaction hook names the file for Resume and for Steps 8, 8b and 9, also while a loop, a release run, an export or a return to an earlier step runs inside one of them. Its test follows.
- The pointers in `workflow-auto`, `EXPORT.md` step 11 and `docs/development.md` follow.
- A checkout from before the split has neither file. Its own `SKILL.md` still holds the sections, and the stubs, the index, the hook and the top of `resume.md` say so. No merge of `origin/main` is added for it.
- There is no `plan.md`. The Spec Kit parts of Step 1 are at most about 1 KB, and a new ticket reads them at once.

| What | Bytes before | Bytes after |
| --- | --- | --- |
| `SKILL.md` of `workflow-manual` | 23,032 | 12,829 |
| Start of `/workflow-manual` for a new ticket (`REFERENCE.md` and the skill) | 52,236 | 42,814 |
| Start of `/workflow-auto`, no release (the same, its own skill, `REVIEW-LOOP.md`, `RELEASE-RECORD.md`) | 115,215 | 105,824 |

`resume.md` is 2,771 bytes and `pr-and-merge.md` is 8,440 bytes.

This is not a release: no mod file changed.

## Testing
Run locally on Windows by Claude, all passed: `npm run build`, `npm run test:short` (the same tests as `npm test`), `npm run check-version`, `claude plugin validate plugins/runway`, `claude plugin test plugins/runway` (33 tests). CI runs `npm test` on Linux and Windows.

- Word diff: the pieces were joined again in the old order, without the two stubs and the new top lines, and compared with the file on `main`. This is the whole word diff:

  ```text
  - **A ticket id with a branch:** resume it [-(see below).-]{+(`resume.md`).+}
  ```

  To see the move in the PR: `git diff --color-moved --word-diff origin/main -- .claude/skills/workflow-manual`.
- New tests in `tests/workflow-reference.test.mjs`: the index names each step file with its sections, and only those; each stub names its file and the older checkout; the pointers in and to the two files find their section. No existing test in that file changed.
- `tests/shared-settings.test.mjs` changed as the issue asks: it checks the new texts of the hook and that the sections are in the two files.

Not checked: a real resume, a real summary in the middle of Step 9, and a real run from an older worktree.

## Plan comparison

- **All three agree:** cut by section; move the text word for word; `resume.md` and `pr-and-merge.md`; no `plan.md`, because it saves about 1 KB at most and a new ticket reads that text at once; update the index, `workflow-auto`, `EXPORT.md` step 11, the hook with its test, and `docs/development.md`.
- **Codex** gave the sizes: the two moves take 10,615 bytes out of `SKILL.md` before the stubs. It asked for the case of a resume that enters directly at Step 8b or 9.
- **Codex and Copilot** use the inline text of the older `SKILL.md` when a checkout has no split files. Taken.
- **Codex and Copilot** extend the existing index test. Claude's plan puts the two files in a list of their own under the table, because they are in another folder, and adds new tests. The existing test stays as it is.
- **The plan review added:** no merge of `origin/main` for an older worktree, because the merge stops on uncommitted work that can resume today; its own `SKILL.md` still has the sections. The hook also names the step file while a release run or an export runs inside Step 9, and its point 3 uses the same file. The tests check the older-checkout text and the pointer in `EXPORT.md` step 11.
- **Rejected in the plan review:** the file limit of Step 4 (Codex): `workflow-auto` goes on past it, and the issue names these files. New pointers in the texts of `REFERENCE.md` and `REVIEW-LOOP.md` that only name Resume or Step 8 (Copilot): they explain a rule and send nobody there, and the stubs and the index name the file.
- **Round 2 added:** `resume.md` says at its top to read `pr-and-merge.md` first when the run goes on at Step 8, 8b or 9, so the draft check is not missed (Codex); the PR gives the word diff, not only its result (Codex).
- **Rejected in round 2:** the case of a worktree with no workflow skills at all (Codex): the hook on `main` has the same limit today, and Resume point 4 brings the files in. A stop for a checkout where only the split file is missing (Copilot): that is a deleted tracked file, which `git status` shows, and the index test fails on it.

Plan review: 2 rounds, Codex needs-attention, Copilot needs-attention; exit: no finding changed a requirement or a contract

## Review rounds
Review round (`code-review`, Codex, Copilot): 2 rounds. Last result: Copilot approve, Codex one finding, `code-review` one finding, both fixed; the loop ended because no finding changed a requirement or a contract. Rejected findings: none.
PR review: 1 round, no findings (Copilot, CodeRabbit). Rejected findings: none.

## State
Nothing is left open.

Closes #66

***

**Comment** by `coderabbitai[bot]`, 2026-12-24T14:18:43Z, https://github.com/tmathura/claude-runway/pull/110#issuecomment-8035922420

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- recent_review_status_start -->

No actionable comments were generated in the recent review.

<!-- recent_review_status_end -->
<strong>Merge Risk:</strong> <strong><picture><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/risk-unassessed-16.svg" width="16" height="16" align="absmiddle" alt=""></picture> Minimal</strong> · up to <code>d5b67</code>

<!-- final_review_risk_start -->
<!-- final_review_risk_label
**Merge Risk:** **⚪ Minimal** · up to `d5b67`
-->
<!-- final_review_risk_coverage:{"sourceCommitId":"d5b67ff8586972949525731b487e1d742105b71a","coveredCommitId":"d5b67ff8586972949525731b487e1d742105b71a","kind":"reviewed"} -->

The manual’s resume and PR procedures move into separate files, with updated reading guidance and older-checkout fallbacks. No concrete merge-blocking issue is established; live resume scenarios remain unverified.
<!-- final_review_risk_end -->
<!-- walkthrough_start -->

<details>
<summary><strong>Walkthrough</strong></summary>
<dl>
<dd>
<br>

The workflow manual now keeps resume and pull request procedures in separate files beside `SKILL.md`. The reference, session hook, related workflow instructions, development documentation, and tests identify the new files and explain when to read them, including the fallback for older checkouts.

**Changes: Manual workflow file split**

|Layer / File(s)|Summary|
|:---|:---|
|**Resume file and reading guidance** <br> `.claude/skills/workflow-manual/SKILL.md`, `resume.md`, `.claude/skills/workflow-common/REFERENCE.md`, `.claude/settings.json`, `tests/*`, `docs/development.md`|The manual workflow points to `resume.md`, which contains the resume procedure. The reference and hook specify when to read the split files and direct older checkouts to their own `SKILL.md`. Tests check the file references and hook instructions.|
|**Pull request, merge, and release instructions** <br> `.claude/skills/workflow-manual/SKILL.md`, `pr-and-merge.md`, `.claude/skills/workflow-auto/SKILL.md`, `.claude/skills/workflow-common/EXPORT.md`, `tests/*`|Steps 8, 8b, and 9 move to `pr-and-merge.md`. The workflow instructions and tests point to the new file and its sections.|

<!-- change_assessment_start -->


**Estimated code review effort:** 2 (Simple) | ~15 minutes

<!-- change_assessment_commit:"d5b67ff8586972949525731b487e1d742105b71a" -->
<!-- change_assessment_priority:{"version":1,"urgency":"p3","manual":false} -->
**Change:** Refactor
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
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Title check | The title "[`#66`] Split workflow-manual into files read at the step" matches the main change. The PR splits the workflow-manual SKILL.md into step-specific files (resume.md and pr-and-merge.md), leaves… |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Linked Issues check | Details from the previous assessment are unavailable. |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Out of Scope Changes check | Details from the previous assessment are unavailable. |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Description Check | Check skipped - CodeRabbit’s high-level summary is enabled. |

<details>
<summary><strong>Full details: Title check</strong></summary>
<dl>
<dd>
<br>

**Explanation**

The title "[`#66`] Split workflow-manual into files read at the step" matches the main change. The PR splits the workflow-manual SKILL.md into step-specific files (resume.md and pr-and-merge.md), leaves stubs in SKILL.md, and updates the index, hook, and related docs. The issue number prefix and the wording are specific enough for a teammate scanning history to understand the primary change.

</dd>
</dl>
</details>

</dd>
</dl>
</details>

<!-- pre_merge_checks_walkthrough_end -->
<!-- tips_start -->



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=110)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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
- **Run ID**: `8d3867b2-47ed-4487-9e5b-8cfb89f0aa4c`

</dd>
</dl>
</details>

<details>
<summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/git-commit-horizontal-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/git-commit-horizontal.svg" width="16" height="16" align="absmiddle" alt=""></picture> Commits</strong></summary>
<dl>
<dd>
<br>

Reviewing files that changed from the base of the PR and between 4ea8ab189b30a7df338972df601b965e2ce9e8c2 and d5b67ff8586972949525731b487e1d742105b71a.

</dd>
</dl>
</details>

<details>
<summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner.svg" width="16" height="16" align="absmiddle" alt=""></picture> Files selected for processing: 10</strong></summary>
<dl>
<dd>
<br>

* `.claude/settings.json`
* `.claude/skills/workflow-auto/SKILL.md`
* `.claude/skills/workflow-common/EXPORT.md`
* `.claude/skills/workflow-common/REFERENCE.md`
* `.claude/skills/workflow-manual/SKILL.md`
* `.claude/skills/workflow-manual/pr-and-merge.md`
* `.claude/skills/workflow-manual/resume.md`
* `docs/development.md`
* `tests/shared-settings.test.mjs`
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


<!-- [left out: 14168 characters of encoded text] -->

<!-- internal state end -->

***

**Review (COMMENTED, on commit `d5b67ff8586972949525731b487e1d742105b71a`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-24T14:20:39Z, https://github.com/tmathura/claude-runway/pull/110#pullrequestreview-6497380899

<!-- ccr-overview-v2 -->

### 🟢 Approval recommended

The workflow-instruction reorganization has no active review issues.

**No open issues** 🎉

<details>
<summary><strong>What changed in this PR</strong></summary>

Reduces workflow startup context by moving resume and PR/merge instructions into files read only when needed. No mod behavior changes.

**Changes:**
- Extracts Resume and Steps 8, 8b and 9, preserving their instructions.
- Updates pointers and compaction recovery guidance, including older-checkout fallbacks.
- Adds checks for the new files, stubs and references.

| File | Description |
| ---- | ----------- |
| `tests/​workflow-reference.test.mjs` | Checks stubs, sections and pointers. |
| `tests/​shared-settings.test.mjs` | Checks updated recovery instructions. |
| `docs/​development.md` | Documents the expanded index. |
| `.claude/​skills/​workflow-manual/​SKILL.md` | Replaces extracted sections with stubs. |
| `.claude/​skills/​workflow-manual/​resume.md` | Holds resume instructions. |
| `.claude/​skills/​workflow-manual/​pr-and-merge.md` | Holds Steps 8, 8b and 9. |
| `.claude/​skills/​workflow-common/​REFERENCE.md` | Indexes step files and reading conditions. |
| `.claude/​skills/​workflow-common/​EXPORT.md` | Updates the merge-step pointer. |
| `.claude/​skills/​workflow-auto/​SKILL.md` | Updates Step 9 pointers. |
| `.claude/​settings.json` | Names step files for compaction recovery. |
</details>

<sub>Review effort: Balanced</sub>
