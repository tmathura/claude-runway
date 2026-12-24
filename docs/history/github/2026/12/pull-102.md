---
kind: "pull"
number: 102
title: "[#63] Keep the spec review page out of the local reviews"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-24T09:11:03Z"
closed_at: "2026-12-24T09:42:28Z"
merged_at: "2026-12-24T09:42:28Z"
merge_commit: "1379da543116fe2c0ff17dcb7ad37c6e9a71713f"
head: "feature/63-keep-review-page-out"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/102"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: null
release_runs: []
---

# PR #102: [#63] Keep the spec review page out of the local reviews

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-24T09:11:03Z, https://github.com/tmathura/claude-runway/pull/102

## Problem
After each review round, the spec review page (`review.html`) is built and committed. The next round then gave it to every local reviewer: Codex and Copilot read it with the whole branch, and `code-review` and the docs check read its diff. The page is a generated copy of the files in its folder (46 KB and 48 KB for the two in the repo). A round with only a page commit was not skipped, because `git diff --quiet` saw the page. See #63.

## Change
Workflow text only. No mod file changes, so this is not a release.

- `REFERENCE.md`, new section "The spec review page is not reviewed": each focus text, each prompt file of a review, `code-review` and the docs check are told to skip the page, by its real path, also in the PR review loop. This holds only when every version of the page on the branch, and in the working tree, carries the skill's marker. Two `git grep` commands show that. Any other page is reviewed.
- `REFERENCE.md`, "A range with nothing to review" replaces the `git diff --quiet` test. One `git log` command lists the commits of the range that touch anything but the page. When there are none, `code-review` and the docs check are skipped, the skip is recorded, and it counts as `approve`. A round on the whole branch never skips.
- PR review loop step 5, `workflow-manual` Step 7 and step 7 of `docs/development.md` point to the rule.
- The page's name is in one place of the rule, so #90 changes one place there.

The bot reviewers and the sensitive-text check still read the page.

## Testing
Run locally by Claude on Windows, all passed: `npm run build`, `npm run test:short`, `npm run check-version`, `claude plugin validate plugins/runway`, and `claude plugin test plugins/runway` (33 passed).

The commands were tried by hand in a throwaway repo:

- An empty commit, page commits only, and a removed page: nothing is listed, so the range is skipped. This also works from a subfolder.
- A change with its revert, and a commit that changes the page and Markdown: listed, so not skipped.
- A page with no marker (committed, later replaced by a built one, not committed, not tracked, or ignored): listed, so it is reviewed.
- The two real pages in the repo: every version has the marker.

CI runs `npm test` on Linux and Windows.

Not checked: a real review round on a ticket that has a review page, because this ticket has no planning folder. No automated test covers the new text or the commands.

## Plan comparison

Claude, Codex and Copilot each planned from the issue text alone. Claude also read the merged #184 of copilot-plugin-cc.

**Where they agree.** One rule in `REFERENCE.md`, with short pointers in `workflow-manual` Step 7, the PR review loop and `docs/development.md`. The test looks at each commit of the range, not at its two ends, so a change with its revert is not skipped. The marker is checked in every version on the branch. The bot reviewers and the sensitive-text check still read the page. No release.

**Where they differ.**

- Codex and Copilot add a helper script with tests. Both also name git commands in the text as the simpler option. Claude uses the git commands: two commands, each in one place, answer both questions. They are tried by hand in a throwaway repo.
- Codex makes an empty round commit to hold the skip lines. Not taken: a round that fixes nothing and has no new entry makes no commit today. The lines go in the report of the round, in the round commit when there is one, and in the PR body.

**What Claude took.** From both: the page's path is named once, so #90 changes one place. From Codex: the marker check also covers the version that the branch started from.

**What the plan review added or changed.**

- The marker check also covers the working tree, because the PR review loop reviews fixes that are not committed yet.
- That check also sees an ignored file.
- Rejected, Codex: a hand-written page with the marker line after character 4000 is skipped. The issue's condition is that the page carries the marker, and this page does.
- Rejected, Codex: a rewrite of the PR body can drop the skip lines. They are the result of the two reviewers, and the "last result" line of the body holds that.
- Rejected, Codex: a page whose marker is indented is reviewed. The build writes the marker at the start of a line, so such a page was edited by hand.

Plan review: 2 rounds, Codex needs-attention, Copilot approve; exit: no finding changed a requirement or a contract

## Review rounds
Review round (`code-review`, Codex, Copilot): 1 round, last result `code-review` no findings, docs check no deviations, Codex needs-attention (1 finding, rejected), Copilot approve. It ended because no finding changed a requirement or a contract. Rejected findings:

- Codex: a page replaced by a symlink in one commit and restored in a later one passes the marker checks: no workflow step makes a link there, and the page build refuses a linked page.

PR review: 1 round. Copilot: no findings. CodeRabbit: not available (review limit reached). No thread is open. Rejected findings: none.

## State
Nothing is left open. #90 changes the page's name later.

Closes #63

***

**Comment** by `coderabbitai[bot]`, 2026-12-24T09:11:09Z, https://github.com/tmathura/claude-runway/pull/102#issuecomment-8027712583

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- This is an auto-generated comment: rate limited by coderabbit.ai -->

> [!WARNING]
> ## Review limit reached
> 
> You've used all free OSS reviews for now. Wait for the free limit to reset to keep reviewing this public repository.
> 
> **Next included review available in 4 minutes.**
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
> - **Run ID**: `0640b5b0-a062-4339-a923-e20bba50946d`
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
> Reviewing files that changed from the base of the PR and between f50ba75f71ff2efa7a10bc955980257294269367 and d9d25d8f5ea7561e3e1c6adf8c48bf44f404dccf.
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
> * `.claude/skills/workflow-common/REFERENCE.md`
> * `.claude/skills/workflow-manual/SKILL.md`
> * `docs/development.md`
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



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=102)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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

**Review (COMMENTED, on commit `d9d25d8f5ea7561e3e1c6adf8c48bf44f404dccf`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-24T09:13:24Z, https://github.com/tmathura/claude-runway/pull/102#pullrequestreview-6493954921

<!-- ccr-overview-v2 -->

### 🟢 Approval recommended

No active review issues are recorded for the generated-page exclusion workflow update.

**No open issues** 🎉

<details>
<summary><strong>What changed in this PR</strong></summary>

Updates the local review workflow for #63 to exclude verified generated spec review pages, without changing mod behavior.

**Changes:**
- Excludes pages only when every branch version and the working copy carry the generation marker.
- Skips `code-review` and docs checks for fully exempt commit ranges, recording skips as approval.
- Keeps whole-branch rounds, bot reviews and sensitive-text checks unchanged.

| File | Description |
| ---- | ----------- |
| `docs/​development.md` | Documents page exclusions and exempt review ranges. |
| `.claude/​skills/​workflow-manual/​SKILL.md` | Points the review step to the shared exclusion rule. |
| `.claude/​skills/​workflow-common/​REFERENCE.md` | Defines marker checks, reviewer exclusions and skip recording. |
</details>

<sub>Review effort: Balanced</sub>
