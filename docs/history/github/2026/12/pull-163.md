---
kind: "pull"
number: 163
title: "[#78] Record every review round in one form"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-25T20:46:41Z"
closed_at: "2026-12-25T20:58:34Z"
merged_at: "2026-12-25T20:58:34Z"
merge_commit: "85916f756bb7acc55ba4d363db445f3305c44f64"
head: "feature/78-record-each-review-round"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/163"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: null
release_runs: []
---

# PR #163: [#78] Record every review round in one form

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-25T20:46:41Z, https://github.com/tmathura/claude-runway/pull/163

## Problem

The commits of the review rounds held only the rejected findings. A round with no finding left no trace, the verdicts of the reviewers were not in the record, and one entry in another form stopped the script that collects the rejected findings.

## Change

- **One form for each round** ("The record" in `REVIEW-LOOP.md`): the first line gives the verdict of every reviewer, and one line follows for each finding: `fixed:`, `rejected:` with one of six classes, `repeat:` or `not applied:`. A verdict that cannot be read is never `approve`.
- **Every code review round makes a commit,** also a round with no finding. A PR review round that changes no file makes none: its record is in the PR body, because one more push would start CI and every online review again.
- **`collect-rejected.mjs`** reads the old and the new form. It prints the whole list, names each entry in another form, and then ends with exit 3. A git failure stays exit 2. Exit 1 is gone.
- **Nothing is lost at a stop:** a stop in the middle of a round first writes its record. No loop ends on a verdict that cannot be read. Each end of the loop is recorded, so that a resume does not open it again.
- **`workflow-commit --allow-empty`** stops only on a staged file. It lists other changed or new files, and `workflow-pr` checks them before the push.
- **The PR body** has one line for each round, and names the options of the plan that were dropped later.

No mod file changes, so this is not a release.

## Testing

- `npm ci --include=dev`, `npm run build`, `npm test` (488 tests: 478 pass, 0 fail, 10 skipped), `npm run check-version`, `claude plugin validate plugins/runway` and `claude plugin test plugins/runway` (33 pass) ended with exit 0.
- The tests for a malformed entry change on purpose, as the issue says. New tests cover the new form.
- The rounds of this PR use the new form.

**Scope change, 2026-12-25:** a PR review round that changes no file makes no commit. Its record goes in the PR body only. An empty commit there would need one more push after the last clean review, which starts CI and every online review again. The code review rounds commit every record, as written above.

## Plan comparison

Codex and Copilot CLI each wrote a plan from the issue text alone.

- **All agree:** one form for each round; every round of the code review commits it, also an empty one; the PR body gives the verdicts and the counts of each round; the collector prints the whole list, names a malformed entry and ends with exit 3; a git failure stays exit 2; old entries can still be read; the tests for a malformed entry change on purpose.
- **Different:** what a PR review round does when it changes no file. Copilot CLI commits and pushes an empty commit. Codex keeps an empty commit on this machine and does not push it. The plan writes the record of that round in the PR body and makes no commit. A pushed commit would start every online review and CI again, and a commit that is not pushed makes the branch differ from the PR just before the merge.
- **Taken from Codex:** a count that an old round did not record is written as unknown.
- **Only in Claude's plan:** an entry ends at the next entry too, so the new form needs no blank line between entries.

Changed by the plan review:

- The lines of a record are not wrapped by `workflow-commit`, so the first line stays one line (Codex).
- After a round with an unknown verdict, the next round reviews the whole branch, because an empty round commit would leave nothing to review (Codex).
- An open `not applied:` line stays in **State** only, so that an old one does not start a new round (Codex).
- The collector also names a `fixed:`, `repeat:` or `not applied:` entry with a list mark or an indent (Copilot CLI).

Rejected:

- Codex, Copilot CLI: a PR review round that changes no file must make an empty commit too: each PR would then get one more push after its last clean review, which starts CI and every online review again. The squash drops that commit, and the PR body, which stays on `main`, has the same record. The owner left such choices to the recommendation. The scope line in this issue names it.

Plan review: 1 round, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

## Review rounds

Review round (`code-review`, Copilot CLI): 1 round. The loop ended because no finding changed a requirement or a contract. Codex: not available (usage limit).
- Round 1: Copilot CLI needs-attention, code-review 5 findings, docs check approve; 5 fixed, 2 rejected.
- Rejected: Copilot CLI: an entry with missing parts, or behind a quote mark, gives no warning: out of scope: main checks only the start of an entry too, and an entry with missing parts is still printed
- Rejected: Copilot CLI: the round number also counts a commit that quotes a round subject in its body: out of scope: main does the same

PR review: 2 rounds, no finding is left. The last online review that closed the loop: Copilot (GitHub), on 3582caf. CodeRabbit: not available (skipped by the owner, out of credits).
- Round 1: Copilot (GitHub) needs-attention, 1 finding; 1 fixed. Local rounds on the fix: Copilot CLI needs-attention, code-review 3 findings, then approve; 2 fixed, 2 rejected.
- Round 2: Copilot (GitHub) approve; 0 fixed, 0 rejected.
- Rejected: code-review: a PR review round with no change must make an empty commit: by design: the issue has a dated scope line that keeps this record in the PR body
- Rejected: Copilot CLI: a resume asks the online reviewers again after a round with no commit: wrong: a reviewed head gets no new request, and the poll ends at once

## State

Nothing is left open.

Closes #78

***

**Comment** by `coderabbitai[bot]`, 2026-12-25T20:46:48Z, https://github.com/tmathura/claude-runway/pull/163#issuecomment-8076063685

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- This is an auto-generated comment: rate limited by coderabbit.ai -->

> [!WARNING]
> ## Review limit reached
> 
> You've used all free OSS reviews for now. Wait for the free limit to reset to keep reviewing this public repository.
> 
> **Next included review available in 37 minutes.**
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
> - **Run ID**: `5b229f07-617e-4f5a-9d99-d4be20697070`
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
> Reviewing files that changed from the base of the PR and between 1ff2d223098789caa44c47706ebb2673403ed483 and 3582cafa1fb4eac3e96ac748f6935eea2b845f0c.
> 
> </dd>
> </dl>
> </details>
> 
> <details>
> <summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner.svg" width="16" height="16" align="absmiddle" alt=""></picture> Files selected for processing: 9</strong></summary>
> <dl>
> <dd>
> <br>
> 
> * `.claude/skills/workflow-auto/SKILL.md`
> * `.claude/skills/workflow-commit/SKILL.md`
> * `.claude/skills/workflow-common/PR-REVIEW-LOOP.md`
> * `.claude/skills/workflow-common/REFERENCE.md`
> * `.claude/skills/workflow-common/REVIEW-LOOP.md`
> * `.claude/skills/workflow-common/collect-rejected.mjs`
> * `.claude/skills/workflow-pr/SKILL.md`
> * `tests/collect-rejected.test.mjs`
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



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=163)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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

**Review (COMMENTED, on commit `32a83ebec6862de7f163c8dcb86c8a3683949b75`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-25T20:50:52Z, https://github.com/tmathura/claude-runway/pull/163#pullrequestreview-6510289533

<!-- ccr-overview-v2 -->

### 🟡 Changes recommended

A saved `head moved:` marker can still trigger an empty PR-round commit when local review makes no edits, unnecessarily restarting CI and online reviews contrary to the intended scope change.

<details open>
<summary><strong>1 open issue</strong></summary>

- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.png" alt="Medium severity" width="62" height="18" align="texttop"></picture> [Avoid empty PR-round commits after head moves](https://github.com/tmathura/claude-runway/pull/163#discussion_r5057079496) · New
</details>

<details>
<summary><strong>What changed in this PR</strong></summary>

Standardizes review-round records across the ticket workflow, preserving reviewer verdicts and finding outcomes without changing the mod.

**Changes:**
- Defines consistent round records, stop handling, and PR summaries.
- Updates the collector to support both formats and report malformed entries with exit 3.
- Adjusts commit rules and adds regression coverage.

| File | Description |
| ---- | ----------- |
| `tests/​workflow-reference.test.mjs` | Guards updated workflow instructions. |
| `tests/​collect-rejected.test.mjs` | Covers record formats, diagnostics, and exit codes. |
| `.claude/​skills/​workflow-pr/​SKILL.md` | Handles collector exit 3 during PR preparation. |
| `.claude/​skills/​workflow-common/​REVIEW-LOOP.md` | Defines round records and continuation rules. |
| `.claude/​skills/​workflow-common/​REFERENCE.md` | Expands PR summaries and decision handling. |
| `.claude/​skills/​workflow-common/​PR-REVIEW-LOOP.md` | Updates PR-round recording and no-change handling. |
| `.claude/​skills/​workflow-common/​collect-rejected.mjs` | Reads both formats without truncating malformed-entry output. |
| `.claude/​skills/​workflow-commit/​SKILL.md` | Adjusts empty-commit checks and preserves record lines. |
| `.claude/​skills/​workflow-auto/​SKILL.md` | Records interrupted rounds and flags malformed entries. |
</details>

<sub>Review effort: Balanced</sub>

***

**Review (COMMENTED, on commit `3582cafa1fb4eac3e96ac748f6935eea2b845f0c`)** by `tmathura`, 2026-12-25T20:55:07Z, https://github.com/tmathura/claude-runway/pull/163#pullrequestreview-6510308288

_(empty)_

***

**Review (COMMENTED, on commit `3582cafa1fb4eac3e96ac748f6935eea2b845f0c`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-25T20:58:04Z, https://github.com/tmathura/claude-runway/pull/163#pullrequestreview-6510321020

<!-- ccr-overview-v2 -->

### 🟢 Approval recommended

No active review issues are reported for the review-round record changes.

**No open issues** 🎉

<details>
<summary><strong>1 resolved since last review</strong></summary>

- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.png" alt="Medium severity" width="62" height="18" align="texttop"></picture> [Avoid empty PR-round commits after head moves](https://github.com/tmathura/claude-runway/pull/163#discussion_r5057079496)
</details>

<sub>Review effort: Balanced</sub>

***

**Review thread on `.claude/skills/workflow-common/PR-REVIEW-LOOP.md` (resolved, outdated)** by `copilot-pull-request-reviewer`, 2026-12-25T20:50:51Z, https://github.com/tmathura/claude-runway/pull/163#discussion_r5057079496

This still creates an empty PR-round commit when a saved `head moved:` line sends the round through steps 5–7 but local review makes no edits. Step 7 then pushes that commit and restarts CI and online reviews, contrary to #78's scope change. Recheck for changes here and keep a round with no changes in the PR body instead.

***

**Reply in the thread** by `tmathura`, 2026-12-25T20:55:07Z, https://github.com/tmathura/claude-runway/pull/163#discussion_r5057095892

Fixed. A round with no change to commit makes no commit now. Its record goes in the PR body, and step 7 runs only when a commit is not pushed yet.
