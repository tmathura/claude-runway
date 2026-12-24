---
kind: "pull"
number: 118
title: "[#101] Skip a rate-limited CodeRabbit in the review poll"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-24T21:02:38Z"
closed_at: "2026-12-24T21:18:44Z"
merged_at: "2026-12-24T21:18:44Z"
merge_commit: "0e2970ce4896b02e16d5e393dcadf38736a18df6"
head: "feature/101-skip-limited-coderabbit-poll"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/118"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: null
release_runs: []
---

# PR #118: [#101] Skip a rate-limited CodeRabbit in the review poll

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-24T21:02:38Z, https://github.com/tmathura/claude-runway/pull/118

## Problem

A CodeRabbit that reached its review limit held a PR until the 30-minute timeout of `poll-reviews.mjs`. The script had `--no-copilot`, but no option to leave CodeRabbit out. On PR #99 and PR #100 the run needed a script of its own to wait for Copilot only (#101).

## Change

- `poll-reviews.mjs` has a new option, `--no-coderabbit`. The poll then waits for Copilot only and leaves out the reads that only CodeRabbit's rule uses. A dropped Copilot request still ends with exit 4. The option together with `--no-copilot` is a bad argument (exit 2).
- `reviewers/coderabbit.md` says how to see a limit before the poll: the title of the `CodeRabbit` check run on the head. A limited CodeRabbit is skipped for that head, as long as Copilot (GitHub) can review it, and the PR body names it as not available.
- When Copilot is not available for the head either, the run waits for the limit once and asks CodeRabbit for a review.
- `PR-REVIEW-LOOP.md`, the CodeRabbit row in `REFERENCE.md`, `copilot-github.md` and `workflow-auto` give the same rule.

No mod file changes, so this is not a release.

## Testing

- `npm ci --include=dev`, `npm run build`, `npm run test:short` (the same tests as `npm test`), `npm run check-version`, `claude plugin validate plugins/runway` and `claude plugin test plugins/runway` (33 passed) each ended with exit 0 on this content.
- New tests in `tests/poll-reviews.test.mjs`: exit 0 with a limited CodeRabbit, also when the reads that are left out would fail; exit 4 for a dropped Copilot request; a timeout when Copilot reviewed only an older head; exit 2 for both options together and for the option in a wrong place.
- A new test in `tests/reviewers.test.mjs` checks that the rule texts agree. No test that is on `main` changed.
- The command that reads the check run was tried on two real heads of PR #116: one limited, one reviewed. Both gave the right answer.
- CI runs `npm test` on Windows and Linux.

Not checked: the wait for the limit when Copilot is not available, because that case did not come up.

## Plan comparison

- **All plans agree:** add `--no-coderabbit` to the poll in the way `--no-copilot` works, refuse both options together with exit 2, keep the check for a dropped Copilot request, and change the CodeRabbit texts to one rule: skip a limited CodeRabbit for that head and name it in the PR body.
- **When to use the option:** Codex and Copilot CLI repoll with the option once the limit is seen. Claude first planned a poll without CodeRabbit and then a second one. The plan review showed that a second poll can miss a review that ended during the first one. Taken instead: read CodeRabbit's check run on the head before the request and the poll, and then run one poll.
- **How a limit is seen:** a `CodeRabbit` check run on the head with the title "Review rate limited" and the conclusion `neutral`. It came 8 to 25 seconds after the push on all five limited heads of PR #99, #100, #116 and #117. There is no commit status on them.
- **Copilot is not available for the head and CodeRabbit is limited** (raised by Codex): no online reviewer has read the head, so the owner's condition "as long as Copilot reviews the PR" is not met. The run waits for the limit to end and asks CodeRabbit for a review. When it is limited again after that, it counts as a poll timeout (added by the plan review), so the wait has an end.
- **The option also leaves out the reads that only CodeRabbit's rule uses** (added by the plan review), so a failed read of these does not end a poll that waits for Copilot only.
- **Tests:** `parseArgs` leaves the new key out when the option is not given, so no test on `main` changes. Copilot CLI's consistency test for the texts is taken.
- **Dropped:** the poll skips a limited CodeRabbit by itself (Copilot CLI's simpler option). The issue asks for an option.

Plan review: 3 rounds, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

## Review rounds

Review round (`code-review`, Codex, Copilot CLI): 3 rounds, last result `code-review` 2 findings (fixed), Codex needs-attention (1 finding, fixed), Copilot CLI approve. The loop ended because no finding of round 3 changed a requirement or a contract. Rejected findings:

- Copilot CLI: three Copilot timeouts in workflow-auto stop the ticket before CodeRabbit is waited for: main does this today and the plan keeps the timeout row on purpose.
- code-review: a limit named only below the first line of the summary is missed: every limited check run seen names it in the title and in the first line.

PR review: 2 rounds. Round 1: Copilot (GitHub) 1 finding (fixed), CodeRabbit 1 finding (fixed). Local review of the fixes: Codex approve, Copilot CLI approve, `code-review` no finding left. Round 2 (head e87f633): Copilot (GitHub) no open issue, CodeRabbit: not available (rate limited). Rejected findings: none.

## State

Nothing is left open.

Closes #101

***

**Comment** by `coderabbitai[bot]`, 2026-12-24T21:02:50Z, https://github.com/tmathura/claude-runway/pull/118#issuecomment-8046280180

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<strong>Merge Risk:</strong> <strong><picture><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/risk-low-16.svg" width="16" height="16" align="absmiddle" alt=""></picture> Low</strong> · up to <code>d5767</code>

<!-- final_review_risk_start -->
<!-- final_review_risk_label
**Merge Risk:** **🔵 Low** · up to `d5767`
-->
<!-- final_review_risk_coverage:{"sourceCommitId":"d576738ee08776c8edaf3c7f5b63590378ff5fa9","coveredCommitId":"d576738ee08776c8edaf3c7f5b63590378ff5fa9","kind":"reviewed"} -->

The new option lets polling continue with Copilot alone. When Copilot is unavailable, the CodeRabbit fallback may request too early and incur an unnecessary timeout; this bounded delay warrants owner awareness but does not establish a production-blocking defect.
<!-- final_review_risk_end -->
<!-- walkthrough_start -->

<details>
<summary><strong>Walkthrough</strong></summary>
<dl>
<dd>
<br>

The poller adds `--no-coderabbit` to wait for Copilot without CodeRabbit-specific checks and reads. Reviewer guidance defines when to skip a rate-limited CodeRabbit for the current head, when to wait, and how to record a skip.

**Changes: Rate-limited CodeRabbit polling**

|Layer / File(s)|Summary|
|:---|:---|
|**Rate-limit decisions and workflow guidance** <br> `.claude/skills/workflow-common/reviewers/*`, `.claude/skills/workflow-common/PR-REVIEW-LOOP.md`, `.claude/skills/workflow-common/REFERENCE.md`, `.claude/skills/workflow-auto/SKILL.md`, `tests/reviewers.test.mjs`|The instructions describe how to check for a CodeRabbit rate limit, when to skip CodeRabbit or wait, and how to identify a skipped reviewer in the PR body. The test checks that the guidance agrees across these locations.|
|**CodeRabbit skip option and poll behavior** <br> `.claude/skills/workflow-common/poll-reviews.mjs`, `tests/poll-reviews.test.mjs`|The poller accepts `--no-coderabbit`, rejects it with `--no-copilot`, and omits CodeRabbit checks and reads when selected. Tests cover argument parsing, Copilot review completion, dropped requests, and reviews on older heads.|

<!-- change_assessment_start -->






**Estimated code review effort:** 3 (Moderate) | ~20 minutes

<!-- change_assessment_commit:"d576738ee08776c8edaf3c7f5b63590378ff5fa9" -->
<!-- change_assessment_priority:{"version":1,"urgency":"p2","manual":false} -->
**Change:** Feature · **Severity of issue fixed:** Medium
<!-- change_assessment_end -->

### Sequence Diagram(s)

```mermaid
sequenceDiagram
  participant Workflow as Review workflow
  participant GitHub as GitHub
  participant Poller as poll-reviews.mjs
  Workflow->>GitHub: Read newest CodeRabbit check run for the head
  GitHub-->>Workflow: Return check run status
  alt CodeRabbit is rate limited and Copilot can review the head
    Workflow->>Poller: Start poll with --no-coderabbit
    Poller->>GitHub: Read Copilot review state
    GitHub-->>Poller: Return Copilot review state
  else Copilot cannot review the head
    Workflow->>Workflow: Wait for the CodeRabbit rate limit
    Workflow->>Poller: Request CodeRabbit review and poll
  end
```

</dd>
</dl>
</details>

<!-- walkthrough_end -->
<!-- pre_merge_checks_walkthrough_start -->

<details>
<summary><strong>Pre-merge checks: <sup><picture><img src="https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-counter-passed-14-v2.svg" width="14" height="14" align="middle" alt="Passed" title="Passed"></picture></sup> 4</strong></summary>
<dl>
<dd>
<br>

| Check | Explanation |
| :- | :- |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Title check | The title "[`#101`] Skip a rate-limited CodeRabbit in the review poll" matches the main change. The PR adds a --no-coderabbit option to poll-reviews.mjs and updates the reviewer docs so a rate-limited C… |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Linked Issues check | Details from the previous assessment are unavailable. |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Out of Scope Changes check | Details from the previous assessment are unavailable. |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Description Check | Check skipped - CodeRabbit’s high-level summary is enabled. |

<details>
<summary><strong>Full details: Title check</strong></summary>
<dl>
<dd>
<br>

**Explanation**

The title "[`#101`] Skip a rate-limited CodeRabbit in the review poll" matches the main change. The PR adds a --no-coderabbit option to poll-reviews.mjs and updates the reviewer docs so a rate-limited CodeRabbit can be skipped when Copilot reviews the head. The issue number prefix is a minor style point and does not make the title misleading.

</dd>
</dl>
</details>

</dd>
</dl>
</details>

<!-- pre_merge_checks_walkthrough_end -->
<!-- tips_start -->



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=118)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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



<!-- internal state start -->


<!-- [left out: 13548 characters of encoded text] -->

<!-- internal state end -->

***

**Comment** by `tmathura`, 2026-12-24T21:15:29Z, https://github.com/tmathura/claude-runway/pull/118#issuecomment-8046566900

CodeRabbit, `reviewers/coderabbit.md`, "Post the review request after the wait, not before it": fixed. The text now says to read the check run again, wait until the limit is over, and only then ask for a review. The wait is counted from the end of the limited check run.

***

**Review (COMMENTED, on commit `d576738ee08776c8edaf3c7f5b63590378ff5fa9`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-24T21:07:01Z, https://github.com/tmathura/claude-runway/pull/118#pullrequestreview-6501090009

<!-- ccr-overview-v2 -->

### 🟡 Changes recommended

The completion check can block the review loop from ending after Copilot finishes when a poll exits 1 with only the skipped CodeRabbit reviewer pending.

<details open>
<summary><strong>1 open issue</strong></summary>

- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.png" alt="Medium severity" width="62" height="18" align="texttop"></picture> [Treat a reviewer as done when only other reviewers remain pending](https://github.com/tmathura/claude-runway/pull/118#discussion_r5050195737) · New
</details>

<details>
<summary><strong>What changed in this PR</strong></summary>

This PR lets the review workflow skip a rate-limited CodeRabbit while still waiting for Copilot, addressing #101 without changing the mod.

**Changes:**
- Adds `--no-coderabbit`, preserves dropped-request detection, and rejects skipping both reviewers.
- Aligns workflow rules for rate limits and reviewer availability.
- Adds poll behavior and documentation consistency tests.

| File | Description |
| ---- | ----------- |
| `tests/​reviewers.test.mjs` | Checks agreement among reviewer rules. |
| `tests/​poll-reviews.test.mjs` | Tests flags, skipped reads, drops, and head matching. |
| `.claude/​skills/​workflow-common/​reviewers/​copilot-github.md` | Connects dropped-request recovery to CodeRabbit handling. |
| `.claude/​skills/​workflow-common/​reviewers/​coderabbit.md` | Defines limit detection, skipping, and fallback waits. |
| `.claude/​skills/​workflow-common/​REFERENCE.md` | Updates CodeRabbit availability guidance. |
| `.claude/​skills/​workflow-common/​PR-REVIEW-LOOP.md` | Updates polling and completion rules. |
| `.claude/​skills/​workflow-common/​poll-reviews.mjs` | Adds CodeRabbit exclusion and omits its API reads. |
| `.claude/​skills/​workflow-auto/​SKILL.md` | Aligns automated rate-limit handling. |
</details>

<sub>Review effort: Balanced</sub>

***

**Review (COMMENTED, on commit `d576738ee08776c8edaf3c7f5b63590378ff5fa9`)** by `coderabbitai[bot]`, 2026-12-24T21:07:07Z, https://github.com/tmathura/claude-runway/pull/118#pullrequestreview-6501090769

<!-- coderabbit-ai-generated:v1 -->

<!-- actionable-findings-layout:v1 -->

## Review comments

#### Inline Comments

<dl><dd>

<details>
<summary>&nbsp;&nbsp;<sub><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-finding-badges-v1/compact-v1/additional-comments-dark.svg" /><source media="(prefers-color-scheme: light)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-finding-badges-v1/compact-v1/additional-comments.svg" /><img width="136" height="16" alt="Additional comments" src="https://storage.googleapis.com/coderabbit_public_assets/review-finding-badges-v1/compact-v1/additional-comments.svg" /></picture></sub> · 1</summary>

<dl><dd>

<ol>
<li><div><code>.claude/skills/workflow-common/reviewers/coderabbit.md</code>, lines <code>35–37</code> · <strong>Functional Correctness</strong> · <strong>Minor</strong> · <strong>Low value</strong></div>
<div>⚠️ <strong>Unverified finding</strong>
The reviewer could not settle this from the code. It is shown as a possible risk, not as a verified issue.</div>
<div><strong>Post <code>@coderabbitai review</code> after the wait, not before it.</strong></div>
<div>When Copilot is not available for the head and CodeRabbit is limited, this text posts the request first, then waits, then polls. The PR objectives describe the rule in the opposite order: the run waits for the limit to end and then asks CodeRabbit for a review. Comment `@coderabbitai` rate limit to see when reviews are available again, then request one. The official status-check guidance therefore expects the request after the limit clears.</div>
<div>A third-party report says a request posted during a limit is dropped, not queued. If the request is dropped, the post-wait poll times out. The loop then re-requests only after that timeout (PR-REVIEW-LOOP.md:78-80), so one poll timeout is wasted for each affected head. The report is not official, and the drop is not confirmed by CodeRabbit&apos;s documentation. The reorder costs nothing if requests are queued, because the wait runs either way.</div>
<div>Correct the order to: wait once for the head, post <code>@coderabbitai review</code>, then poll with <code>--no-copilot</code> alone.</div>
<details>
<summary>Proposed fix</summary><pre><code class="language-diff">-  CodeRabbit that was skipped for a limit is skipped no more. Take its skip record out, post
-  `@coderabbitai review`, and poll with `--no-copilot` alone. When its check run is limited now, first wait the
-  time that its summary comment gives (1 hour when it gives none) with a background `exec sleep`. Do this wait
-  once for each head. When that poll times out, it is a timeout, also when the check run is still limited.
+  CodeRabbit that was skipped for a limit is skipped no more. Take its skip record out. First wait, once for
+  each head, the time that its summary comment gives (1 hour when it gives none) with a background `exec sleep`.
+  Then post `@coderabbitai review` and poll with `--no-copilot` alone. When that poll times out, it is a
+  timeout, also when the check run is still limited.
</code></pre>
</details><!-- cr-comment:v1:1c867259fce9b0a5213d27f0 --></li>
</ol>

</dd></dl>

</details>

</dd></dl>

<h6>
<details>
<summary><picture><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/info.svg" width="12" height="12" align="absmiddle" alt=""></picture> Review info</summary>
<dl>
<dd>
<br>

<details>
<summary><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/cog-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/cog.svg" width="16" height="16" align="absmiddle" alt=""></picture> Run configuration</summary>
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
- **Run ID**: `885403e5-3dff-4aff-9b9e-c3e46b8719d5`

</dd>
</dl>
</details>

<details>
<summary><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/git-commit-horizontal-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/git-commit-horizontal.svg" width="16" height="16" align="absmiddle" alt=""></picture> Commits</summary>
<dl>
<dd>
<br>

Reviewing files that changed from the base of the PR and between 33afdbf456cda9cbfa83c41e8884809ec8c3d89a and d576738ee08776c8edaf3c7f5b63590378ff5fa9.

</dd>
</dl>
</details>

<details>
<summary><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner.svg" width="16" height="16" align="absmiddle" alt=""></picture> Files selected for processing: 8</summary>
<dl>
<dd>
<br>

* `.claude/skills/workflow-auto/SKILL.md`
* `.claude/skills/workflow-common/PR-REVIEW-LOOP.md`
* `.claude/skills/workflow-common/REFERENCE.md`
* `.claude/skills/workflow-common/poll-reviews.mjs`
* `.claude/skills/workflow-common/reviewers/coderabbit.md`
* `.claude/skills/workflow-common/reviewers/copilot-github.md`
* `tests/poll-reviews.test.mjs`
* `tests/reviewers.test.mjs`

</dd>
</dl>
</details>

**Included review availability:** This review used your included allowance. Your plan provides up to 1 included review per hour; 0 remain after this review.

</dd>
</dl>
</details>
</h6>

<!-- This is an auto-generated comment by CodeRabbit for review status -->

<!-- coderabbit-review-publication v1 publication=8d728823-4953-4bc1-bb44-4c3521d4d001 attempt=9cc85507-7461-42bc-8dad-7fdec59edead batch=1/1 -->

***

**Review (COMMENTED, on commit `e87f6336919926f595365fca55947a6fb58388da`)** by `tmathura`, 2026-12-24T21:15:27Z, https://github.com/tmathura/claude-runway/pull/118#pullrequestreview-6501145210

_(empty)_

***

**Review (COMMENTED, on commit `e87f6336919926f595365fca55947a6fb58388da`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-24T21:17:46Z, https://github.com/tmathura/claude-runway/pull/118#pullrequestreview-6501159959

<!-- ccr-overview-v2 -->

### 🟢 Approval recommended

There are no active review issues for the changes enabling Copilot-only polling when CodeRabbit is rate-limited.

**No open issues** 🎉

<details>
<summary><strong>1 resolved since last review</strong></summary>

- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.png" alt="Medium severity" width="62" height="18" align="texttop"></picture> [Treat a reviewer as done when only other reviewers remain pending](https://github.com/tmathura/claude-runway/pull/118#discussion_r5050195737)
</details>

<sub>Review effort: Balanced</sub>

***

**Review thread on `.claude/skills/workflow-common/PR-REVIEW-LOOP.md` (resolved, outdated)** by `copilot-pull-request-reviewer`, 2026-12-24T21:07:00Z, https://github.com/tmathura/claude-runway/pull/118#discussion_r5050195737

When a late limit leaves only CodeRabbit pending, `reviewers/coderabbit.md:40-43` skips it and proceeds to step 3 after an exit-1 poll. Copilot has finished, but this exit-0 requirement prevents the loop from ending. Also accept a reviewer as done when a poll that waited for it exits 1 with only other reviewers pending.

***

**Reply in the thread** by `tmathura`, 2026-12-24T21:15:27Z, https://github.com/tmathura/claude-runway/pull/118#discussion_r5050243952

Fixed. The end rule now also counts a reviewer as done when a poll that waited for it exits 1 and does not name it as pending. So a late CodeRabbit limit no longer keeps the loop open after Copilot has finished.
