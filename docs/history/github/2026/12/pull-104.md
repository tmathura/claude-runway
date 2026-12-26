---
kind: "pull"
number: 104
title: "[#96] Build the spec review page once, just before each push"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-24T10:24:13Z"
closed_at: "2026-12-24T10:56:20Z"
merged_at: "2026-12-24T10:56:20Z"
merge_commit: "926d48d3e3be929096f5c90853de3f48847f9cc6"
head: "feature/96-build-review-page-once"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/104"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: null
release_runs: []
---

# PR #104: [#96] Build the spec review page once, just before each push

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-24T10:24:13Z, https://github.com/tmathura/claude-runway/pull/104

## Problem

The spec review page (`review.html` in a ticket's planning folder) was built after every commit and every review round that changed the folder's Markdown. Each build has its own commit. Nobody reads a page in an unpushed commit, so in a local loop of several rounds only the last build was of use.

## Change

- **One page step, just before each push.** It runs at the start of `workflow-manual` Step 8 and in step 6 of the PR review loop. The builds after Step 6 and after each round of Step 7 are gone.
- **The trigger comes from git.** The page is built when the folder has none, or when its Markdown differs from the snapshot that the page records. A resume gets the same answer. A page written by hand is left alone; one rule in `REFERENCE.md` says how to tell.
- **"What moved" starts at the last pushed page.** The step puts that page back in the folder before it builds. `build.py` and the `spec-review-page` skill did not change.
- **`workflow-pr` stops a push with a stale page.** It only checks, and builds nothing.
- **A resume puts back a page that a cut-off page step left,** so that the worktree is clean.
- **Constitution 1.2.2 (wording):** a page built from the spec folder must match the folder's Markdown at each push of the branch. Before, it had to be rebuilt "in the same change", which can mean the commit.
- `docs/development.md` gives the same rule in steps 8 and 9, "Bug fixes" and "Keeping the spec current".

Not a release: no file of the mod changed.

## Testing

Run by Claude on Windows, on the last commit:

- `npm run build`, `npm test` (355 tests, 345 passed, 10 skipped, none failed) and `npm run check-version` passed.
- `claude plugin validate plugins/runway` and `claude plugin test plugins/runway` (33 tests) passed.
- The page step in a scratch repo, with the command text from `REFERENCE.md` and the real `build.py`: three Markdown commits before the first push gave one build; a commit with only code gave no build; a build that was cut off and a page that was deleted were built again, with the last pushed page as the previous page.
- The freshness command on nested, upper-case, added and deleted Markdown files, and on a `-wip`, an unknown and an empty snapshot.
- The commands that put a page back on a resume, in 11 states of the file, its staged copy and `HEAD`.

CI runs the build, the tests and the version check on Windows and Linux.

Not checked: a real ticket with a planning folder has not gone through the new step yet. The scratch runs used short scripts that follow the text, not the skills themselves. This PR has no planning folder, so its own pushes build no page.

## Plan comparison

Codex, Copilot and Claude each wrote a plan.

- **All three agree:** run the page step at the start of `workflow-manual` Step 8 and in PR review loop step 6, remove the builds in Steps 6 and 7, decide from the snapshot that the page records and a `git diff` of the folder's Markdown, start "What moved" at the last pushed page, change the constitution line (1.2.2), and keep the skip rule of #63 and the end rule of #61.
- **Check in `workflow-pr` (Codex, Claude):** taken. It only checks that the page step has nothing left to do, and stops the push if it has. Copilot has no such check, but without it a direct call of `workflow-pr` could push a stale page.
- **A new option in `build.py` for the start of "What moved" (Codex), or a new input of the page skill (Copilot):** not taken. The step puts the last pushed page back in the folder before it builds, and the skill then finds it as its previous page.
- **A page build that was cut off (Claude):** an uncommitted page with the skill's marker is built again, from the last pushed page as for each other build.
- **Tests:** none of the plans adds a test on the workflow text. The git commands of the step are tried in a scratch repo.
- **Plan review, taken:** "What moved" also starts at the pushed page when the local page was deleted; `workflow-pr` does not commit a page that a cut-off page step left; a failed fetch stops the step; `npm test` runs too.
- **Plan review, rejected:**
  - Copilot: the constitution change needs a MAJOR version. MAJOR is for a principle that is removed or changes meaning. This line is a rule under Governance, not a principle, and the page still has to match the spec in the same ticket.
  - Copilot: a new test is needed. The rule is text that Claude follows, and it adds no code to run. #61 and #63 changed the same rules with no test.
  - Codex: a marked page that is not committed can be work of the owner. The page says "do not edit by hand", and the build overwrites a generated page today too.
  - Codex: a leftover `.tmp` file of a cut-off build blocks the step. An untracked file that the ticket did not create stops the run today too.
  - Codex: an update of the PR body through `workflow-pr` while a bot still reviews can push. The pushed head always has a current page, so such a call has nothing to push.
  - Codex: a snapshot such as `HEAD` makes a stale page look current. The skill always writes a commit hash.
- **Plan review round 2, taken:** the page is deleted only when git shows that no page was pushed, and a restore that fails stops the step (Codex); the last pushed page is put back also after a cut-off build (Copilot).
- **Plan review round 2, rejected (all Codex):**
  - A page that the old rule built can compare with a page that was never pushed. No open branch has such a page.
  - The pushed page can have an unknown snapshot. The skill writes the hash of a commit of the branch, and the branch is never force-pushed.
  - A hand-written page that was pushed and then removed comes back. The page skill then stops and asks, and nothing is lost.
  - The snapshot is read before the page skill checks for links. The command prints only the value of one meta tag.

Plan review: 2 rounds, Codex needs-attention, Copilot needs-attention; exit: no finding changed a requirement or a contract

## Review rounds

Review round (`code-review`, Codex, Copilot): 5 rounds, last result: `code-review` 1 finding (fixed), Codex needs-attention (1 fixed, 1 rejected), Copilot approve. The loop ended because no finding of the last round changed a requirement or a contract. Rejected findings:

- Codex: a round that every reviewer approves leaves no commit, so a resume before the first push can run Step 7 again: `main` does the same without this branch, and the issue does not ask to change it.
- Codex: a resume can clear a merge conflict between a generated page and a hand-written page from `main`: a planning folder belongs to one ticket, so `main` has no copy of its page before that ticket merges.

PR review: 1 round. Copilot: no findings. CodeRabbit: not available (review limit reached). Rejected findings: none.

## State

Nothing is left open. The next ticket with a planning folder is the first real use of the page step.

Closes #96

***

**Comment** by `coderabbitai[bot]`, 2026-12-24T10:24:22Z, https://github.com/tmathura/claude-runway/pull/104#issuecomment-8029654538

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- This is an auto-generated comment: rate limited by coderabbit.ai -->

> [!WARNING]
> ## Review limit reached
> 
> You've used all free OSS reviews for now. Wait for the free limit to reset to keep reviewing this public repository.
> 
> **Next included review available in 19 minutes.**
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
> - **Run ID**: `6438cb30-bd9e-49b0-8b6c-a68c72325bd0`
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
> Reviewing files that changed from the base of the PR and between 19bf52e9dd505b6d41032bca033a538a4055a07b and e66f103c9455f63276f7867c79c00c99aa9e9f24.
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
> * `.claude/skills/workflow-common/REFERENCE.md`
> * `.claude/skills/workflow-manual/SKILL.md`
> * `.claude/skills/workflow-pr/SKILL.md`
> * `.specify/memory/constitution.md`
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



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=104)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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

**Review (COMMENTED, on commit `e66f103c9455f63276f7867c79c00c99aa9e9f24`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-24T10:27:15Z, https://github.com/tmathura/claude-runway/pull/104#pullrequestreview-6494779372

<!-- ccr-overview-v2 -->

### 🟢 Approval recommended

No active review issues are reported for the changes moving spec review page generation to pre-push.

**No open issues** 🎉

<details>
<summary><strong>What changed in this PR</strong></summary>

Addresses #96 by moving spec review page generation to just before each push, avoiding redundant local builds while keeping pushed pages current. No mod files change.

**Changes:**
- Moves page generation to pre-push steps and restores interrupted page work on resume.
- Uses git-based freshness checks and the last pushed page as the “What moved” baseline.
- Blocks stale-page pushes and aligns workflow documentation and constitution wording.

| File | Description |
| ---- | ----------- |
| `docs/​development.md` | Documents pre-push page generation. |
| `.specify/​memory/​constitution.md` | Requires freshness at each push; bumps version to 1.2.2. |
| `.claude/​skills/​workflow-pr/​SKILL.md` | Blocks pushes with unfinished page work. |
| `.claude/​skills/​workflow-manual/​SKILL.md` | Moves generation to Step 8 and adds resume cleanup. |
| `.claude/​skills/​workflow-common/​REFERENCE.md` | Defines freshness checks, pre-push builds and baseline restoration. |
</details>

<sub>Review effort: Balanced</sub>
