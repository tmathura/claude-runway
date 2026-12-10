---
kind: "pull"
number: 40
title: "[#36] Check the release tag with one tag check"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-10T01:07:55Z"
closed_at: "2026-12-10T01:14:25Z"
merged_at: "2026-12-10T01:14:25Z"
merge_commit: "a64eaa58bc6d15b678dd49b8b7f4c457190de1f3"
head: "feature/36-one-release-tag-check"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/40"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State","Summary by CodeRabbit"]
version_set: null
release_runs: []
---

# PR #40: [#36] Check the release tag with one tag check

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-10T01:07:55Z, https://github.com/tmathura/claude-runway/pull/40

## Problem

The release run checked where a release tag points in two ways (#36). Before publishing,
"Result" in `.claude/skills/workflow-common/REFERENCE.md` ran `git ls-remote` and read an
annotated tag from its `^{}` line. After `gh release create`, the release counted as published
"only when it is not a draft and its tag points to the merge commit", checked with
`gh release view vX.Y.Z`. That command does not show the commit of the tag, so this check could
not be done as written. The rule was also written out inside a long item about publishing and
pointed to from three other places.

## Change

Workflow docs only. No change to the mod, so this is not a release.

- `REFERENCE.md`, "Release run": a new **Tag check.** paragraph before **Record.** It runs
  `git -C "$MAIN" ls-remote origin "refs/tags/vX.Y.Z" "refs/tags/vX.Y.Z^{}"`, uses only the lines
  whose ref column is exactly one of those two names (`ls-remote` also matches at a slash inside
  a longer name), takes the `^{}` SHA for an annotated tag and the plain SHA for a lightweight
  tag, and compares it with the full merge commit in lower case. A failed command is never a
  pass and never "no tag"; each place that does the check states its own outcome.
- The fourth finished case of "Record", Setup step 1 ("A release exists") and both checks in
  "Result" point to the tag check and keep their own outcomes. "Record" now also names "no tag"
  as a cause of a record that is not finished.
- "Result", "Every step passed": the run first does the tag check. Only no tag or a tag on the
  merge commit allows publishing, and the workflow that runs it decides whether to publish now.
- "Result", last item: after `gh release create`, whether it worked or failed,
  `gh release view vX.Y.Z --json isDraft` and the tag check decide. The release counts as
  published only when it is not a draft and the tag is on the merge commit; otherwise it waits
  for the owner.
- "Publishing" in `REFERENCE.md` and "Release" in `docs/development.md` point to that check
  after the publish command.
- `workflow-auto`, "Publish the release" row: a tag check in "Result" that does not allow
  publishing, and a check after `gh release create` that does not show the release published,
  are cases where the release waits and the run stops early.

What counts as a published release is otherwise the same, and `gh release create` is not
changed.

## Testing

- `npm ci --include=dev`, `npm run build`: pass.
- `npm test`: 355 tests, 345 pass, 0 fail, 10 skipped.
- `npm run check-version`: all version metadata matches 0.1.2.
- `claude plugin validate plugins/runway`: Validation passed. `claude plugin test plugins/runway`:
  33 tests, 0 fail.
- Dry run of the tag check for v0.1.2 with the real commands (read-only):
  `git ls-remote origin "refs/tags/v0.1.2" "refs/tags/v0.1.2^{}"` exits 0 and prints one line,
  `refs/tags/v0.1.2` on `bec4a35db62253dd2962d0ecdb61823d0ac1907e` (a lightweight tag on the
  merge commit of PR #12); the exact-name filter and the compare give "on the merge commit".
  `gh release view v0.1.2 --json isDraft` gives `false`.

Not checked: an annotated tag against a real remote (the repo has only lightweight tags); a live
publish with the new check (no release in this PR); no test reads `REFERENCE.md`.

## Plan comparison

Plans: Claude, Codex (blind), Copilot (blind).

- **Agree:** all three change only `.claude/skills/workflow-common/REFERENCE.md`. All three add one **Tag check** paragraph in "Release run" with the existing `git ls-remote` command (full ref names), take the `^{}` line for an annotated tag and the one line for a lightweight tag, compare in lower case, read empty output as no tag, and point the fourth case of "Record", Setup step 1 and both checks in "Result" to it. Each place keeps its own outcome for a failed command. After `gh release create`, the release counts as published only when `gh release view` shows no draft and the tag check shows the merge commit.
- **Differ:** Claude put the paragraph after **Record.**; Codex and Copilot put it before, so "Record" (which uses it) comes after it. Copilot also said in so many words that a failed command is never read as "no tag".
- **Taken:** the paragraph goes before **Record.**, and it says that a failed command is neither a pass nor "no tag". The dry run for v0.1.2 (all three plans) shows a lightweight tag on `bec4a35`.

## Review rounds

Plan review (Codex, Copilot): 4 rounds, last result approve (Codex), approve (Copilot). All
findings were confirmed and applied: exact ref names in the output, a failed `gh release view`
(not create) after publishing, "on the merge commit" before publishing, no summary of the
callers' outcomes, "no tag" in "Record", the owner's `published` line kept, a pointer in
"Publishing" and in `docs/development.md`, and "not on the merge commit" in place of "on another
commit".

Review round (`code-review`, Codex, Copilot): 4 rounds, last result approve (`code-review`, its
one finding rejected), approve (Codex), approve (Copilot). Rejected findings:

- Codex: the publish command in "Publishing" and `docs/development.md` comes before the tag
  check, so a release can go out on a wrong tag: the run reaches the command only after "Result"
  did the tag check before publishing; a check before an owner publishes by hand is not on
  `main` and #36 does not ask for it, so it gets its own ticket.
- code-review: run a failed `gh release view` or tag check once more after `gh release create`
  before the release waits: #36 asks that a failed tag check makes the release wait for the
  owner, as "Result" says now.
- code-review: the tag check before publishing can be out of date when the owner answers the
  publish question later: pre-existing on `main` and not asked by #36; it goes into the same new
  ticket as the Codex finding.
- code-review: a release fix ticket that cannot be created has no stop rule in the
  `workflow-auto` row: pre-existing on `main` and not asked by #36, so it gets its own ticket.
- code-review: with `--ask-merge`, "Not now" does not stop the backlog run, and a later manual
  publish of the older version lacks `--latest=false`: pre-existing on `main` and not asked by
  #36, so it gets its own ticket.
- code-review: the record cannot show that a run is allowed to publish while it waits for the
  publish answer, so a resumed session finds the result `waits`: pre-existing in the record's
  results and not asked by #36, so it gets its own ticket.

## State

The change is complete. Left for a new ticket after the merge: the pre-existing gaps in the
rejected findings above (a tag check right before a publish by hand or a later publish, a fix
ticket that cannot be created, "Not now" under `--ask-merge` with `--latest=false`, and a record
that cannot show "allowed to publish").

Closes #36


<!-- This is an auto-generated comment: release notes by coderabbit.ai -->

<!-- coderabbit-ai-generated:v1 -->

## Summary by CodeRabbit

* **Documentation**
  * Clarified release verification: a release is considered published only when it is confirmed as non-draft and its tag points to the intended commit.
  * Added guidance to recheck release status after attempting publication. Unconfirmed or mismatched releases remain pending for review.

<!-- end of auto-generated comment: release notes by coderabbit.ai -->

***

**Comment** by `coderabbitai[bot]`, 2026-12-10T01:09:42Z, https://github.com/tmathura/claude-runway/pull/40#issuecomment-7571349223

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

The Release run instructions define a shared tag check against the merge commit. They use it when checking completion, publishing eligibility, and publication after release creation. The workflow instructions require the final checks whether release creation succeeds or fails.

**Changes: Release tag verification**

|Layer / File(s)|Summary|
|:---|:---|
|**Define and apply the shared tag check** <br> `.claude/skills/workflow-common/REFERENCE.md`|The Release run instructions define how to resolve annotated and lightweight tags and compare the tag commit with the merge commit. Record completion, Setup, and publishing eligibility use this check.|
|**Verify release creation** <br> `.claude/skills/workflow-common/REFERENCE.md`, `.claude/skills/workflow-auto/SKILL.md`, `docs/development.md`|After `gh release create`, the instructions require checking draft status and the tag target, regardless of the command result. The release counts as published only when it is not a draft and its tag points to the merge commit.|

<!-- change_assessment_start -->
**Estimated code review effort:** 2 (Simple) | ~10 minutes

<!-- change_assessment_commit:"7198ff1e519dd89a5bea652f4cf82ab426f793aa" -->
<!-- change_assessment_priority:{"version":1,"urgency":"p2","manual":false} -->
**Change:** Other
<!-- change_assessment_end -->

</dd>
</dl>
</details>

<!-- walkthrough_end -->
<details>
<summary><strong>Merge Risk:</strong> <strong><picture><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/risk-unassessed-16.svg" width="16" height="16" align="absmiddle" alt=""></picture> Minimal</strong> · up to <code>7198f</code></summary>
<dl>
<dd>
<br>

<!-- final_review_risk_start -->
<!-- final_review_risk_label
**Merge Risk:** **⚪ Minimal** · up to `7198f`
-->
<!-- final_review_risk_coverage:{"sourceCommitId":"7198ff1e519dd89a5bea652f4cf82ab426f793aa","coveredCommitId":"7198ff1e519dd89a5bea652f4cf82ab426f793aa","kind":"reviewed"} -->

This documentation-only change defines one shared release tag check and applies it before and after publishing. It does not alter the mod or the release command, so there is no production impact and it is ready to merge.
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
|         Title check        | ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg) | The title "[`#36`] Check the release tag with one tag check" matches the main change. The PR defines one shared tag-check rule in REFERENCE.md and points the release workflow steps to it, which addresse… |
|     Linked Issues check    | ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg) | Issue `#36` requires one tag check in "Release run", pointed to by Setup step 1, the fourth "Record" case, "Result", and the check after `gh release create`. The head diff of `.claude/skills/workflow-co… |
| Out of Scope Changes check | ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg) | All changed hunks serve `#36`. `REFERENCE.md` holds the tag check, the pointers in "Record", Setup step 1, and "Result", the post-create check, and a pointer in "Publishing" after the publish command. `… |

<details>
<summary><strong>Full details: Title check</strong></summary>
<dl>
<dd>
<br>

**Explanation**

The title "[`#36`] Check the release tag with one tag check" matches the main change. The PR defines one shared tag-check rule in REFERENCE.md and points the release workflow steps to it, which addresses issue `#36`. The title names the release tag check and the issue number, so a teammate scanning history can identify the primary change. The title is short and specific, though "one tag check" is slightly repetitive.

</dd>
</dl>
</details>

<details>
<summary><strong>Full details: Linked Issues check</strong></summary>
<dl>
<dd>
<br>

**Explanation**

Issue `#36` requires one tag check in "Release run", pointed to by Setup step 1, the fourth "Record" case, "Result", and the check after `gh release create`. The head diff of `.claude/skills/workflow-common/REFERENCE.md` adds one **Tag check.** paragraph before **Record.** It uses `git ls-remote` with full ref names, filters for exact ref names, takes the `^{}` SHA for annotated tags or the plain SHA for lightweight tags, and compares in lower case with the merge commit. Setup step 1 ("A release exists"), the fourth "Record" case, and both "Result" checks now point to it. The post-create item reads `gh release view vX.Y.Z --json isDraft` and the tag check, so a release counts as published only when it is not a draft and the tag is on the merge commit. A failed check makes the release wait for the owner. `gh release create` is not changed. The required outcomes are documented in the diff. The dry run for v0.1.2 and the `npm test` result are author-reported. This review did not rerun them, but they are verification steps, not additional documentation requirements. No non-coding requirement was assessed as a blocker.

</dd>
</dl>
</details>

<details>
<summary><strong>Full details: Out of Scope Changes check</strong></summary>
<dl>
<dd>
<br>

**Explanation**

All changed hunks serve `#36`. `REFERENCE.md` holds the tag check, the pointers in "Record", Setup step 1, and "Result", the post-create check, and a pointer in "Publishing" after the publish command. `workflow-auto/SKILL.md` changes only the "Publish the release" row, adding the two wait-and-stop cases from the new checks. The PR description says `docs/development.md` also gets a pointer to the post-command check. That matches the issue's requirement that the check after publishing point to the tag check. No unrelated behavior, mod code, or `gh release create` change appears in the reviewed diffs.

</dd>
</dl>
</details>

</dd>
</dl>
</details>

<!-- pre_merge_checks_walkthrough_end -->
<!-- tips_start -->



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=40)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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
- **Run ID**: `7983d740-cdcc-4264-98e5-63729e37c46c`

</dd>
</dl>
</details>

<details>
<summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/git-commit-horizontal-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/git-commit-horizontal.svg" width="16" height="16" align="absmiddle" alt=""></picture> Commits</strong></summary>
<dl>
<dd>
<br>

Reviewing files that changed from the base of the PR and between 2e650a75e7320f38161200ab1f9f123718bc68df and 7198ff1e519dd89a5bea652f4cf82ab426f793aa.

</dd>
</dl>
</details>

<details>
<summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner.svg" width="16" height="16" align="absmiddle" alt=""></picture> Files selected for processing: 3</strong></summary>
<dl>
<dd>
<br>

* `.claude/skills/workflow-auto/SKILL.md`
* `.claude/skills/workflow-common/REFERENCE.md`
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


<!-- [left out: 10652 characters of encoded text] -->

<!-- internal state end -->

***

**Review (COMMENTED, on commit `7198ff1e519dd89a5bea652f4cf82ab426f793aa`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-10T01:09:38Z, https://github.com/tmathura/claude-runway/pull/40#pullrequestreview-6272091344

<!-- ccr-overview-v2 -->

### 🟢 Approval recommended

No active review issues are reported for the documentation-only release-verification changes.

**No open issues** 🎉

<details>
<summary><strong>What changed in this PR</strong></summary>

This documentation-only PR centralizes release-tag verification and requires it after publishing, addressing #36 without changing the mod.

**Changes:**
- Defines one tag check for annotated and lightweight tags, including exact ref matching and command failures.
- Requires a non-draft release and a matching tag before recording publication.
- Updates automatic workflow stop conditions and publishing guidance.

| File | Description |
| ---- | ----------- |
| `docs/​development.md` | Points publishing instructions to the post-publish checks. |
| `.claude/​skills/​workflow-common/​REFERENCE.md` | Defines the shared tag check and updates release verification. |
| `.claude/​skills/​workflow-auto/​SKILL.md` | Stops automatic runs when release verification fails. |
</details>

<sub>Review effort: Balanced</sub>
