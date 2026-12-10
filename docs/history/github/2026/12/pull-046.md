---
kind: "pull"
number: 46
title: "[#42] Check the release tag again just before each publish"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-10T11:36:56Z"
closed_at: "2026-12-10T12:07:37Z"
merged_at: "2026-12-10T12:07:36Z"
merge_commit: "9342d9ce7e234bfd5ec2ef485c54b08509269725"
head: "feature/42-tag-check-before-publish"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/46"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State","Summary by CodeRabbit"]
version_set: null
release_runs: []
---

# PR #46: [#42] Check the release tag again just before each publish

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-10T11:36:56Z, https://github.com/tmathura/claude-runway/pull/46

## Problem

The release run does the tag check ("Tag check" in "Release run") before it allows publishing.
The publish command in "Publishing" (`.claude/skills/workflow-common/REFERENCE.md`) and in
"Release" (`docs/development.md`) did not do the check again just before `gh release create`
(#42). Time can pass between the run and the publish: the owner answers "Publish / Not now"
later, or publishes by hand. When a tag `vX.Y.Z` appears on another commit in that time,
`gh release create --target <merge commit>` uses that tag and ignores `--target`, and the
release goes out on the wrong commit. The check after the command found this only once the
release was public.

## Change

- `REFERENCE.md`, "Publishing": the command block is split in two. Between the preview and
  `gh release create`, the tag check runs again, in every mode: after any preview and answer,
  with no question (`workflow-auto` with `--ask-band` alone), and when the owner publishes by
  hand. No tag, or a tag on the merge commit: run the command. A failed check, or a tag on
  another commit: do not publish, never move the tag, and the release waits for the owner. The
  session that does the release run sets its own record to `waits`, with what the check found,
  only when the result is not set yet. Nobody else sets `waits` here. An owner who publishes by
  hand also does the check and does not publish when it fails.
- `REFERENCE.md`, "Record": the result field names the tag check in "Publishing" as a place
  that sets `waits`. "Result", the `unsure` item: the owner publishes by "Publishing", with its
  tag check.
- `docs/development.md`, "Release": before its command, a pointer to that check, with `MAIN`
  from "Shell and paths".
- `.claude/skills/workflow-manual/SKILL.md` Step 9 point 7 and the `workflow-auto` "Publish the
  release" row point to "Publishing" for the publish. The row's wait list names a tag check in
  "Publishing" that does not allow publishing, so a backlog run stops for it too.

The tag check itself, `gh release create` and the check after it are unchanged. Not a release:
no file under `plugins/runway/` changes.

## Testing

- `npm ci --include=dev`, `npm run build`: pass.
- `npm test`: 355 tests, 345 pass, 0 fail, 10 skipped.
- `npm run history -- check`: pass. `npm run check-version`: matches 0.1.2.
- `claude plugin validate plugins/runway`: passed. `claude plugin test plugins/runway`: 33
  tests, 0 fail.

Not checked: a real publish with the new check (no release is due). No test reads these
Markdown files; each outcome was checked by reading the diff.

## Plan comparison

Plans: Claude, Codex (blind), Copilot (blind).

- **Agree:** all three do the tag check of "Release run" again in "Publishing" in `.claude/skills/workflow-common/REFERENCE.md`, just before `gh release create` and after the preview and the owner's answer, with the outcomes of "Result": no tag or a tag on the merge commit runs the command; a failed check, or a tag that is not on the merge commit, does not publish, never moves the tag, and the release waits for the owner. All three add a pointer to that check in `docs/development.md` before its command. The tag check, the check after `gh release create` and the command stay as they are.
- **Differ:** Copilot splits the command block in "Publishing", so the summary and the preview come first and the check sits between them and `gh release create`. Copilot also names "Publishing" in the wait list of the `workflow-auto` "Publish the release" row, so a check that stops the publish there also stops a backlog run.
- **Taken:** both of Copilot's points. The split makes the order plain, and the `workflow-auto` row must stop the run for this wait too, as #36 did for the checks in "Result".

## Review rounds

Plan review (Codex, Copilot): 6 rounds, last result approve (Codex), approve (Copilot). The
findings that were applied: the check in every mode, also with no question and by hand; the
`workflow-manual` Step 9 point 7 line; `MAIN` in `docs/development.md`; `waits` written only
to the record of the session's own run, and never over `failed` or `published`; the `unsure`
item of "Result" keeps "only when every step passed" and points to "Publishing". Rejected:

- Codex: four hand-written files break the 3-file limit of `workflow-manual` Step 4: this
  ticket runs under `workflow-auto`, which goes on past 3.

Review round (`code-review`, Codex, Copilot): 6 rounds, last result approve (`code-review`),
approve (Codex), approve (Copilot). A `hold:` line for the owner (round 1) was removed in round
2, and a sentence about a saved `waits` (round 4) was removed in round 5, because each opened
new gaps. Rejected findings:

- code-review: run a failed tag check once more before the session sets `waits` (rounds 1
  and 6): the issue says a failed check stops the publish, and "Tag check" counts a failed
  command as a failed check (#36 rejected the same retry).
- code-review: push the tag first and create the release with `--verify-tag`, so a tag pushed
  after the check cannot win: the issue forbids changing `gh release create`; this gap gets
  its own ticket.
- Codex: the tag check and the create can race when another writer pushes the tag in between:
  closing the race needs a repo setting (a tag ruleset) or a changed command, both outside
  #42; the check after the create still finds a wrong commit; its own ticket.
- code-review: add the `--latest=false` rule to "Publishing": that is the scope of #43, whose
  plan does it.
- code-review: an owner who publishes by hand should note the reason of a wait in the record:
  "Record" already says what the owner does with a record that is not finished.
- code-review: add a record field for what the tag check found: wording only (round 3 on);
  "Result" uses the same form ("with what you found") with no field.
- code-review: "Nobody else sets `waits` here" no longer stops others writing `failed` or
  `published`: no path in "Publishing" writes those, and the owner rules of "Record" still
  hold; wording only.
- code-review: Step 9 point 7 names only the tag check, not the check after the command:
  wording only; it points to the whole of "Publishing".
- code-review: `docs/development.md` repeats "Publishing": it is the pointer that the approved
  plan asks for, with one gate sentence; wording only.
- code-review: the owner's sentence repeats the bullets of the tag check: wording only (round
  3 on).

## State

Open for later tickets: the race between the tag check and `gh release create` (push the tag
first, or a tag ruleset). `--latest=false` in "Publishing" is #43.

Closes #42


<!-- This is an auto-generated comment: release notes by coderabbit.ai -->

<!-- coderabbit-ai-generated:v1 -->

## Summary by CodeRabbit

* **Documentation**
  * Clarified release-publishing guidance: a tag check must pass immediately before publication. Publishing is blocked if the check fails or the tag points to a different commit.
  * When publication is blocked, the workflow records a waiting status only for its own eligible release record; existing failed or published statuses remain unchanged.

<!-- end of auto-generated comment: release notes by coderabbit.ai -->

***

**Comment** by `coderabbitai[bot]`, 2026-12-10T11:37:06Z, https://github.com/tmathura/claude-runway/pull/46#issuecomment-7584671843

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- recent_review_status_start -->

No actionable comments were generated in the recent review.

<!-- recent_review_status_end -->
<!-- walkthrough_start -->

<details>
<summary><strong>Walkthrough</strong></summary>
<dl>
<dd>
<br>

The publishing procedure now checks the release tag immediately before `gh release create`. A failed check or a tag on another commit blocks publication. The workflow and development instructions direct release owners to use this procedure.

**Changes: Release publishing**

|Layer / File(s)|Summary|
|:---|:---|
|**Tag check and publish behavior** <br> `.claude/skills/workflow-common/REFERENCE.md`|The publishing procedure checks the tag before each release command. A failed check or a tag on another commit blocks publication and sets the matching record to `waits` only if its result is unset.|
|**Workflow and development instructions** <br> `.claude/skills/workflow-auto/SKILL.md`, `.claude/skills/workflow-manual/SKILL.md`, `docs/development.md`|Automated and manual workflow instructions, and development guidance, direct publication through the tag-check procedure.|

<!-- change_assessment_start -->
**Estimated code review effort:** 2 (Simple) | ~10 minutes

<!-- change_assessment_commit:"63a7040571e29eb36239e3e20dbe35f45ac8f04d" -->
<!-- change_assessment_priority:{"version":1,"urgency":"p2","manual":false} -->
**Change:** Bug fix · **Severity of issue fixed:** Medium
<!-- change_assessment_end -->

</dd>
</dl>
</details>

<!-- walkthrough_end -->
<details>
<summary><strong>Merge Risk:</strong> <strong><picture><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/risk-unassessed-16.svg" width="16" height="16" align="absmiddle" alt=""></picture> Minimal</strong> · up to <code>63a70</code></summary>
<dl>
<dd>
<br>

<!-- final_review_risk_start -->
<!-- final_review_risk_label
**Merge Risk:** **⚪ Minimal** · up to `63a70`
-->
<!-- final_review_risk_coverage:{"sourceCommitId":"63a7040571e29eb36239e3e20dbe35f45ac8f04d","coveredCommitId":"63a7040571e29eb36239e3e20dbe35f45ac8f04d","kind":"reviewed"} -->

This updates the publishing instructions to check the release tag right before creating a release. A failed check or a tag on another commit now leaves the release waiting for the owner. No runtime code changes, so merge risk is minimal.
<!-- final_review_risk_end -->

</dd>
</dl>
</details>
<!-- pre_merge_checks_walkthrough_start -->

<details>
<summary><strong>Pre-merge checks: <sup><picture><img src="https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-counter-passed-14-v2.svg" width="14" height="14" align="middle" alt="Passed" title="Passed"></picture></sup> 4</strong></summary>
<dl>
<dd>
<br>

|         Check name         |                                             Status                                             | Explanation                                                                                                                                                                                               |
| :------------------------ | :--------------------------------------------------------------------------------------------: | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
|      Description Check     | ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg) | Check skipped - CodeRabbit’s high-level summary is enabled.                                                                                                                                               |
|         Title check        | ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg) | The title "[`#42`] Check the release tag again just before each publish" matches the main change. The PR adds a second release-tag check immediately before each `gh release create`, which is the behavio… |
|     Linked Issues check    | ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg) | [`#42`] Requirement 1: "Publishing" in `.claude/skills/workflow-common/REFERENCE.md` now requires a fresh tag check just before `gh release create`. The diff adds the check in every mode, including `wor… |
| Out of Scope Changes check | ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg) | All changed files are workflow instruction Markdown: `.claude/skills/workflow-common/REFERENCE.md`, `docs/development.md`, `.claude/skills/workflow-manual/SKILL.md` and `.claude/skills/workflow-auto/S… |

<details>
<summary><strong>Full details: Title check</strong></summary>
<dl>
<dd>
<br>

**Explanation**

The title "[`#42`] Check the release tag again just before each publish" matches the main change. The PR adds a second release-tag check immediately before each `gh release create`, which is the behavior requested by linked issue `#42`. The summary of changes covers the check in REFERENCE.md, the pointers in the workflow skills, and the docs update. The title is specific and concise, and it names the primary change.

</dd>
</dl>
</details>

<details>
<summary><strong>Full details: Linked Issues check</strong></summary>
<dl>
<dd>
<br>

**Explanation**

[`#42`] Requirement 1: "Publishing" in `.claude/skills/workflow-common/REFERENCE.md` now requires a fresh tag check just before `gh release create`. The diff adds the check in every mode, including `workflow-auto` with `--ask-band` alone and manual publishing. Outcomes match the issue: no tag or a tag on the merge commit runs the command; a failed check or a tag on another commit does not publish, never moves the tag, and the release waits for the owner. Requirement 2: `docs/development.md` "Release" adds a pointer to that check before its `gh release create` command, using `MAIN` from "Shell and paths". Requirement 3: the diff does not change the tag check, the post-create check, or the `gh release create` command itself. The `gh release create` line is moved below the new text, but its arguments are unchanged. The issue's test criterion (`npm test`) is reported by the author as passing. No automated test covers Markdown instructions, so the behaviour is established by reading the diff, which matches the issue.

</dd>
</dl>
</details>

<details>
<summary><strong>Full details: Out of Scope Changes check</strong></summary>
<dl>
<dd>
<br>

**Explanation**

All changed files are workflow instruction Markdown: `.claude/skills/workflow-common/REFERENCE.md`, `docs/development.md`, `.claude/skills/workflow-manual/SKILL.md` and `.claude/skills/workflow-auto/SKILL.md`. The edits to `workflow-manual` Step 9 point 7 and the `workflow-auto` "Publish the release" row point the publish path to the new "Publishing" check. This connects directly to `#42`, which asks that the workflow publish path run the check. The `Record` result field edit records `waits` from the same check, which the new check requires. No file under `plugins/runway/` changes. The `--latest=false` rule and the tag race are named as deferred work, and the diff does not add them. No unrelated change found in the reviewed diff.

</dd>
</dl>
</details>

</dd>
</dl>
</details>

<!-- pre_merge_checks_walkthrough_end -->
<!-- tips_start -->



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=46)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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
- **Run ID**: `9d457723-4ff7-420e-9d38-1c0fcbf6fb7c`

</dd>
</dl>
</details>

<details>
<summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/git-commit-horizontal-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/git-commit-horizontal.svg" width="16" height="16" align="absmiddle" alt=""></picture> Commits</strong></summary>
<dl>
<dd>
<br>

Reviewing files that changed from the base of the PR and between cedeb91d67c70d2bb33c928e18b95dc07a22f2fe and 63a7040571e29eb36239e3e20dbe35f45ac8f04d.

</dd>
</dl>
</details>

<details>
<summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner.svg" width="16" height="16" align="absmiddle" alt=""></picture> Files selected for processing: 4</strong></summary>
<dl>
<dd>
<br>

* `.claude/skills/workflow-auto/SKILL.md`
* `.claude/skills/workflow-common/REFERENCE.md`
* `.claude/skills/workflow-manual/SKILL.md`
* `docs/development.md`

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


<!-- [left out: 9576 characters of encoded text] -->

<!-- internal state end -->

***

**Comment** by `tmathura`, 2026-12-10T12:03:52Z, https://github.com/tmathura/claude-runway/pull/46#issuecomment-7585319510

@coderabbitai review

***

**Review (COMMENTED, on commit `63a7040571e29eb36239e3e20dbe35f45ac8f04d`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-10T11:39:08Z, https://github.com/tmathura/claude-runway/pull/46#pullrequestreview-6279026932

<!-- ccr-overview-v2 -->

### 🟢 Approval recommended

No active review issues block the documentation update requiring a fresh tag check immediately before publishing.

**No open issues** 🎉

<details>
<summary><strong>What changed in this PR</strong></summary>

This PR updates the release workflow documentation to require a fresh tag check immediately before publishing, addressing #42 without changing plugin code or the publish command.

**Changes:**
- Require the check after any preview and owner approval, including automatic and manual publishing.
- Block publishing when the check fails or finds a tag on another commit.
- Update workflow references and backlog stopping rules to include this check.

| File | Description |
| ---- | ----------- |
| `docs/​development.md` | Points manual publishers to the required tag check. |
| `.claude/​skills/​workflow-manual/​SKILL.md` | Routes approved publishing through the checked procedure. |
| `.claude/​skills/​workflow-common/​REFERENCE.md` | Defines the pre-publish check and wait-record rules. |
| `.claude/​skills/​workflow-auto/​SKILL.md` | Uses the checked procedure and stops backlog runs when blocked. |
</details>

<sub>Review effort: Balanced</sub>
