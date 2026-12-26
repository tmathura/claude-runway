---
kind: "pull"
number: 171
title: "[#83] Add the failing test and the spec flow to bug triage"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-25T23:44:31Z"
closed_at: "2026-12-25T23:57:25Z"
merged_at: "2026-12-25T23:57:25Z"
merge_commit: "ca52fb2139f1bd03ba3d9574d78ef1d8dab34936"
head: "feature/83-add-failing-test-spec-flow"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/171"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: null
release_runs: []
---

# PR #171: [#83] Add the failing test and the spec flow to bug triage

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-25T23:44:31Z, https://github.com/tmathura/claude-runway/pull/171

## Problem

- An assessment could name the spec flow as the better way, but nothing said what happens next.
- A fix could be written before the test that proves it.
- After a later fix, the old `test.md` was still there, and the bug test asked to write over it.

## Change

- **`BUG-TRIAGE.md`** says how a bug moves to the spec flow: the issue gets the new folder line, the old plan review counts no more, and the `bug` label and the branch stay.
- **Failing test first:** the fix writes the new test, runs it, and sees it fail for the cause in the assessment before the code changes. A test that passes, or fails for another cause, stops the fix.
- **`test.md`** is deleted before each new run of the bug test, so the question is gone. The row for it in `workflow-auto` is gone too.
- **A need for a design that shows after the fix has started** goes to the owner. The run recommends a new ticket in the spec flow.
- **`REFERENCE.md`:** the test that must fail first is the one failure that does not stop a subagent.

No mod file changes, so this is not a release.

## Testing

- `npm ci --include=dev`, `npm run build`, `npm test` (489 tests: 479 pass, 0 fail, 10 skipped), `npm run check-version`, `claude plugin validate plugins/runway` and `claude plugin test plugins/runway` (33 pass) ended with exit 0.
- New rows in the text test check each rule.
- The test of the old overwrite row in `tests/shared-settings.test.mjs` changes with the row, which the issue names.

Not checked: a real bug that goes through these steps.

## Plan comparison

Codex and Copilot CLI each wrote a plan from the issue text alone.

- **All agree:** the test fails before the code changes, and `fix.md` records it; the `Mode:` line and the way to the spec flow, with the `bug` label kept; `workflow-auto` holds such a ticket, unless the owner decided it already; `test.md` is deleted before a later fix; the managed skills do not change.
- **Different:** Codex keeps the row about the overwrite of `test.md` for a run after a summary. The plan deletes `test.md` before every new run of the test, so nothing is ever overwritten and the row goes away, as Copilot CLI proposes.
- **Taken from Codex:** the PR review loop needs no text of its own, because its fixes follow "A later fix" too.
- **Taken from Copilot CLI:** `tests/shared-settings.test.mjs` reads the old row, so it changes with it.

Changed by the plan review:

- The test that must fail first does not stop the subagent. A test that passes, or fails for another cause, does (Codex, Copilot CLI).
- A ticket that goes to the spec flow loses its old `Plan review:` line, and a resume finds `Mode: spec flow` (Codex).
- "A later fix" names the PR review loop (Codex).

Rejected:

- Codex: a `fix.md` with no `test.md` needs more checks at a resume: such a state has changes that are not committed, so the resume compares them with the plan and runs the tests.
- Codex: the plan changes more than three files: the stop at three files asks the owner, and `workflow-auto` goes on.
- Codex, Copilot CLI: the resume table does not exist yet: #82 merges before this ticket.

Plan review: 1 round, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

## Review rounds

Review round (`code-review`, Copilot CLI): 1 round. The loop ended because no finding changed a requirement or a contract. Codex: not available (usage limit).
- Round 1: Copilot CLI needs-attention, code-review 7 findings, docs check approve; 8 fixed, 0 rejected.
- Rejected: none.

PR review: 2 rounds, no finding is left. The last online review that closed the loop: Copilot (GitHub), on 32e3690. CodeRabbit: not available (skipped by the owner, out of credits).
- Round 1: Copilot (GitHub) needs-attention, 2 findings; 2 fixed. Local rounds on the fix: Copilot CLI needs-attention, 1 finding, code-review approve; 1 fixed, 0 rejected.
- Round 2: Copilot (GitHub) approve; 0 fixed, 0 rejected.

## State

Nothing is left open.

Closes #83

***

**Comment** by `coderabbitai[bot]`, 2026-12-25T23:44:39Z, https://github.com/tmathura/claude-runway/pull/171#issuecomment-8079326327

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- This is an auto-generated comment: rate limited by coderabbit.ai -->

> [!WARNING]
> ## Review limit reached
> 
> You've used all free OSS reviews for now. Wait for the free limit to reset to keep reviewing this public repository.
> 
> **Next included review available in 22 minutes.**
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
> - **Run ID**: `60de3367-bcd9-4e96-9b23-4f4f1bdbf8b6`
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
> Reviewing files that changed from the base of the PR and between 7b16c609b184d644007b4776c89d1113a7f278ad and 32e36902df3f4e066c9c6836edbf49ec7c069e81.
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
> * `.claude/skills/workflow-common/BUG-TRIAGE.md`
> * `.claude/skills/workflow-common/PR-REVIEW-LOOP.md`
> * `.claude/skills/workflow-common/REFERENCE.md`
> * `.claude/skills/workflow-manual/SKILL.md`
> * `.claude/skills/workflow-manual/resume.md`
> * `docs/development.md`
> * `tests/shared-settings.test.mjs`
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



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=171)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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

**Review (COMMENTED, on commit `7c63931b31f0c35382ff8622f18861b1ceffc94f`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-25T23:49:45Z, https://github.com/tmathura/claude-runway/pull/171#pullrequestreview-6511054505

<!-- ccr-overview-v2 -->

### 🟡 Changes recommended

Workflow guidance still conflicts on handling expected test failures and requires issue edits even when no issue exists.

<details open>
<summary><strong>2 open issues</strong></summary>

- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-light.png" alt="Low severity" width="62" height="18" align="texttop"></picture> [Handle spec flow when no issue exists yet](https://github.com/tmathura/claude-runway/pull/171#discussion_r5057743469) · New
- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-light.png" alt="Low severity" width="62" height="18" align="texttop"></picture> [Clarify report-only rule for unexpected test failures](https://github.com/tmathura/claude-runway/pull/171#discussion_r5057743496) · New
</details>

<details>
<summary><strong>What changed in this PR</strong></summary>

Tightens the bug-triage workflow without changing the mod or requiring a release.

**Changes:**
- Requires a failing regression test before logic fixes.
- Defines how design changes move to the spec flow.
- Removes stale verification reports and updates workflow checks.

| File | Description |
| ---- | ----------- |
| `tests/​workflow-reference.test.mjs` | Checks new triage and resume rules. |
| `tests/​shared-settings.test.mjs` | Replaces overwrite checks with report-deletion checks. |
| `docs/​development.md` | Documents the revised bug-fix sequence. |
| `.claude/​skills/​workflow-manual/​SKILL.md` | Updates fix prompts and triage references. |
| `.claude/​skills/​workflow-manual/​resume.md` | Routes spec-flow assessments and pending verification. |
| `.claude/​skills/​workflow-common/​REFERENCE.md` | Adds the expected-test-failure exception. |
| `.claude/​skills/​workflow-common/​PR-REVIEW-LOOP.md` | Applies later-fix rules during PR reviews. |
| `.claude/​skills/​workflow-common/​BUG-TRIAGE.md` | Defines test-first fixes, mode transitions, and report cleanup. |
| `.claude/​skills/​workflow-auto/​SKILL.md` | Holds design decisions for the owner and removes overwrite handling. |
</details>

<sub>Review effort: Balanced</sub>

***

**Review (COMMENTED, on commit `32e36902df3f4e066c9c6836edbf49ec7c069e81`)** by `tmathura`, 2026-12-25T23:52:46Z, https://github.com/tmathura/claude-runway/pull/171#pullrequestreview-6511066786

_(empty)_

***

**Review (COMMENTED, on commit `32e36902df3f4e066c9c6836edbf49ec7c069e81`)** by `tmathura`, 2026-12-25T23:52:48Z, https://github.com/tmathura/claude-runway/pull/171#pullrequestreview-6511066938

_(empty)_

***

**Review (COMMENTED, on commit `32e36902df3f4e066c9c6836edbf49ec7c069e81`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-25T23:56:39Z, https://github.com/tmathura/claude-runway/pull/171#pullrequestreview-6511081871

<!-- ccr-overview-v2 -->

### 🟢 Approval recommended

No active review issues remain for the bug-triage workflow update.

**No open issues** 🎉

<details>
<summary><strong>2 resolved since last review</strong></summary>

- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-light.png" alt="Low severity" width="62" height="18" align="texttop"></picture> [Clarify report-only rule for unexpected test failures](https://github.com/tmathura/claude-runway/pull/171#discussion_r5057743496)
- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-light.png" alt="Low severity" width="62" height="18" align="texttop"></picture> [Handle spec flow when no issue exists yet](https://github.com/tmathura/claude-runway/pull/171#discussion_r5057743469)
</details>

<sub>Review effort: Balanced</sub>

***

**Review thread on `.claude/skills/workflow-common/BUG-TRIAGE.md` (resolved, outdated)** by `copilot-pull-request-reviewer`, 2026-12-25T23:49:44Z, https://github.com/tmathura/claude-runway/pull/171#discussion_r5057743469

Assess also runs in Step 1 before an issue exists (`workflow-manual/SKILL.md:143-159`). In that path, accepting spec flow reaches this instruction with no issue whose folder or review line can be edited. Make the issue edits conditional on an existing issue; otherwise carry the new spec folder into the ticket draft.

***

**Reply in the thread** by `tmathura`, 2026-12-25T23:52:46Z, https://github.com/tmathura/claude-runway/pull/171#discussion_r5057754705

Fixed. With no issue yet, the ticket draft gets both changes.

***

**Review thread on `.claude/skills/workflow-common/REFERENCE.md` (resolved, outdated)** by `copilot-pull-request-reviewer`, 2026-12-25T23:49:45Z, https://github.com/tmathura/claude-runway/pull/171#discussion_r5057743496

The following bullet still tells `/speckit-bug-fix` to write its report after a failure and change nothing else, without excluding the expected failing test. Both rules go into the subagent's prompt, leaving conflicting instructions about whether it may implement the fix after that test fails. Limit the report-only rule to unexpected failures too.

***

**Reply in the thread** by `tmathura`, 2026-12-25T23:52:48Z, https://github.com/tmathura/claude-runway/pull/171#discussion_r5057754825

Fixed. The rule about the report after a failure now has the same exception, and a test checks both rules.
