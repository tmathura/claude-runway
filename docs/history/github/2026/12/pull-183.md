---
kind: "pull"
number: 183
title: "[#89] Deny risky commands in the settings"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-26T02:48:13Z"
closed_at: "2026-12-26T03:04:51Z"
merged_at: "2026-12-26T03:04:51Z"
merge_commit: "fff5bff6acbd4e94cbec05e6d518e44b112305e6"
head: "feature/89-refuse-risky-commands-in-settings"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/183"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: null
release_runs: []
---

# PR #183: [#89] Deny risky commands in the settings

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-26T02:48:13Z, https://github.com/tmathura/claude-runway/pull/183

## Problem

"Never force-push" and "managed files: do not edit them" were rules in text only. A long run with a summarized context could break them. The ruleset on GitHub protects `main`, but not a ticket branch or the managed files.

## Change

- **`.claude/settings.json`, `permissions.deny`:** a force-push, a push that names `main`, `git reset --hard`, `rm` with `-r`, `-R` or `--recursive`, `Remove-Item -Recurse`, all of them in the Bash and the PowerShell tool, and the Edit and Write tools on `.specify/templates/`, `.specify/scripts/`, `.specify/extensions/` and `.claude/skills/speckit-*/`, also in a worktree below the main checkout.
- **`permissions.allow`:** ten read-only `gh` calls (`pr`, `issue`, `run` and `release`, each with `view` and `list`, and `pr checks` and `pr diff`).
- **`workflow-auto`** never edits `.claude/settings.json`, except in a ticket whose issue asks for it.
- **`BUG-TRIAGE.md`** names the two git commands that remove a bug folder, because `rm -r` is refused.
- **`docs/development.md`, "Refused commands and edits"**, says what is refused, what is not caught, and that an upgrade of Spec Kit still works.

What the list does not catch: a bare `git push` while `main` is checked out and `git push --all` (the ruleset on GitHub refuses a push to `main`), `--force-with-lease=<ref>` with a value, another path of a program, `sh -c`, a script file, joined flags such as `rm -rfv`, a short name of `Remove-Item`, another option of git before `push` (`git -c`), the other managed files of Spec Kit, and a managed file in a checkout that is not below the folder of the session.

No mod file changes, so this is not a release.

## Testing

- `npm ci --include=dev`, `npm run build`, `npm test` (492 tests: 482 pass, 0 fail, 10 skipped), `npm run check-version`, `claude plugin validate plugins/runway` and `claude plugin test plugins/runway` (33 pass) ended with exit 0.
- Five trials with Claude Code itself, in a throwaway repo with a remote on the same disk:
  - Refused: `git push origin main`, also as `HEAD:main`, `HEAD:refs/heads/main`, with `git -C .`, after `&&`, and with `-u` and a later flag; `git push` with `--force`, `-f`, `+f`, `--force-with-lease` and `--mirror`; `git reset --hard`, also with `HEAD`, `-q` and `git -C .`; `rm -r` and `rm -rf`, also with the flag last and after `&&`; the same git commands and `Remove-Item -Recurse` in PowerShell; a flag or a branch in quotes.
  - Still ran: the first push of an export branch, `git push -u origin HEAD`, `git push origin --delete`, `git push origin feature/2-fix-main`, `git worktree remove --force`, `git branch -D`, `git checkout --theirs -- <file>`, `git clean -fd -- <folder>` and `rm -f -- <file>`; `git log` and `git commit` with "push to main" in the text.
  - The Edit tool and the Write tool: refused in each of the four managed folders, and done in `memory/`, `specs/` and `bugs/`, in the checkout and in a worktree below it.
- New tests check the deny list with the same commands, and that the allow list holds only the ten read-only calls.

Not checked: a full ticket run with the list on.

## Plan comparison

Copilot CLI wrote a plan from the issue text alone. The plan of Codex is missing: its account hit the usage limit on 2026-12-25.

- **Both agree:** narrow `deny` rules and no general rule for `git push` or `.specify/`; the exceptions of the workflow stay usable; a small `allow` list; one sentence in `workflow-auto`; the text in `docs/development.md`; the test; a trial in Claude Code with `git -C` and `&&`.
- **Different:** Copilot CLI lists `Write` rules next to `Edit` rules. The plan uses only `Edit` rules, because Claude Code does not read the path of a `Write` rule and applies `Edit` rules to the Write tool. The trial shows it.
- **Added by the plan:** `CLAUDE.md` names the list, because its "Shared settings" describes the file.

Changed by the plan review:

- The trial in Claude Code also tries the Edit and the Write tool in each managed folder and in the folders that stay editable, in a checkout and in a worktree below it (Copilot CLI).

Plan review: 1 round, Codex not available (usage limit), Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

## Review rounds

Review round (`code-review`, Copilot CLI): 1 round. The loop ended because no finding changed a requirement or a contract. Codex: not available (usage limit).
- Round 1: Copilot CLI needs-attention, 1 finding, code-review 7 findings, docs check approve; 6 fixed, 1 rejected.
- Rejected: Copilot CLI, code-review: a flag or a branch in quotes gets past the list: wrong: a trial with Claude Code refused each quoted form

PR review: 3 rounds, no finding is left. The last online review that closed the loop: Copilot (GitHub), on a1f0380. CodeRabbit: not available (skipped by the owner, out of credits).
- Round 1: Copilot (GitHub) needs-attention, 1 finding; 1 fixed, 0 rejected. Local round on the fix: Copilot CLI approve, code-review approve.
- Round 2: Copilot (GitHub) needs-attention, 1 finding; 1 fixed, 0 rejected. Local round on the fix: Copilot CLI approve, code-review approve.
- Round 3: Copilot (GitHub) approve; 0 fixed, 0 rejected.

## State

Nothing is left open.

Closes #89

***

**Comment** by `coderabbitai[bot]`, 2026-12-26T02:48:23Z, https://github.com/tmathura/claude-runway/pull/183#issuecomment-8082810865

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- This is an auto-generated comment: rate limited by coderabbit.ai -->

> [!WARNING]
> ## Review limit reached
> 
> You've used all free OSS reviews for now. Wait for the free limit to reset to keep reviewing this public repository.
> 
> **Next included review available in 31 minutes.**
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
> - **Run ID**: `55f09af3-7b5c-4ee2-9e2f-c5318055284d`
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
> Reviewing files that changed from the base of the PR and between 5869093bc5835a222221c24fd0c7bdd4056dfc4a and a1f0380a67e2ae7132028798b6426b133559df02.
> 
> </dd>
> </dl>
> </details>
> 
> <details>
> <summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner.svg" width="16" height="16" align="absmiddle" alt=""></picture> Files selected for processing: 6</strong></summary>
> <dl>
> <dd>
> <br>
> 
> * `.claude/settings.json`
> * `.claude/skills/workflow-auto/SKILL.md`
> * `.claude/skills/workflow-common/BUG-TRIAGE.md`
> * `CLAUDE.md`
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



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=183)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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

**Review (COMMENTED, on commit `9a4c39b690747cb86b57694c789b232357501543`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-26T02:51:14Z, https://github.com/tmathura/claude-runway/pull/183#pullrequestreview-6511964192

<!-- ccr-overview-v2 -->

### 🟡 Changes recommended

The test name misrepresents the behavior it checks and should be restored so test reports and name-based filtering identify it accurately.

<details open>
<summary><strong>1 open issue</strong></summary>

- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-light.png" alt="Low severity" width="62" height="18" align="texttop"></picture> [Restore the test name to match the behavior it checks](https://github.com/tmathura/claude-runway/pull/183#discussion_r5058463599) · New
</details>

<details>
<summary><strong>What changed in this PR</strong></summary>

Adds shared Claude Code safeguards for #89, protecting the repository workflow from accidental destructive commands and managed-file edits without changing the mod.

**Changes:**
- Adds targeted deny rules and ten read-only `gh` allowances.
- Documents restrictions, exceptions, and permitted cleanup commands.
- Adds permission checks and limits automated settings edits.

| File | Description |
| ---- | ----------- |
| `tests/​shared-settings.test.mjs` | Checks permission rules and workflow exceptions. |
| `docs/​development.md` | Documents restrictions, limitations, and upgrade compatibility. |
| `CLAUDE.md` | Summarizes shared safeguards. |
| `.claude/​skills/​workflow-common/​BUG-TRIAGE.md` | Documents permitted bug-folder cleanup commands. |
| `.claude/​skills/​workflow-auto/​SKILL.md` | Restricts automated settings edits. |
| `.claude/​settings.json` | Adds command and managed-file permission rules. |
</details>

<sub>Review effort: Balanced</sub>

***

**Review (COMMENTED, on commit `e428f0fb95447235cf2aca1215ae341d6358ba23`)** by `tmathura`, 2026-12-26T02:53:38Z, https://github.com/tmathura/claude-runway/pull/183#pullrequestreview-6511973360

_(empty)_

***

**Review (COMMENTED, on commit `e428f0fb95447235cf2aca1215ae341d6358ba23`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-26T02:57:46Z, https://github.com/tmathura/claude-runway/pull/183#pullrequestreview-6511989780

<!-- ccr-overview-v2 -->

### 🟡 Changes recommended

The deny rules miss Git’s destructive `--mirror` push forms in Bash and PowerShell, leaving remote branches vulnerable to forced updates and deletion.

<details open>
<summary><strong>1 open issue</strong></summary>

- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/high-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/high-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/high-v2-light.png" alt="High severity" width="62" height="18" align="texttop"></picture> [Block mirror pushes that can overwrite or delete remote refs](https://github.com/tmathura/claude-runway/pull/183#discussion_r5058486188) · New
</details>

<details>
<summary><strong>1 resolved since last review</strong></summary>

- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/low-v2-light.png" alt="Low severity" width="62" height="18" align="texttop"></picture> [Restore the test name to match the behavior it checks](https://github.com/tmathura/claude-runway/pull/183#discussion_r5058463599)
</details>

<sub>Review effort: Balanced</sub>

***

**Review (COMMENTED, on commit `a1f0380a67e2ae7132028798b6426b133559df02`)** by `tmathura`, 2026-12-26T03:01:24Z, https://github.com/tmathura/claude-runway/pull/183#pullrequestreview-6512004044

_(empty)_

***

**Review (COMMENTED, on commit `a1f0380a67e2ae7132028798b6426b133559df02`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-26T03:04:11Z, https://github.com/tmathura/claude-runway/pull/183#pullrequestreview-6512014962

<!-- ccr-overview-v2 -->

### 🟢 Approval recommended

No active review issues are recorded for the shared Claude Code permission guardrails change.

**No open issues** 🎉

<details>
<summary><strong>1 resolved since last review</strong></summary>

- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/high-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/high-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/high-v2-light.png" alt="High severity" width="62" height="18" align="texttop"></picture> [Block mirror pushes that can overwrite or delete remote refs](https://github.com/tmathura/claude-runway/pull/183#discussion_r5058486188)
</details>

<sub>Review effort: Balanced</sub>

***

**Review thread on `tests/shared-settings.test.mjs` (resolved, outdated)** by `copilot-pull-request-reviewer`, 2026-12-26T02:51:14Z, https://github.com/tmathura/claude-runway/pull/183#discussion_r5058463599

This test still checks when a subagent's result counts in `CLAUDE.md`; it does not exercise `workflow-auto` or overwriting `test.md`. Restore the original name so test reports and name-based filtering identify the behavior actually checked.

***

**Reply in the thread** by `tmathura`, 2026-12-26T02:53:38Z, https://github.com/tmathura/claude-runway/pull/183#discussion_r5058471760

Fixed. The old name is back; the change was a mistake.

***

**Review thread on `.claude/settings.json` line 6 (resolved)** by `copilot-pull-request-reviewer`, 2026-12-26T02:57:45Z, https://github.com/tmathura/claude-runway/pull/183#discussion_r5058486188

`git push --mirror origin` and `git push origin --mirror` match none of these rules in either tool. Git's `--mirror` force-updates existing remote refs and deletes refs missing locally, so it can overwrite ticket branches without an explicit `--force`. Add `--mirror` deny patterns for Bash and PowerShell, including `git -C`, and regression cases for these forms.

***

**Reply in the thread** by `tmathura`, 2026-12-26T03:01:24Z, https://github.com/tmathura/claude-runway/pull/183#discussion_r5058498679

Fixed. `--mirror` is refused in Bash and PowerShell, also with `git -C`. A trial with Claude Code refused each form.
