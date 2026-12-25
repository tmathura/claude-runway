---
kind: "pull"
number: 136
title: "[#48] Push the release tag before the release is created"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-25T11:53:27Z"
closed_at: "2026-12-25T11:56:02Z"
merged_at: "2026-12-25T11:56:02Z"
merge_commit: "6f943dda17fb2678ed9614d6e05d6783510c0194"
head: "feature/48-create-release-tag-on-commit"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/136"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: null
release_runs: []
---

# PR #136: [#48] Push the release tag before the release is created

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-25T11:53:27Z, https://github.com/tmathura/claude-runway/pull/136

## Problem

"Publishing" checked the tag and then ran `gh release create vX.Y.Z --target <merge commit>`. Between the two, somebody could push the tag `vX.Y.Z` on another commit. The command then used that tag and ignored `--target`, so the release went out on the wrong commit. The check after the command found it only when the release was public.

## Change

- **The tag comes first.** When the tag check finds no tag, the workflow pushes the tag on the merge commit, without force. Git refuses that push when the tag is on another commit by then, and moves no tag. Then the tag check runs again.
- **`gh release create` gets `--verify-tag`,** so it stops when the tag is gone. `--target` stays, for a tag that is deleted at the last moment.
- **A push that fails is not tried again.** Nothing is published, and the release waits for the owner. The row "Publish the release" of `workflow-auto` names this wait, which stops the run.
- **`--no-follow-tags`** keeps a git setting of the user from sending other tags too.
- `RELEASE.md` and `docs/development.md` give the same steps, also for an owner who publishes by hand.

The issue gave two ways. This is the tag push. A tag ruleset would be a setting on GitHub that is not in git.

No mod file changes, so this is not a release.

## Testing

- `npm ci --include=dev`, `npm run build`, `npm test` (443 tests, 433 pass, 0 fail, 10 skipped), `npm run check-version`, `claude plugin validate plugins/runway` and `claude plugin test plugins/runway` (33 pass) ended with exit 0.
- The new test checks the order in both files: tag check, push, tag check, command. It failed before the texts changed, and passes now.
- The push was tried in a throwaway repo. A new tag is made. The same tag on the same commit gives exit 0. The same tag on another commit gives exit 1, and the tag stays where it was.

Not checked: a real release. The next release ticket uses these steps for the first time.

## Plan comparison

Blind plans by Codex and Copilot CLI, before they saw Claude's plan.

- **Agree:** push the tag on the merge commit first, without force; create the release with `--verify-tag`; keep the tag check before and the check after the command; a push that fails makes the release wait for the owner; change `RELEASE.md`, `docs/development.md` and the row "Publish the release" in `workflow-auto`.
- **Differ:** Codex also wants a tag ruleset on GitHub that blocks each move and delete of a `v*` tag. Copilot CLI and Claude do not: it is a setting of the repo on GitHub, not in git, and the issue asks for one of the two ways. It would only close one gap that stays: somebody with push access moves the tag by force between the last check and the command. The check after the command finds that. The owner can add the ruleset later.
- **Differ:** Copilot CLI wants a spec folder. This ticket does not touch the mod, so it is planned in Claude plan mode, with no folder.
- **Taken from them:** a test for the order of the steps (Copilot CLI); a second tag check after the push, just before the command (Codex, also in Claude's plan).
- **From the plan review:** the push gets `--no-follow-tags`, so that a git setting of the user cannot send other tags too (Codex). Rejected: a move of the tag by force after the last check is not stopped (Codex, Copilot CLI). The issue names the tag push as one of two accepted ways, `main` has the same gap, and the check after the command finds it.

Plan review: 1 round, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

## Review rounds

Review round (`code-review`, Codex, Copilot CLI): 1 round, last result: Copilot CLI approve, `code-review` no finding, Codex needs-attention (two findings, one fixed and one rejected). The loop ended because no finding changed a requirement or a contract. Rejected findings:

- Codex: an interrupted tag push can go on without the owner after a resume: the resume does the same tag check first, and a push without force moves no tag

PR review: 1 round, Copilot (GitHub) no finding; CodeRabbit: not available (rate limited). Rejected findings: none.

## State

A person with push access can still move the tag by force between the last check and the command. The check after the command finds that, as before. A tag ruleset on GitHub would close this gap; the owner can add it.

Closes #48

***

**Comment** by `coderabbitai[bot]`, 2026-12-25T11:53:33Z, https://github.com/tmathura/claude-runway/pull/136#issuecomment-8065237950

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- This is an auto-generated comment: rate limited by coderabbit.ai -->

> [!WARNING]
> ## Review limit reached
> 
> You've used all free OSS reviews for now. Wait for the free limit to reset to keep reviewing this public repository.
> 
> **Next included review available in 41 minutes.**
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
> - **Run ID**: `5e29bb73-788b-4ff6-b3ab-bd926b607ab1`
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
> Reviewing files that changed from the base of the PR and between 6a789e4a9a289604ebee068ec57839cf162b171e and a86dc92dc249dbefa079f876c9648f8c718f043d.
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
> * `.claude/skills/workflow-auto/SKILL.md`
> * `.claude/skills/workflow-common/RELEASE.md`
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



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=136)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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

**Review (COMMENTED, on commit `a86dc92dc249dbefa079f876c9648f8c718f043d`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-25T11:55:22Z, https://github.com/tmathura/claude-runway/pull/136#pullrequestreview-6507280864

<!-- ccr-overview-v2 -->

### 🟢 Approval recommended

The review identifies no active issues in the tag-first release publishing changes.

**No open issues** 🎉

<details>
<summary><strong>What changed in this PR</strong></summary>

Updates release publishing to push the tag on the merge commit before creating the GitHub release, reducing the risk of publishing from the wrong commit.

**Changes:**
- Pushes the tag without force, rechecks it, and creates the release with `--verify-tag`.
- Stops for owner intervention when the tag push fails.
- Aligns release instructions and adds publishing-order checks.

| File | Description |
| ---- | ----------- |
| `tests/​workflow-reference.test.mjs` | Checks publishing order and safeguards. |
| `docs/​development.md` | Updates manual release instructions. |
| `.claude/​skills/​workflow-common/​RELEASE.md` | Defines tag-first publishing and failure handling. |
| `.claude/​skills/​workflow-auto/​SKILL.md` | Stops automatic publishing after tag-push failures. |
</details>

<sub>Review effort: Balanced</sub>
