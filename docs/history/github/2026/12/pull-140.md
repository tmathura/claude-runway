---
kind: "pull"
number: 140
title: "[#14] Keep a feature.json file that is inside a bug folder"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-25T12:32:23Z"
closed_at: "2026-12-25T12:34:46Z"
merged_at: "2026-12-25T12:34:46Z"
merge_commit: "ca239e2e3d0f3235f1f339945d83f87d4a3b0820"
head: "bugfix/14-keep-bug-folder-feature-json"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/140"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: null
release_runs: []
---

# PR #140: [#14] Keep a feature.json file that is inside a bug folder

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-25T12:32:23Z, https://github.com/tmathura/claude-runway/pull/140

## Problem

Git ignored a file named `feature.json` inside a bug folder, with no message. The managed `.specify/.gitignore` has the rule `feature.json` with no leading `/`, so it matches at each depth below `.specify/`. Spec folders have an exception for this since #8. Bug folders had none, so a saved sample with that name was left out of the commit.

## Change

- **New file `.specify/bugs/.gitignore`,** written by hand, with the rule of the spec folders: `!*/**/feature.json`. A `feature.json` directly in `.specify/bugs/` stays ignored, and so does `.specify/feature.json`.
- **`docs/development.md`** names both hand-written files in "Folder names". The sentence about managed files now leaves out all files under `.specify/bugs/`, not only the notes.
- **`NOTICE`** changes in the same way, so it does not name the new file as a Spec Kit file.
- No managed Spec Kit file changes. No mod file changes, so this is not a release.

## Testing

- `npm ci --include=dev`, `npm run build`, `npm test` (445 tests, 435 pass, 0 fail, 10 skipped), `npm run check-version`, `claude plugin validate plugins/runway` and `claude plugin test plugins/runway` (33 pass) ended with exit 0.
- The new test compares the rule that `git check-ignore` finds for each path. It failed before the new file existed, and passes now:

  ```text
  .specify/bugs/.gitignore:3:!*/**/feature.json	.specify/bugs/x/feature.json
  .specify/bugs/.gitignore:3:!*/**/feature.json	.specify/bugs/x/sub/feature.json
  .specify/.gitignore:6:feature.json	.specify/bugs/feature.json
  .specify/.gitignore:6:feature.json	.specify/feature.json
  ```

- The upgrade of the same Spec Kit version ran in a fresh clone of this commit. The SHA-256 of the new file is the same before and after it (`21f81cf3…`):

  ```text
  $ specify --version
  specify 1.2.2
  $ specify integration upgrade claude
  ⚠  12 shared infrastructure path(s) already exist and were not updated:
      (11 scripts and templates, and .specify/.gitignore)
  Upgrading integration: claude

  ✓ Integration 'Claude Code' upgraded successfully
  exit 0
  ```

- The upgrade also wrote the three bug skills and the extension registry again. That has nothing to do with this change; ticket #141 is about it.

## Plan comparison

Blind plans by Codex and Copilot CLI, before they saw Claude's plan.

- **Agree:** the root cause; a hand-written `.specify/bugs/.gitignore` with the rule of the spec folders; the sentence in "Folder names" names both files; `git check-ignore` on the four paths; the upgrade of Spec Kit in a temporary copy.
- **Differ:** Copilot CLI leaves `NOTICE` and the sentence about managed files as they are. Both except only the bug "notes", and a `.gitignore` is not a note. Claude and Codex change both.
- **Differ:** only Claude's plan adds a test to the repo, so that a later change of the rules cannot lose the file again.
- **Taken from them:** nothing new; the plans are the same in the main points.
- **From the plan review:** the test compares the rule that matches, because `git check-ignore -v` ends with exit 0 for an exception too (Codex). The upgrade runs in a clone of the commit, not in a copy of the worktree (Codex). The Constitution Check marks each principle (Copilot CLI).

Plan review: 1 round, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

## Review rounds

Review round (`code-review`, Codex, Copilot CLI): 1 round, last result: `code-review` no finding, Codex approve, Copilot CLI approve. Rejected findings: none.

PR review: 1 round, Copilot (GitHub) no finding; CodeRabbit: not available (rate limited). Rejected findings: none.

## State

Nothing of this change is left open. The text in `docs/development.md` on what an upgrade of the same version changes is not right; that is ticket #141.

Closes #14

***

**Comment** by `coderabbitai[bot]`, 2026-12-25T12:32:32Z, https://github.com/tmathura/claude-runway/pull/140#issuecomment-8066218415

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
> - **Run ID**: `ed7478fc-f2ae-4bde-9f55-7b2369ef9d79`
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
> Reviewing files that changed from the base of the PR and between 2392d207a08e395ddf70bc931eb694d8a2ffd258 and 6634b70b8a1df96dc09c77dfc696c85b39e0c72a.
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
> * `.specify/bugs/.gitignore`
> * `NOTICE`
> * `docs/development.md`
> * `tests/shared-settings.test.mjs`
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



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=140)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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

**Review (COMMENTED, on commit `6634b70b8a1df96dc09c77dfc696c85b39e0c72a`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-25T12:34:10Z, https://github.com/tmathura/claude-runway/pull/140#pullrequestreview-6507639801

<!-- ccr-overview-v2 -->

### 🟢 Approval recommended

There are no active review issues blocking the bug-folder sample tracking change.

**No open issues** 🎉

<details>
<summary><strong>What changed in this PR</strong></summary>

Fixes #14 by allowing `feature.json` samples inside bug folders to be tracked, matching the existing spec-folder behavior without modifying managed Spec Kit files.

**Changes:**
- Adds an ignore exception for nested bug-folder samples while keeping root pointer files ignored.
- Adds regression coverage for inclusion and exclusion rules.
- Clarifies ownership of hand-written bug-folder files.

| File | Description |
| ---- | ----------- |
| `tests/​shared-settings.test.mjs` | Tests which `feature.json` paths remain ignored. |
| `NOTICE` | Excludes bug-folder files from Spec Kit attribution. |
| `docs/​development.md` | Documents both hand-written ignore files and ownership. |
| `.specify/​bugs/​.gitignore` | Keeps nested `feature.json` files eligible for tracking. |
</details>

<sub>Review effort: Balanced</sub>
