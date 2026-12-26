---
kind: "pull"
number: 106
title: "[#64] Add the after-compaction hook and the 400k compaction window"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-24T11:30:01Z"
closed_at: "2026-12-24T12:02:10Z"
merged_at: "2026-12-24T12:02:10Z"
merge_commit: "a41f29b0e50cc59c3c5ac839d2760e8da8c23ecf"
head: "feature/64-after-compaction-hook"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/106"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: null
release_runs: []
---

# PR #106: [#64] Add the after-compaction hook and the 400k compaction window

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-24T11:30:01Z, https://github.com/tmathura/claude-runway/pull/106

## Problem
A summary of a long conversation (a compaction) can drop rules that live only in the skill files. It can also turn the output of a check into the word "clean", and a later step then records a check with no proof. Nothing told the session to read the ticket's planning folder again. The repo had no tracked `.claude/settings.json`.

## Change
- `.claude/settings.json` is new and tracked. It sets `CLAUDE_CODE_AUTO_COMPACT_WINDOW` to `400000`. The Claude Code docs (model configuration page) say: "Whichever way you set the window, Claude Code caps it at the model's context window."
- The same file has a `SessionStart` hook with the matcher `compact`. Its text is inline and has five points: do nothing with no workflow skill; read the reference and the skills again; read the scratchpad files and export records again; read the ticket's planning folder; count a check only with proof.
- `workflow-auto` answers yes to the overwrite of `test.md` also in a run that the hook asks for.
- `CLAUDE.md` has a "Session start" section and a "Shared settings" section.
- `tests/shared-settings.test.mjs` is new. `NOTICE` names it and the settings file, because they follow the ones in copilot-plugin-cc.

No mod file changed, so this is not a release.

## Testing
Run by Claude on Windows, all passed: `npm ci --include=dev`, `npm run build`, `npm run test:short`, `npm run check-version`, `claude plugin validate plugins/runway`, `claude plugin test plugins/runway` (33 tests). CI runs `npm test` on Windows and Linux.

The hook command in Git Bash on Windows (`MINGW64_NT-10.0-22631`):

```text
from the repo root:        exit 0, 2111 bytes
from docs/decisions:       exit 0, 2111 bytes
both outputs are the same, and equal to the hook text
```

A live `/compact` was tried by Claude in a headless session (`claude -p "/compact" --resume <id>`, Claude Code 2.1.358). The event log shows `SessionStart:compact` with exit 0 and the hook text. After it, the session quoted the first line of the text and counted its five points.

Not checked: an automatic compaction at 400k tokens; a compaction in the middle of a real ticket; macOS.

## Plan comparison

Claude, Codex and Copilot each planned from the issue text alone (2026-12-24).

- All three plans agree: the inline `cat <<'EOF'` hook in a tracked `.claude/settings.json`, the
  wider `test.md` answer in `workflow-auto`, the lines in `CLAUDE.md`, the new test file, no script,
  no mod file and no release. Codex and Copilot also read in the Claude Code docs that the window is
  capped at the model's own window.
- Copilot asked for a test that runs the hook command from the root and from a subfolder. Claude
  had planned this by hand only. Taken: the test runs it with `sh`, and is skipped where there is
  no `sh`.
- Codex named the same files with no other option. Copilot named a separate script as easier to
  maintain, and rejected it, because the issue does.
- Claude added two sentences to the point about checks, so that it does not start work twice: a call
  that still runs in the background is waited for, and a review loop whose end is recorded stays
  ended. Claude also added the two files to `NOTICE`, because they follow the ones in
  copilot-plugin-cc.
- The plan review changed the hook text. It now points to the rules for a call that can still run,
  for a review loop that ended and for an export record, and does not restate them. It finds the
  planning folder by the last line of the issue, then by the issue number. The answer to the
  `test.md` question stays in `workflow-auto` only, so `workflow-manual` still asks. The shell test
  may not be skipped in CI. A real `/compact` is tried in a headless session.
- Rejected in the plan review: Codex: more than 3 hand-written files: `workflow-auto` lifts that
  limit. Codex: test that the managed `speckit-bug-test` skill reaches the question: it asks the same
  question on `main` today, and #64 does not change it. Codex and Copilot: tests for the failure
  branches of the shell test: a test of a test adds nothing.

Plan review: 2 rounds, Codex needs-attention, Copilot needs-attention; exit: no finding changed a requirement or a contract


## Review rounds
Review round (`code-review`, Codex, Copilot): 1 round, last result: `code-review` with the docs check approve, Copilot approve, Codex needs-attention (its one finding is rejected). The loop ended because no finding changed a requirement or a contract. Rejected findings:
- Codex: the hook can reload an old `workflow-auto` table from a worktree made before this change: skill paths belong to the current checkout (REFERENCE.md "Shell and paths"), no such bug branch exists, and the old table still stops safely as Not done.
PR review: 1 round. Copilot: reviewed the head, no findings. CodeRabbit: not available ("Review limit reached"). Rejected findings: none.

## State
Nothing is left open.

Closes #64

***

**Comment** by `coderabbitai[bot]`, 2026-12-24T11:30:09Z, https://github.com/tmathura/claude-runway/pull/106#issuecomment-8031396252

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- This is an auto-generated comment: rate limited by coderabbit.ai -->

> [!WARNING]
> ## Review limit reached
> 
> You've used all free OSS reviews for now. Wait for the free limit to reset to keep reviewing this public repository.
> 
> **Next included review available in 27 minutes.**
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
> - **Run ID**: `bc365359-5034-474f-b6dd-2a9b33f95abe`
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
> Reviewing files that changed from the base of the PR and between 88049fa0d946290041946dc43d8884713629c9e3 and 5784f1974e5977523038d95ea00c63f7a38ed634.
> 
> </dd>
> </dl>
> </details>
> 
> <details>
> <summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner.svg" width="16" height="16" align="absmiddle" alt=""></picture> Files selected for processing: 5</strong></summary>
> <dl>
> <dd>
> <br>
> 
> * `.claude/settings.json`
> * `.claude/skills/workflow-auto/SKILL.md`
> * `CLAUDE.md`
> * `NOTICE`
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



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=106)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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

**Review (COMMENTED, on commit `5784f1974e5977523038d95ea00c63f7a38ed634`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-24T11:32:01Z, https://github.com/tmathura/claude-runway/pull/106#pullrequestreview-6495545887

<!-- ccr-overview-v2 -->

### 🟢 Approval recommended

No active review issues are recorded for the shared settings and workflow documentation changes.

**No open issues** 🎉

<details>
<summary><strong>What changed in this PR</strong></summary>

Adds shared Claude Code settings to restore workflow context after compaction, without changing the mod or requiring a release.

**Changes:**
- Sets a 400k compaction window and an inline hook to reload workflow rules, planning notes, and verification requirements.
- Updates workflow automation and session-start documentation.
- Adds settings tests and attribution.

| File | Description |
| ---- | ----------- |
| `tests/​shared-settings.test.mjs` | Checks settings, hook content, file references, and shell output. |
| `NOTICE` | Attributes the new settings and tests. |
| `CLAUDE.md` | Documents session-start reads and shared settings. |
| `.claude/​skills/​workflow-auto/​SKILL.md` | Allows `test.md` overwrites for hook-requested verification. |
| `.claude/​settings.json` | Configures the compaction window and recovery hook. |
</details>

<sub>Review effort: Balanced</sub>
