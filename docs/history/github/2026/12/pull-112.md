---
kind: "pull"
number: 112
title: "[#67] Keep the reviewers in one list, with one file per reviewer"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-24T14:51:40Z"
closed_at: "2026-12-24T14:55:43Z"
merged_at: "2026-12-24T14:55:43Z"
merge_commit: "b1e7b1b70057bb423a1320ae33038733e2959f82"
head: "feature/67-reviewers-in-one-list"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/112"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: null
release_runs: []
---

# PR #112: [#67] Keep the reviewers in one list, with one file per reviewer

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-24T14:51:40Z, https://github.com/tmathura/claude-runway/pull/112

## Problem
Codex and Copilot were named in many workflow files as the tools that a step runs. To add, change or
remove a reviewer, you had to find them all, and nothing said how to remove one. A foreground review that
reaches the Bash limit (600000 ms) had no recovery rule. The table of the PR reviewers named only one
kind of finding in a Copilot review body, so others could be missed. (#67)

## Change
- `REFERENCE.md` has one "Reviewers" section: a table of local reviewers (`Codex`, `Copilot CLI`) and a
  table of online reviewers (`Copilot (GitHub)`, `CodeRabbit`), the steps to add and to remove a reviewer,
  and an empty "Removed reviewers" list. These four names are the names in new records.
- Each reviewer has a file in `.claude/skills/workflow-common/reviewers/`. The text of the loop files
  moved there.
- The other workflow files say "each local reviewer" or "each online reviewer". "Codex and Copilot
  review loop" is now "Local review loop".
- Request, wait and read are steps 1 to 3 of the PR review loop. The later steps have one number more,
  and each pointer to a step follows, also in the export steps.
- Each local file says how to recover a call that reaches the Bash limit: do not start it again; read the
  job with `status`, `status <id> --wait` and `result`.
- `copilot-github.md` says what counts as a finding in a review body, and what does not.
- The after-compaction hook and "Reading these files" name the reviewer files.
- The constitution says "local review loop" in place of "Codex and Copilot review loop" (version 1.2.3,
  wording only). "Bot reviewer" stays.
- No mod file changes, so this is not a release. The poll script changes only in its comments.

## Testing
Ran on this machine, all with exit 0: `npm ci`, `npm run build`, `npm run test:short`,
`npm run check-version`, `claude plugin validate plugins/runway`, `claude plugin test plugins/runway` (33
tests). `tests/reviewers.test.mjs` is new. It checks the tables, the files, the sections, the recovery
steps, the step numbers, the thread query with its paging, and that no other workflow text names a
reviewer. CI runs the build, `npm test` and the version check on Ubuntu and Windows.

Recovery test: one real foreground review call for each local script, with a Bash limit of 15 seconds.
The Bash tool answered "did not complete within its 15s timeout and was moved to the background". Both
jobs went on and ended. `status --json` listed them, `status <id> --wait` waited for the Copilot CLI
job, and `result <id>` printed the whole review of each.

Name search: `grep -rlniE 'codex|copilot|coderabbit'` on the repo, without `docs/history` and
`docs/decisions`. In the workflow files, `CLAUDE.md`, `docs/development.md` and the constitution, what is
left is the "Reviewers" section, the four files, `poll-reviews.mjs`, the name of the ruleset "Protect
main + Copilot review", and the repo name `copilot-plugin-cc`. The other hits are sample data and
comments in tests and scripts, `NOTICE`, and the spec folders of merged tickets.

Not checked: the recovery at the full 600000 ms, because a review ends long before it. The steps to add
or remove a reviewer were not tried on a real reviewer.

## Plan comparison

- Planned blind: Codex and Copilot CLI. Claude planned beside them.
- All three plans agree on: two tables, the add and remove steps and an empty "Removed reviewers"
  list in `REFERENCE.md`; four files in `workflow-common/reviewers/`; request, wait and read as steps
  1 to 3 of the PR review loop, with every step pointer updated; the thread query, the poll and the
  collector keep their behaviour; the after-compaction hook and the index name the reviewer files;
  tests for the tables, the files and the sections. #59 has not landed, so there is no text to carry.
- Taken from Codex: the constitution says "Codex and Copilot review loop" in two rules. It becomes
  "local review loop", with a patch bump of the constitution's own version, so the search of the
  third acceptance criterion holds there too. "Bot reviewer" stays. Copilot CLI and Claude had left
  that text alone.
- Taken from Codex: prove the recovery with a real review call of each script, not only with `task`.
- Taken from Copilot CLI: a test that the thread query keeps its limits and its paging text.
- Different: Copilot CLI saw a simpler option, all details inside the tables. The issue asks for one
  file per reviewer, so it is not used.
- Different: Codex would test the full 600000 ms limit. Claude tested with a limit of 15 seconds,
  because the Bash tool does the same step at any limit. Result, for both scripts: the call moved to
  the background, its job went on and ended, and `status --json`, `status <id> --wait` and
  `result <id>` gave the whole review.
- Decided in the plan review: a job that is still active after 30 minutes is a stopped call by the
  rules of today, with no new `cancel` rule. After a push the PR review loop goes back to step 1, not
  2, because a paused CodeRabbit needs its request for each head. Exit codes 0, 1 and 2 of the poll stay
  shared; another code belongs to one reviewer. A checkout with no `reviewers/` folder keeps its own
  loop files.
- Rejected in the plan review: Codex and Copilot CLI: test the recovery at the full 600000 ms: a review
  ends long before that limit, so the limit cannot be reached with a real one; the Bash tool does the
  same step at each limit; the PR says that only 15 seconds was tested.

Plan review: 2 rounds, Codex needs-attention, Copilot CLI approve; exit: no finding changed a requirement or a contract

## Review rounds
Review round (`code-review`, Codex, Copilot CLI): 3 rounds, last result `code-review` no findings, Codex needs-attention (1 finding, fixed), Copilot CLI approve. The loop ended because no finding of the last round changed a requirement or a contract. Rejected findings:

- Codex: a lost call that is still active at 30 minutes needs an explicit cancel and a shorter last wait: the plan review decided to add no cancel rule; the rules for a possible leftover process cover it, the reviewer only reads, and the last wait is at most 4 minutes over.

PR review: 1 round. Copilot (GitHub): done, no open issues. CodeRabbit: not available (review limit reached), skipped as the owner's rule says. Rejected findings: none.

## State
Nothing is left open. #59 has not landed, so its text is not in `reviewers/coderabbit.md`; that ticket adds it.

Closes #67

***

**Comment** by `coderabbitai[bot]`, 2026-12-24T14:51:48Z, https://github.com/tmathura/claude-runway/pull/112#issuecomment-8036873656

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- This is an auto-generated comment: rate limited by coderabbit.ai -->

> [!WARNING]
> ## Review limit reached
> 
> You've used all free OSS reviews for now. Wait for the free limit to reset to keep reviewing this public repository.
> 
> **Next included review available in 26 minutes.**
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
> - **Run ID**: `74614aff-7704-4eed-b726-214583358de1`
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
> Reviewing files that changed from the base of the PR and between 62bb58e496a3d031734c19e341221933c0ff4a03 and 27ff867b6d9fa739a5cede9c6ed0eb9a0f3b7b41.
> 
> </dd>
> </dl>
> </details>
> 
> <details>
> <summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner.svg" width="16" height="16" align="absmiddle" alt=""></picture> Files selected for processing: 19</strong></summary>
> <dl>
> <dd>
> <br>
> 
> * `.claude/settings.json`
> * `.claude/skills/workflow-auto/SKILL.md`
> * `.claude/skills/workflow-common/EXPORT.md`
> * `.claude/skills/workflow-common/PR-REVIEW-LOOP.md`
> * `.claude/skills/workflow-common/REFERENCE.md`
> * `.claude/skills/workflow-common/REVIEW-LOOP.md`
> * `.claude/skills/workflow-common/poll-reviews.mjs`
> * `.claude/skills/workflow-common/reviewers/coderabbit.md`
> * `.claude/skills/workflow-common/reviewers/codex.md`
> * `.claude/skills/workflow-common/reviewers/copilot-cli.md`
> * `.claude/skills/workflow-common/reviewers/copilot-github.md`
> * `.claude/skills/workflow-manual/SKILL.md`
> * `.claude/skills/workflow-manual/pr-and-merge.md`
> * `.claude/skills/workflow-pr/SKILL.md`
> * `.specify/memory/constitution.md`
> * `docs/development.md`
> * `tests/reviewers.test.mjs`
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



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=112)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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

**Review (COMMENTED, on commit `27ff867b6d9fa739a5cede9c6ed0eb9a0f3b7b41`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-24T14:55:05Z, https://github.com/tmathura/claude-runway/pull/112#pullrequestreview-6497775217

<!-- ccr-overview-v2 -->

### 🟢 Approval recommended

No active review issues block the reviewer-configuration consolidation.

**No open issues** 🎉

<details>
<summary><strong>What changed in this PR</strong></summary>

Centralizes reviewer configuration for claude-runway’s development workflow without changing mod behavior or the reviewer roster.

**Changes:**
- Adds one reviewer registry and four reviewer-specific instruction files.
- Documents timeout recovery and review-body findings; updates review-loop steps and references.
- Updates compaction guidance and tests for the new structure.

| File | Description |
| ---- | ----------- |
| `tests/​workflow-reference.test.mjs` | Checks reviewer-file references. |
| `tests/​shared-settings.test.mjs` | Checks updated compaction guidance. |
| `tests/​reviewers.test.mjs` | Validates registry, recovery guidance, and step consistency. |
| `docs/​development.md` | Aligns workflow documentation. |
| `.specify/​memory/​constitution.md` | Renames local loop; bumps constitution version. |
| `.claude/​skills/​workflow-pr/​SKILL.md` | Updates reviewer terminology. |
| `.claude/​skills/​workflow-manual/​SKILL.md` | References local reviewers generically. |
| `.claude/​skills/​workflow-manual/​pr-and-merge.md` | Loads online reviewer instructions. |
| `.claude/​skills/​workflow-common/​reviewers/​copilot-github.md` | Defines review handling and qualifying findings. |
| `.claude/​skills/​workflow-common/​reviewers/​copilot-cli.md` | Documents CLI calls and timeout recovery. |
| `.claude/​skills/​workflow-common/​reviewers/​codex.md` | Documents calls and timeout recovery. |
| `.claude/​skills/​workflow-common/​reviewers/​coderabbit.md` | Documents requests and review handling. |
| `.claude/​skills/​workflow-common/​REVIEW-LOOP.md` | Generalizes local review steps. |
| `.claude/​skills/​workflow-common/​REFERENCE.md` | Adds registry and reviewer add/remove procedures. |
| `.claude/​skills/​workflow-common/​PR-REVIEW-LOOP.md` | Separates request, wait, and read steps. |
| `.claude/​skills/​workflow-common/​poll-reviews.mjs` | Updates comments only. |
| `.claude/​skills/​workflow-common/​EXPORT.md` | Updates terminology and step references. |
| `.claude/​skills/​workflow-auto/​SKILL.md` | Uses registry-based reviewer guidance. |
| `.claude/​settings.json` | Reloads reviewer guidance after compaction. |
</details>

<sub>Review effort: Balanced</sub>
