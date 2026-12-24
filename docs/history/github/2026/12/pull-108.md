---
kind: "pull"
number: 108
title: "[#65] Split the workflow reference into files read at the step"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-24T13:17:35Z"
closed_at: "2026-12-24T13:21:24Z"
merged_at: "2026-12-24T13:21:24Z"
merge_commit: "d2d33bc7672f353ffb3bbc37def8d00694b18ce9"
head: "feature/65-split-workflow-reference"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/108"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: null
release_runs: []
---

# PR #108: [#65] Split the workflow reference into files read at the step

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-24T13:17:35Z, https://github.com/tmathura/claude-runway/pull/108

## Problem
Each workflow skill read all of `.claude/skills/workflow-common/REFERENCE.md` first, and again after each summary. On `main` the file is 117,505 bytes. Most of it (the release run, the history export, the review loops) is not needed at the start.

## Change
`REFERENCE.md` keeps what every step needs. The loops and the long procedures are now in eight files next to it, each read at its step: `BUG-TRIAGE.md`, `REVIEW-LOOP.md`, `PR-REVIEW-LOOP.md`, `RELEASE-RECORD.md`, `RELEASE.md`, `EXPORT.md`, `EXPORT-RECOVERY.md` and `SENSITIVE-TEXT.md`. The new section "Reading these files" is the index, with the step that reads each file and the rule when to read one again.

The text moved word for word. These places are more than a pointer:

- "The comment query" and the row of step 4 moved out of "Table" and "Steps" into `RELEASE-RECORD.md`.
- `EXPORT-RECOVERY.md` and `RELEASE-RECORD.md` say at their top which file holds the steps that they count.
- "Record" knows a release fix by the `Release fix:` line of its ticket, so that check needs no `RELEASE.md`.
- `workflow-manual` Resume point 4 also merges `origin/main` when the worktree has no `REVIEW-LOOP.md`, because an older branch does not have the split files. The hook of #64 says that such a worktree still has every section in its `REFERENCE.md`.

The pointers in the skills, three script comments, `docs/development.md` and the hook follow. The constitution has no pointer to `REFERENCE.md`, so it did not change. Merged decision records are as they were.

| Start | Bytes before | Bytes after | Files after |
| --- | --- | --- | --- |
| `/workflow-manual` | 140,239 | 52,236 | `REFERENCE.md`, the skill |
| `/workflow-manual`, a resume | 140,239 | 69,380 | the same and `REVIEW-LOOP.md` |
| `/workflow-auto`, no release | 169,511 | 115,215 | `REFERENCE.md`, both skills, `REVIEW-LOOP.md`, `RELEASE-RECORD.md` |

This is not a release: no mod file changed. It is one PR, because the move is mechanical.

## Testing
Run locally on Windows, all passed: `npm run build`, `npm run test:short`, `npm run check-version`, `claude plugin validate plugins/runway`, `claude plugin test plugins/runway` (33 tests). CI runs `npm test` on Linux and Windows.

- New `tests/workflow-reference.test.mjs`: the index and the files match in both directions; each pointer that names a workflow file finds its section there; the start of `workflow-auto` does not name `RELEASE.md`.
- Word diff: a script cut the old file into slices and checked that their total length is the length of the old file. A word diff of those slices against the new files, read by Claude after the split commit, showed only pointers, the new section and the joins above. The later commits were read in their own diffs. To see it: `git diff --word-diff --color-moved origin/main -- .claude/skills/workflow-common`.
- Search for old pointers: no text outside `docs/history/` and `docs/decisions/` points to a moved section in `REFERENCE.md`.
- Start of `workflow-auto`, traced by reading: the reviewer check needs `REVIEW-LOOP.md`, and the record and version checks need `RELEASE-RECORD.md`. `RELEASE.md` is needed only for a release run or a record that waits for one, `EXPORT-RECOVERY.md` only for an open or failed export, `merged find:` or a hold file.

Not checked: a real ticket, release run or export with the split files. The export of this ticket is the first one.

## Plan comparison

- **All three agree:** cut by section, not by the old line numbers; move the text word for word; one PR; the eight files as the issue lists them; an index that a test checks in both directions; update the hook of #64 and its test.
- **Codex** added that `workflow-auto` needs `REVIEW-LOOP.md` at its start, for the reviewer check, and gave the bytes of today's start: 140,239 (manual) and 169,511 (auto). Both are taken.
- **Copilot** proposed a test that rejects eager loading of `RELEASE.md` and `EXPORT-RECOVERY.md`. Not taken as a test: a file is read by a pointer in prose, and a test of that would only check fixed words. The PR traces the start by hand.
- **Codex and Copilot** list the constitution as a file to change. It has no pointer to `REFERENCE.md`, so it stays as it is.
- **Claude** added a test that each pointer that names a file finds its section there, and a script that proves that no text is lost in the cut. The four reading rules follow the index in copilot-plugin-cc; its release and export text is not used.
- **The plan review added:** "Table as proof" names the four steps itself, so the start check of a published version needs no `RELEASE.md`; the cases that need `EXPORT-RECOVERY.md` are an open record, `merged find:`, a failed export and a hold file; the pointer test also reads `REFERENCE.md` and the eight split files; the resume step merges `origin/main` when the worktree has `REFERENCE.md` but no `REVIEW-LOOP.md`.
- **Rejected in the plan review:** a test for the order of the sentences in the hook (no such test exists, and the issue does not ask for it); no merge on the resume of an old branch, because it starts a new review round (the ruleset asks for that merge before the PR can merge, so the round comes anyway).

Plan review: 2 rounds, Codex needs-attention, Copilot approve; exit: no finding changed a requirement or a contract

## Review rounds
Review round (`code-review`, Codex, Copilot): 2 rounds, last result: `code-review` no findings, Copilot approve, Codex one finding, fixed; the loop ended because no finding changed a requirement or a contract. In round 1 the first Codex call failed on its usage limit; the one retry gave the review. Rejected findings:

- Copilot: test every step number and every "above", "below" and "there" in the split files: prose does not say which list a number belongs to, so such a test would only fix today's wording.

PR review: 1 round, no findings (Copilot, CodeRabbit). Rejected findings: none.

## State
Nothing is left open in this change. #48, #49, #53 and #58 edit the moved text and come after it.

Closes #65

***

**Comment** by `coderabbitai[bot]`, 2026-12-24T13:17:44Z, https://github.com/tmathura/claude-runway/pull/108#issuecomment-8034184964

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- recent_review_status_start -->

No actionable comments were generated in the recent review.

<!-- recent_review_status_end -->
<strong>Merge Risk:</strong> <strong><picture><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/risk-unassessed-16.svg" width="16" height="16" align="absmiddle" alt=""></picture> Minimal</strong> · up to <code>e8571</code>

<!-- final_review_risk_start -->
<!-- final_review_risk_label
**Merge Risk:** **⚪ Minimal** · up to `e8571`
-->
<!-- final_review_risk_coverage:{"sourceCommitId":"e8571a2e6c857f18bcd939e3bbff71dee575e793","coveredCommitId":"e8571a2e6c857f18bcd939e3bbff71dee575e793","kind":"reviewed"} -->

The workflow guidance is split into step-specific documents with updated pointers and consistency tests. No concrete merge-blocking issue is established; real release and export runs remain untested.
<!-- final_review_risk_end -->
<!-- walkthrough_start -->

<details>
<summary><strong>Walkthrough</strong></summary>
<dl>
<dd>
<br>

The shared workflow reference is divided into step-specific documents for bug triage, review loops, releases, exports, and sensitive-text handling. The index, workflow skills, session-start hook, development documentation, and tests are updated to use and validate the new references.

**Changes: Step-scoped reading guidance**

|Layer / File(s)|Summary|
|:---|:---|
|**Index and step-specific reading guidance** <br> `.claude/skills/workflow-common/REFERENCE.md`, `.claude/skills/workflow-*/SKILL.md`, `.claude/settings.json`, `docs/development.md`, `tests/shared-settings.test.mjs`, `tests/workflow-reference.test.mjs`|`REFERENCE.md` adds a guide for which files each workflow step reads and when to reread them. Skills and the session-start hook use the guide. Tests check the index, hook text, and cross-file pointers.|

**Review loop procedures and references**

|Layer / File(s)|Summary|
|:---|:---|
|**Review loop procedures and references** <br> `.claude/skills/workflow-common/REVIEW-LOOP.md`, `.claude/skills/workflow-common/PR-REVIEW-LOOP.md`, `.claude/skills/workflow-common/REFERENCE.md`, `.claude/skills/workflow-auto/SKILL.md`, `.claude/skills/workflow-commit/SKILL.md`, `.claude/skills/workflow-manual/SKILL.md`, `.claude/skills/workflow-pr/SKILL.md`, `.claude/skills/workflow-common/{collect-rejected,poll-reviews}.mjs`, `docs/development.md`|New documents describe code-review and PR-review procedures. Skills, script comments, shared guidance, and development documentation point to those documents.|

**Bug triage procedure**

|Layer / File(s)|Summary|
|:---|:---|
|**Bug triage procedure** <br> `.claude/skills/workflow-common/BUG-TRIAGE.md`, `.claude/skills/workflow-common/REFERENCE.md`, `.claude/skills/workflow-manual/SKILL.md`|Bug-triage instructions move into a dedicated document. The shared reference removes the procedure, and workflow-manual points to the new document for planning, fix, and test steps.|

**Release run and release records**

|Layer / File(s)|Summary|
|:---|:---|
|**Release run and release records** <br> `.claude/skills/workflow-common/{RELEASE,RELEASE-RECORD}.md`, `.claude/skills/workflow-common/REFERENCE.md`, `.claude/skills/workflow-auto/SKILL.md`, `.claude/skills/workflow-manual/SKILL.md`, `.claude/skills/workflow-common/open-band-session.mjs`, `docs/development.md`|New documents describe release execution and release-run records. Workflow skills, the release helper comment, and development documentation point to the relevant procedures.|

**History export and sensitive-text procedures**

|Layer / File(s)|Summary|
|:---|:---|
|**History export and sensitive-text procedures** <br> `.claude/skills/workflow-common/{EXPORT,EXPORT-RECOVERY,SENSITIVE-TEXT}.md`, `.claude/skills/workflow-common/REFERENCE.md`, `.claude/skills/workflow-auto/SKILL.md`, `.claude/skills/workflow-commit/SKILL.md`, `.claude/skills/workflow-manual/SKILL.md`, `.claude/skills/workflow-pr/SKILL.md`, `docs/development.md`|New documents describe history export, export recovery, and sensitive-text handling. Workflow skills and development documentation point to the relevant procedures.|

<!-- change_assessment_start -->


**Estimated code review effort:** 3 (Moderate) | ~25 minutes

<!-- change_assessment_commit:"e8571a2e6c857f18bcd939e3bbff71dee575e793" -->
<!-- change_assessment_priority:{"version":1,"urgency":"p2","manual":false} -->
**Change:** Refactor
<!-- change_assessment_end -->

</dd>
</dl>
</details>

<!-- walkthrough_end -->
<!-- pre_merge_checks_walkthrough_start -->

<details>
<summary><strong>Pre-merge checks: <sup><picture><img src="https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-counter-passed-14-v2.svg" width="14" height="14" align="middle" alt="Passed" title="Passed"></picture></sup> 2 · <sup><picture><img src="https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-counter-inconclusive-14-v2.svg" width="14" height="14" align="middle" alt="Inconclusive" title="Inconclusive"></picture></sup> 2</strong></summary>
<dl>
<dd>
<br>

<strong><sup><picture><img src="https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-counter-failed-14-v2.svg" width="14" height="14" align="middle" alt="Failed" title="Failed"></picture></sup> Failed checks: 2 inconclusive</strong>

| Check | Details |
| :- | :- |
| ![Inconclusive](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-inconclusive.svg)&nbsp;Linked Issues check | Details from the previous assessment are unavailable. |
| ![Inconclusive](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-inconclusive.svg)&nbsp;Out of Scope Changes check | Details from the previous assessment are unavailable. |

<details>
<summary><strong><sup><picture><img src="https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-counter-passed-14-v2.svg" width="14" height="14" align="middle" alt="Passed" title="Passed"></picture></sup> Passed checks: 2 passed</strong></summary>
<dl>
<dd>
<br>

| Check | Explanation |
| :- | :- |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Title check | The title "[`#65`] Split the workflow reference into files read at the step" matches the main change. The PR splits workflow-common/REFERENCE.md into step-specific files that are read when each step nee… |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Description Check | Check skipped - CodeRabbit’s high-level summary is enabled. |

<details>
<summary><strong>Full details: Title check</strong></summary>
<dl>
<dd>
<br>

**Explanation**

The title "[`#65`] Split the workflow reference into files read at the step" matches the main change. The PR splits workflow-common/REFERENCE.md into step-specific files that are read when each step needs them, and issue `#65` asks for this split. The title is specific and names the primary change. The "[`#65`]" prefix is an issue reference and does not add noise. The phrase "read at the step" is slightly awkward, but the intent is clear.

</dd>
</dl>
</details>

</dd>
</dl>
</details>

</dd>
</dl>
</details>

<!-- pre_merge_checks_walkthrough_end -->
<!-- tips_start -->



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=108)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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
- **Run ID**: `abcca19b-b4f0-43b8-9fb2-e701f9a86740`

</dd>
</dl>
</details>

<details>
<summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/git-commit-horizontal-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/git-commit-horizontal.svg" width="16" height="16" align="absmiddle" alt=""></picture> Commits</strong></summary>
<dl>
<dd>
<br>

Reviewing files that changed from the base of the PR and between 1470d8e577e261905c7b1d61e04ec4a0fa117dff and e8571a2e6c857f18bcd939e3bbff71dee575e793.

</dd>
</dl>
</details>

<details>
<summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner.svg" width="16" height="16" align="absmiddle" alt=""></picture> Files selected for processing: 22</strong></summary>
<dl>
<dd>
<br>

* `.claude/settings.json`
* `.claude/skills/workflow-auto/SKILL.md`
* `.claude/skills/workflow-branch/SKILL.md`
* `.claude/skills/workflow-commit/SKILL.md`
* `.claude/skills/workflow-common/BUG-TRIAGE.md`
* `.claude/skills/workflow-common/EXPORT-RECOVERY.md`
* `.claude/skills/workflow-common/EXPORT.md`
* `.claude/skills/workflow-common/PR-REVIEW-LOOP.md`
* `.claude/skills/workflow-common/REFERENCE.md`
* `.claude/skills/workflow-common/RELEASE-RECORD.md`
* `.claude/skills/workflow-common/RELEASE.md`
* `.claude/skills/workflow-common/REVIEW-LOOP.md`
* `.claude/skills/workflow-common/SENSITIVE-TEXT.md`
* `.claude/skills/workflow-common/collect-rejected.mjs`
* `.claude/skills/workflow-common/open-band-session.mjs`
* `.claude/skills/workflow-common/poll-reviews.mjs`
* `.claude/skills/workflow-manual/SKILL.md`
* `.claude/skills/workflow-pr/SKILL.md`
* `.claude/skills/workflow-ticket/SKILL.md`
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


<!-- [left out: 30104 characters of encoded text] -->

<!-- internal state end -->

***

**Review (COMMENTED, on commit `e8571a2e6c857f18bcd939e3bbff71dee575e793`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-24T13:20:36Z, https://github.com/tmathura/claude-runway/pull/108#pullrequestreview-6496719404

<!-- ccr-overview-v2 -->

### 🟢 Approval recommended

No active review issues remain for the workflow-reference split and related documentation and hook updates.

**No open issues** 🎉

<details>
<summary><strong>What changed in this PR</strong></summary>

Splits the workflow reference into step-specific files, reducing startup context without changing mod code.

**Changes:**
- Extracts eight procedures and adds a shared reading index.
- Updates skills, documentation, and the compaction hook, including support for older worktrees.
- Adds index and pointer checks and updates hook tests.

| File | Description |
| ---- | ----------- |
| `tests/​workflow-reference.test.mjs` | Checks the index and section pointers. |
| `tests/​shared-settings.test.mjs` | Checks updated hook references. |
| `docs/​development.md` | Updates pointers to moved procedures. |
| `.claude/​skills/​workflow-ticket/​SKILL.md` | Adopts shared reading rules. |
| `.claude/​skills/​workflow-pr/​SKILL.md` | Updates export and sensitive-text pointers. |
| `.claude/​skills/​workflow-manual/​SKILL.md` | Updates pointers and older-worktree recovery. |
| `.claude/​skills/​workflow-common/​SENSITIVE-TEXT.md` | Extracts sensitive-text safeguards. |
| `.claude/​skills/​workflow-common/​REVIEW-LOOP.md` | Extracts local review and background-call rules. |
| `.claude/​skills/​workflow-common/​RELEASE.md` | Extracts release and publishing procedures. |
| `.claude/​skills/​workflow-common/​RELEASE-RECORD.md` | Extracts release records and startup checks. |
| `.claude/​skills/​workflow-common/​REFERENCE.md` | Retains shared rules and adds the reading index. |
| `.claude/​skills/​workflow-common/​PR-REVIEW-LOOP.md` | Extracts PR review procedures. |
| `.claude/​skills/​workflow-common/​poll-reviews.mjs` | Updates a comment pointer only. |
| `.claude/​skills/​workflow-common/​open-band-session.mjs` | Updates a comment pointer only. |
| `.claude/​skills/​workflow-common/​EXPORT.md` | Extracts normal history-export procedures. |
| `.claude/​skills/​workflow-common/​EXPORT-RECOVERY.md` | Extracts export recovery procedures. |
| `.claude/​skills/​workflow-common/​collect-rejected.mjs` | Updates a comment pointer only. |
| `.claude/​skills/​workflow-common/​BUG-TRIAGE.md` | Extracts bug-triage procedures. |
| `.claude/​skills/​workflow-commit/​SKILL.md` | Updates review, export, and safety pointers. |
| `.claude/​skills/​workflow-branch/​SKILL.md` | Adopts shared reading rules. |
| `.claude/​skills/​workflow-auto/​SKILL.md` | Routes automated steps to split references. |
| `.claude/​settings.json` | Updates reference loading after compaction. |
</details>

<sub>Review effort: Balanced</sub>
