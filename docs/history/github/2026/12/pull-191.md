---
kind: "pull"
number: 191
title: "[#141] Bring the bug skills up to Spec Kit 1.2.2"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-26T05:07:18Z"
closed_at: "2026-12-26T05:10:07Z"
merged_at: "2026-12-26T05:10:07Z"
merge_commit: "9ae072246b83f499d59da9edc3a2581079cd5d74"
head: "feature/141-sync-bug-skills-with-upgrade"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/191"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: null
release_runs: []
---

# PR #191: [#141] Bring the bug skills up to Spec Kit 1.2.2

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-26T05:07:18Z, https://github.com/tmathura/claude-runway/pull/191

## Problem

`docs/development.md` says that an upgrade of Spec Kit to the same version changes only the `installed_at` times. A trial showed more changes: the three bug skills and the extension registry. A person who follows the text could not tell these changes from damage.

## Change

The three bug skills and `.specify/extensions/.registry` are committed exactly as `specify integration upgrade claude` with Spec Kit 1.2.2 writes them. No file was edited by hand. So the sentence in the docs is true again.

No mod file changes, so this is not a release.

## Testing

- `npm ci --include=dev`, `npm run build`, `npm test` (514 tests: 507 pass, 0 fail, 7 skipped), `npm run check-version`, `claude plugin validate plugins/runway` and `claude plugin test plugins/runway` (33 pass) ended with exit 0.
- A second `specify integration upgrade claude` with Spec Kit 1.2.2, in a fresh clone that has these files, ended with exit 0. The output of `git diff` after it:

  ```diff
  --- a/.specify/integrations/claude.manifest.json
  +++ b/.specify/integrations/claude.manifest.json
   {
     "integration": "claude",
     "version": "1.2.2",
  -  "installed_at": "2026-11-13T20:44:33.219167+00:00",
  +  "installed_at": "2026-12-26T05:03:50.612019+00:00",
     "files": {
  ```

- Each of the three skills was started once in a new Claude Code session in this branch, with an input that stops before it writes a file: an empty report for `speckit-bug-assess`, and a slug that does not exist for the other two. Each one loaded the new text and stopped where its text says so. No file changed.
- Not checked: a full bug ticket with the new text of the skills. The new text adds only a title and one rule for the names of hook commands, and this repo has no such hooks.

## Plan comparison

Copilot CLI wrote a plan from the issue text alone. The plan of Codex is missing: its account hit the usage limit on 2026-12-25.

- **Both agree:** commit the files as the upgrade writes them, with no edit by hand; leave `docs/development.md` as it is; prove it with a second upgrade in a fresh clone; check that the workflow can still start the three skills.
- **Different:** nothing in the approach.

Changed by the plan review:

- Each of the three skills is started once with an input that stops before it writes a file: assess in the session, fix and test in a subagent, as `BUG-TRIAGE.md` uses them (Copilot CLI).

Plan review: 1 round, Codex not available (usage limit), Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

## Review rounds

Review round (`code-review`, Copilot CLI): 1 round, last result: every reviewer approves. Codex: not available (usage limit).
- Round 1: Copilot CLI approve, code-review approve, docs check approve; 0 fixed, 0 rejected.
- Rejected: none.

PR review: 1 round, no finding is left. The last online review that closed the loop: Copilot (GitHub), on 4ff78ad. CodeRabbit: not available (skipped by the owner, out of credits).
- Round 1: Copilot (GitHub) approve; 0 fixed, 0 rejected.

## State

Nothing is left open.

Closes #141

***

**Comment** by `coderabbitai[bot]`, 2026-12-26T05:07:26Z, https://github.com/tmathura/claude-runway/pull/191#issuecomment-8085190643

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- This is an auto-generated comment: rate limited by coderabbit.ai -->

> [!WARNING]
> ## Review limit reached
> 
> You've used all free OSS reviews for now. Wait for the free limit to reset to keep reviewing this public repository.
> 
> **Next included review available in 40 minutes.**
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
> - **Run ID**: `8413744b-0c3b-4c36-87d2-4dc01f56559b`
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
> Reviewing files that changed from the base of the PR and between 52a8c8df79c26c498ef84cc82f98bc0d1bbadef4 and 4ff78adc26466017aa0d8f5e6277ff45dbb89804.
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
> * `.claude/skills/speckit-bug-assess/SKILL.md`
> * `.claude/skills/speckit-bug-fix/SKILL.md`
> * `.claude/skills/speckit-bug-test/SKILL.md`
> * `.specify/extensions/.registry`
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



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=191)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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

**Review (COMMENTED, on commit `4ff78adc26466017aa0d8f5e6277ff45dbb89804`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-26T05:09:35Z, https://github.com/tmathura/claude-runway/pull/191#pullrequestreview-6512522911

<!-- ccr-overview-v2 -->

### 🟢 Approval recommended

The bug-skill and extension-registry refresh has no active review issues.

**No open issues** 🎉

<details>
<summary><strong>What changed in this PR</strong></summary>

Aligns the managed bug skills and extension registry with Spec Kit 1.2.2 output, restoring the documented same-version upgrade behavior for #141. No mod code changes.

**Changes:**
- Refreshes all three bug skills with generated metadata, titles, and hook-command naming instructions.
- Records the bug skills in the extension registry.

| File | Description |
| ---- | ----------- |
| `.specify/​extensions/​.registry` | Registers the three bug skills. |
| `.claude/​skills/​speckit-bug-test/​SKILL.md` | Refreshes generated verification skill content. |
| `.claude/​skills/​speckit-bug-fix/​SKILL.md` | Refreshes generated remediation skill content. |
| `.claude/​skills/​speckit-bug-assess/​SKILL.md` | Refreshes generated assessment skill content. |
</details>

<sub>Review effort: Balanced</sub>
