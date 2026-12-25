---
kind: "pull"
number: 145
title: "[#77] Report a dropped Copilot re-request and outlast a gh outage"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-25T13:19:45Z"
closed_at: "2026-12-25T13:30:07Z"
merged_at: "2026-12-25T13:30:07Z"
merge_commit: "02c68672371bc9496629c1c5001131b3924afa24"
head: "bugfix/77-report-dropped-copilot-re-request"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/145"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: null
release_runs: []
---

# PR #145: [#77] Report a dropped Copilot re-request and outlast a gh outage

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-25T13:19:45Z, https://github.com/tmathura/claude-runway/pull/145

## Problem

`poll-reviews.mjs` had two faults:

- After a timeout, the loop asks Copilot again. A dropped second request leaves no event on GitHub, so the poll took the first request and its start for it, and waited 30 more minutes. After three timeouts `workflow-auto` stops the whole run.
- One failed `gh` call ended the poll with exit 2. No call had a time limit, so a call that hangs blocked the poll.

**Checked on a real PR:** on PR #143, Copilot started at 12:54:59 UTC. `gh pr edit 143 --add-reviewer "@copilot"` ran at 12:55:48, while Copilot was at work, and ended with exit 0. The timeline got no second `review_requested` event, also not after the review came.

## Change

- **New option `--requested-at <YYYY-MM-DDTHH:MM:SSZ>`:** the time just before the second request. With it, that time alone sets the start check and starts the 2-minute clock. So a dropped request gives exit 4 about 2 minutes after it was made. Just before exit 4 the reviews are read once more. A review that is there now counts, and the poll goes on for CodeRabbit when that is still pending.
- **Without the option,** the start check, the 2-minute window and the exit codes 0, 1 and 4 stay as they were.
- **A failed read** is tried again at the next interval and counts as a try. Exit 2, with the last error, comes when a check fails 10 minutes or more after the first failure in a row, or when the last try fails.
- **Each `gh` call** is cut off after 120 seconds.
- **The texts:** `reviewers/copilot-github.md` gives the commands for a second request. `PR-REVIEW-LOOP.md` and the timeout row of `workflow-auto` say that exit 2 is no timeout of a reviewer: the poll runs once more, and then the run stops for this ticket.

The option needs a local clock that is right to some seconds, because its time is local and the events of GitHub are not.

No mod file changes, so this is not a release.

## Testing

- `npm ci --include=dev`, `npm run build`, `npm test` (472 tests, 462 pass, 0 fail, 10 skipped), `npm run check-version`, `claude plugin validate plugins/runway` and `claude plugin test plugins/runway` (33 pass) ended with exit 0.
- New tests cover each rule above, also a real process that hangs and is cut off. Those that test new behaviour failed before the code changed. The two old tests that expected exit 2 at the first failed read changed on purpose, as the issue says.
- One run of the new script on PR #143, with the option, gave exit 0.

Not checked: that the test of the call that hangs fails with `SIGTERM` (on Windows, `SIGTERM` always kills), a real `gh` outage, and an exit 4 on a real dropped request with the new option.

## Plan comparison

Blind plans by Codex and Copilot CLI, before they saw Claude's plan.

- **Agree:** the root cause; `--requested-at` sets the request time and starts the 2-minute clock; without it nothing changes; reviews are read again before exit 4; a row of failures ends after a check that worked; exit 2 with the last error after 10 minutes or when the tries run out while `gh` fails; `execFileSync` stays, with a time limit; the texts in the review loop, the Copilot file and `workflow-auto`.
- **Differ:** Copilot CLI takes the time just after the request, Claude and Codex just before it. Before is safer: a start that comes at once still counts.
- **Differ:** Claude refuses `--requested-at` next to `--no-copilot`, because it would do nothing.
- **Taken from them:** a hard kill (`SIGKILL`) for a call that hangs (Codex).
- **Checked on a real PR:** on PR #143, a second request while Copilot was at work ended with exit 0 and left no `review_requested` event.
- **From the plan review:** with the option, its time alone is the request time, because a check suite that is made late could hide a good start (Codex). A Copilot review found just before exit 4 does not end the wait for CodeRabbit (Codex). Rejected: cut each call so that exit 2 comes at exactly 10 minutes (Codex). The issue asks for exit 2 after 10 minutes, and one slow call more does no harm.

Plan review: 1 round, Codex needs-attention, Copilot CLI approve; exit: no finding changed a requirement or a contract

## Review rounds

Review round (`code-review` with the docs check, Codex, Copilot CLI): 1 round, last result `code-review` 2 findings, both rejected; docs check no finding; Codex needs-attention, 1 finding fixed and 1 rejected; Copilot CLI approve. The loop ended because no finding changed a requirement or a contract.

Rejected findings:

- Codex: a poll that runs again after exit 2 does not count a "Review finished" comment that CodeRabbit wrote during the outage: `main` has the same limit for each new poll, and the header of the script names it.
- code-review: a Copilot that is slow, and drops two more requests, is marked as not available: the issue asks for exit 4 on this path, the rule for two dropped requests is on `main` already, and Copilot had a poll of 30 minutes before that.
- code-review: a local clock that is ahead of the one of GitHub gives a false drop: the header names this limit, Copilot starts 28 seconds or more after a request, and a clock that syncs is right to some seconds.

PR review: 2 rounds. Copilot (GitHub): round 1 had 1 finding, fixed; round 2 has no finding. CodeRabbit: not available (rate limited) on both heads. Rejected findings: none.

## State

Nothing is left open.

Closes #77

***

**Comment** by `coderabbitai[bot]`, 2026-12-25T13:19:53Z, https://github.com/tmathura/claude-runway/pull/145#issuecomment-8067318126

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- This is an auto-generated comment: rate limited by coderabbit.ai -->

> [!WARNING]
> ## Review limit reached
> 
> You've used all free OSS reviews for now. Wait for the free limit to reset to keep reviewing this public repository.
> 
> **Next included review available in 11 minutes.**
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
> - **Run ID**: `964000c4-0dcb-433b-9138-8db3a79291f8`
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
> Reviewing files that changed from the base of the PR and between 5ad941bfb9d7f10d71903d97a7ed0e0cc799fb10 and 5fc0f284877c7f1af425b7594a5ce186c84c7589.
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
> * `.claude/skills/workflow-auto/SKILL.md`
> * `.claude/skills/workflow-common/PR-REVIEW-LOOP.md`
> * `.claude/skills/workflow-common/poll-reviews.mjs`
> * `.claude/skills/workflow-common/reviewers/copilot-github.md`
> * `tests/poll-reviews.test.mjs`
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



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=145)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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

**Review (COMMENTED, on commit `f22b0973cf5a269f5cd313d4ab37ee52cddf5022`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-25T13:23:24Z, https://github.com/tmathura/claude-runway/pull/145#pullrequestreview-6508018056

<!-- ccr-overview-v2 -->

### 🟡 Changes recommended

The timeout test can pass even when a SIGTERM-ignoring child runs for 20 seconds, leaving hard-cutoff regressions undetected.

<details open>
<summary><strong>1 open issue</strong></summary>

- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.png" alt="Medium severity" width="62" height="18" align="texttop"></picture> [Test does not verify hard cutoff against SIGTERM-ignoring child](https://github.com/tmathura/claude-runway/pull/145#discussion_r5055261255) · New
</details>

<details>
<summary><strong>What changed in this PR</strong></summary>

Makes review polling detect dropped Copilot re-requests and tolerate temporary GitHub CLI outages, addressing #77 without changing the mod.

**Changes:**
- Adds timestamped re-request detection and a final review check before reporting a drop.
- Retries failed reads and limits each `gh` call to 120 seconds.
- Updates regression tests and workflow recovery instructions.

| File | Description |
| ---- | ----------- |
| `tests/​poll-reviews.test.mjs` | Tests re-requests, outage recovery, and call timeouts. |
| `.claude/​skills/​workflow-common/​reviewers/​copilot-github.md` | Documents timestamped re-requests. |
| `.claude/​skills/​workflow-common/​PR-REVIEW-LOOP.md` | Explains recovery after polling failures. |
| `.claude/​skills/​workflow-common/​poll-reviews.mjs` | Implements request timing, retries, and bounded calls. |
| `.claude/​skills/​workflow-auto/​SKILL.md` | Separates CLI failures from reviewer timeouts. |
</details>

<sub>Review effort: Balanced</sub>

***

**Review (COMMENTED, on commit `f22b0973cf5a269f5cd313d4ab37ee52cddf5022`)** by `tmathura`, 2026-12-25T13:27:08Z, https://github.com/tmathura/claude-runway/pull/145#pullrequestreview-6508050552

_(empty)_

***

**Review (COMMENTED, on commit `5fc0f284877c7f1af425b7594a5ce186c84c7589`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-25T13:29:12Z, https://github.com/tmathura/claude-runway/pull/145#pullrequestreview-6508068672

<!-- ccr-overview-v2 -->

### 🟢 Approval recommended

No active review issues remain for the Copilot re-request detection and polling resilience changes.

**No open issues** 🎉

<details>
<summary><strong>1 resolved since last review</strong></summary>

- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.png" alt="Medium severity" width="62" height="18" align="texttop"></picture> [Test does not verify hard cutoff against SIGTERM-ignoring child](https://github.com/tmathura/claude-runway/pull/145#discussion_r5055261255)
</details>

<sub>Review effort: Balanced</sub>

***

**Review thread on `tests/poll-reviews.test.mjs` line 641 (resolved, outdated)** by `copilot-pull-request-reviewer`, 2026-12-25T13:23:24Z, https://github.com/tmathura/claude-runway/pull/145#discussion_r5055261255

This assertion also passes if `callGh` uses `SIGTERM`: a child that ignores it runs until its 20-second timer ends, but `execFileSync` still throws `ETIMEDOUT`. Thus the test misses a regression in the hard cutoff. Run the assertion in a subprocess with an outer deadline shorter than the child's timer, and require that subprocess to exit successfully.

***

**Reply in the thread** by `tmathura`, 2026-12-25T13:27:08Z, https://github.com/tmathura/claude-runway/pull/145#discussion_r5055277164

Fixed: the test now also checks that the call took less than 15 seconds, so a process that runs its full 20 seconds fails it. This was not seen failing with SIGTERM: on Windows, where it was written, SIGTERM always kills.
