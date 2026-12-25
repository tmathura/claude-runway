---
kind: "pull"
number: 149
title: "[#127] Find more written forms of a secret in the sensitive-text check"
state: "merged"
draft: false
labels: []
author: "tmathura"
created_at: "2026-12-25T15:19:09Z"
closed_at: "2026-12-25T17:18:25Z"
merged_at: "2026-12-25T17:18:25Z"
merge_commit: "fc5d5a01fe5a2a53db7919c7ca57cbd251bc2e01"
head: "bugfix/127-find-left-out-secret-forms"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/149"
headings: ["Problem","Change","Testing","Plan comparison","Review rounds","State"]
version_set: null
release_runs: []
---

# PR #149: [#127] Find more written forms of a secret in the sensitive-text check

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-25T15:19:09Z, https://github.com/tmathura/claude-runway/pull/149

## Problem

The sensitive-text check (`scripts/history.mjs`) missed some written forms of a secret. The reviews of #122 found them. Such a secret would go into the history with no warning, and git keeps it for good.

## Change

Each new form uses the same test for a random value as before, so prose and names in code stay no find.

| Form | Now |
| --- | --- |
| `&`, `*` or `$` inside a value | Found. `&name=`, `&name;` and a hex number after a mark still end the value. In quotes, short parts between `&` and `*` are also read as one, but not when they are mostly words or short codes (`RS256&ES256`). |
| `:=` and `=>` | Found |
| A type before the sign (`token: string = <value>`) | Found. Before a value in quotes any type name counts, with a space before the `=`, but not a label such as `commit` or `request_id`. Before another value only `string` and `str` count. |
| The next line of a YAML text block | Found, when it starts with a space and is no key itself. A comment can stand after the sign of the block, and up to 10 empty lines before the first line. |
| `Basic` header in Latin-1 | Found, with the letters of Latin-1. With its other signs, three plain words of `node_modules` read as a login. |
| Home folder path with a small `users` | Found after a drive (`c:\users\<name>`, `/mnt/c/users/<name>`, `/c/users/<name>`) |
| Quotes inside brackets, and square brackets | Found. The text of a Markdown link (`[<hash>](address)`, `[<hash>][name]`) stays no find. |
| Spaces, or an end tag, before a closing mark | Found, for up to 6 marks with up to 20 spaces before each. `token > <hash>` and `<b>token</b> <hash>` stay no find. |

Left out, each with a comment in the code that says why:

- `/users/<name>` with no drive. It is the usual form of a web address.
- A value in the query of a link after a key name. An id there looks the same. A query field that has a key name itself was found before.
- An unquoted value that has only short parts between its marks. As one, code such as `a*b*c*d` would be a find.

The pattern for key names is now built from named parts, because one line would be too long to read. No mod file changes, so this is not a release.

## Testing

- On the last commit, exit 0: `npm run build`, `npm test` (480 tests, 470 pass, 0 fail, 10 skipped), `npm run check-version`, `claude plugin validate plugins/runway` and `claude plugin test plugins/runway` (33 pass).
- New tests have texts that are found, with the exact text after the redaction, and next to them code, prose, paths and links that are no find. The time test has new repeated parts for each new form.
- **Comparison with `main`:** 990 files of the repo and `node_modules`, and 583 files of public plugins: no new find and no lost find. In about 62,000 random texts with a find on `main`, none lost it.
- **Trial export** with the last commit in a throwaway clone: exit 0, and no new find.

Not checked: other forms than the ones in the issue. Known to be missed still: a password in quotes that is mostly words or short codes (`"Summer2&Horse9"`), short parts between `$` in quotes, a type in parentheses, a letter before the quote (`b"<value>"`), `/d/users/<name>`, a value in backticks inside brackets, and escaped quotes inside brackets. Known rare false finds: a log field with a space before its `=` (`invalid token: session = "<hash>"`), and a list of short names such as `iOS17` in quotes.

## Plan comparison

Blind plans by Codex and Copilot CLI, before they saw Claude's plan.

- **Agree:** keep the test for a random value for each new form; `:=`, a type before the sign, YAML text blocks, Latin-1, brackets and spaces before a closing mark are found, each with a limit; `/users/<name>` in a web path and `trace_id=<hash>` stay no find; a test with a find and one with common code or prose for each form; a comparison on the repo and `node_modules`; repeated texts for the time test.
- **Differ:** Codex finds `=>` only after a name in quotes, and `&` and `*` only in quotes. Claude also finds them with no quotes, because the test for a random value sorts out arrow functions and expressions. A prototype gave no new find on 3,430 files.
- **Differ:** Copilot CLI looks at the query of a link after a key name. Claude leaves it out: a field with a key name in the query is found today already, and any other one can be an id.
- **Differ:** Copilot CLI makes a pattern of its own for each form, and a bug folder. Claude keeps one pattern, built from named parts, and the issue asks for Claude plan mode.
- **Taken from them:** a value in quotes is also judged with its `&` and `*` joined, and a small `users` counts after a WSL drive too (Codex).
- **From the plan review:** a mark before a hex number ends the value, a line that is itself a key is no value of a YAML text block, and printable Latin-1 signs count, not only letters (Codex). The signs of a YAML text block can come in both orders, and a comment names the limits for marks and spaces (Copilot CLI).

Plan review: 1 round, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

## Review rounds

Review round (`code-review`, Codex, Copilot CLI): 4 rounds, last result `code-review` 1 finding (its first half fixed, its second half rejected), Codex 1 finding (fixed), Copilot CLI approve. The loop ended because no finding of round 4 changed a requirement or a contract. Rejected findings:

- code-review: a field with a space before its equals sign, such as user = and an id in quotes, is a find: code with a type has the same form
- code-review: a value with a letter before its quote, as in Python (b"..."), is missed: the issue does not name this form, and main misses it too
- Codex: a commit hash alone in square brackets that a reference elsewhere makes a link is a find: main finds the same hash after the name with no brackets, and the issue asks for the brackets
- Codex: a random part between two marks is missed when a path follows the last mark: main misses it too, and a slash is what marks a path
- Codex: after an empty YAML text block, a next key in quotes with a space and a hash in it is a find: a key like that is too rare for a rule of its own
- Codex: a link text with brackets inside it is a value: to look past the first closing bracket would hide a value that has a link after it on the line
- Copilot CLI: a whole link in quotes is a find: main finds it too
- Copilot CLI: a web address that starts with /c/users is read as a home folder: it is the form of Git Bash that the plan asks for, and no web address with it is known
- code-review: a quoted value whose parts all look like short codes is missed: such a list and such a password have the same form, and a false find stops the export
- code-review: a quoted list with a name such as iOS17 is a find: the check judges by form, as for the values that main finds
- code-review: a value after a tag with attributes and a space before its end is missed: main misses it too, and the issue names a space after the key name
- code-review: a value directly after an end tag is missed: main misses it too, and there is no sign between the two
- code-review: a small users folder on drive d in Git Bash is missed: a single letter is most often a part of a web address, and main misses it too
- Codex: a quoted value with only short parts between dollar signs is missed: in quotes a dollar sign starts the name of a variable in code, and the plan joins only & and *
- Codex: a type in parentheses or with a comma hides a value: the issue does not name these forms, and main misses them too
- Copilot CLI: a query field with a name of more than 40 characters is read as a value: a try with 16 such texts gives the same result as main

PR review: 2 rounds. Round 1 (Copilot (GitHub), CodeRabbit): 4 findings, all fixed. Round 2: Copilot (GitHub) no finding; CodeRabbit: not available (rate limited).

Rejected in the local review of these fixes:

- Copilot CLI: with four separators before a second home folder the name stays in the text: a try with one to six separators gives the same find as `main` in each path that `main` finds

## State

The missed forms above stay open as known limits.

Closes #127

***

**Comment** by `coderabbitai[bot]`, 2026-12-25T15:19:19Z, https://github.com/tmathura/claude-runway/pull/149#issuecomment-8069719792

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<strong>Merge Risk:</strong> <strong><picture><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/risk-normal-16.svg" width="16" height="16" align="absmiddle" alt=""></picture> Moderate</strong> · up to <code>cac23</code>

<!-- final_review_risk_start -->
<!-- final_review_risk_label
**Merge Risk:** **🟡 Moderate** · up to `cac23`
-->
<!-- final_review_risk_coverage:{"sourceCommitId":"cac2320541341e1354dd39224c8b3d7368cc91c3","coveredCommitId":"cac2320541341e1354dd39224c8b3d7368cc91c3","kind":"reviewed"} -->

The expanded history checks still miss two supported secret formats, and overlapping home paths can expose a username previously redacted. These specific export-protection gaps should be fixed or explicitly accepted before merge; the supplied tests do not cover them.
<!-- final_review_risk_end -->
<!-- walkthrough_start -->

<details>
<summary><strong>Walkthrough</strong></summary>
<dl>
<dd>
<br>

The sensitive-text check now recognizes additional secret formats, including typed and YAML values, bracketed or marked values, and Latin-1 Basic credentials. It also limits small-`users` home-path matches to drive-qualified paths. Tests cover detections, exclusions, and long-text inputs.

**Changes: Sensitive-text detection**

|Layer / File(s)|Summary|
|:---|:---|
|**Recognize additional sensitive-value forms** <br> `scripts/history.mjs`, `tests/history.test.mjs`|The check now uses reusable patterns for key names, separators, typed assignments, YAML blocks, and quoted or unquoted values. It evaluates marked and segmented values, with exclusions for link and code-like text. Tests cover detections, exclusions, and long-text inputs.|
|**Check Latin-1 Basic credentials** <br> `scripts/history.mjs`, `tests/history.test.mjs`|Basic credential validation uses UTF-8 when valid and otherwise decodes Latin-1. Tests cover selected Latin-1 credentials and invalid byte sequences.|
|**Match drive-qualified home paths** <br> `scripts/history.mjs`, `tests/history.test.mjs`|Small-`users` home-path matches now require a drive-qualified path. Tests cover drive-style paths and non-drive exclusions.|

<!-- change_assessment_start -->








**Estimated code review effort:** 3 (Moderate) | ~25 minutes

<!-- change_assessment_commit:"cac2320541341e1354dd39224c8b3d7368cc91c3" -->
<!-- change_assessment_priority:{"version":1,"urgency":"p2","manual":false} -->
**Change:** Feature
<!-- change_assessment_end -->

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
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Title check | The title "[`#127`] Find more written forms of a secret in the sensitive-text check" matches the main change. The PR widens the sensitive-text check in scripts/history.mjs to find more written forms of … |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Linked Issues check | Details from the previous assessment are unavailable. |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Out of Scope Changes check | Details from the previous assessment are unavailable. |
| ![Passed](https://storage.googleapis.com/coderabbit_public_assets/pre-merge-checks-passed.svg)&nbsp;Description Check | Check skipped - CodeRabbit’s high-level summary is enabled. |

<details>
<summary><strong>Full details: Title check</strong></summary>
<dl>
<dd>
<br>

**Explanation**

The title "[`#127`] Find more written forms of a secret in the sensitive-text check" matches the main change. The PR widens the sensitive-text check in scripts/history.mjs to find more written forms of secrets, which is the purpose of linked issue `#127`. The title names the feature area and the goal. It does not list every form, which is acceptable for a title. The title is 70 characters, so it is slightly long but still readable.

</dd>
</dl>
</details>

</dd>
</dl>
</details>

<!-- pre_merge_checks_walkthrough_end -->
<!-- tips_start -->



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=149)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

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


<!-- [left out: 10728 characters of encoded text] -->

<!-- internal state end -->

***

**Review (COMMENTED, on commit `cac2320541341e1354dd39224c8b3d7368cc91c3`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-25T15:24:22Z, https://github.com/tmathura/claude-runway/pull/149#pullrequestreview-6508701625

<!-- ccr-overview-v2 -->

### 🟡 Changes recommended

The HTML-entity exception incorrectly suppresses detection of semicolon-terminated credentials containing `*` or `$` and must be restricted to `&amp;`.

<details open>
<summary><strong>1 open issue</strong></summary>

- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/high-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/high-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/high-v2-light.png" alt="High severity" width="62" height="18" align="texttop"></picture> [Entity exception hides semicolon-terminated tokens after * and $](https://github.com/tmathura/claude-runway/pull/149#discussion_r5055771141) · New
</details>

<details>
<summary><strong>What changed in this PR</strong></summary>

Expands the history exporter’s sensitive-text check to detect more secret formats while preserving exclusions for ordinary code and prose.

**Changes:**
- Adds detection for more value delimiters, typed assignments, YAML blocks, Latin-1 credentials and home paths.
- Organizes patterns into named parts and documents intentional limits.
- Adds detection, redaction, false-positive and performance tests.

| File | Description |
| ---- | ----------- |
| `tests/​history.test.mjs` | Tests new formats, exclusions, redaction and repeated inputs. |
| `scripts/​history.mjs` | Extends secret and private-path detection with bounded patterns. |
</details>

<sub>Review effort: Balanced</sub>

***

**Review (COMMENTED, on commit `cac2320541341e1354dd39224c8b3d7368cc91c3`)** by `coderabbitai[bot]`, 2026-12-25T15:27:20Z, https://github.com/tmathura/claude-runway/pull/149#pullrequestreview-6508726717

<!-- coderabbit-ai-generated:v1 -->

<!-- actionable-findings-layout:v1 -->

## Review comments

#### Inline Comments

<dl><dd>

<details>
<summary>&nbsp;&nbsp;<sub><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-finding-badges-v1/compact-v1/major-dark.svg" /><source media="(prefers-color-scheme: light)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-finding-badges-v1/compact-v1/major.svg" /><img width="36" height="16" alt="Major" src="https://storage.googleapis.com/coderabbit_public_assets/review-finding-badges-v1/compact-v1/major.svg" /></picture></sub> · 2</summary>

<dl><dd>

<ol>
<li>Apply the query-field exclusion only after <code>&amp;</code>.<!-- actionable-inline:62b97ed56e0b442c9f16b10498028f894ec83dbb5701b4e2c5da48bd2c5d087d --></li>
<li>Allow empty lines before the first content line of a YAML text block.<!-- actionable-inline:1de18bb2579897915c87c7ca7126164789e2240bf861b1aac164eee9e4c9d6a4 --></li>
</ol>

</dd></dl>

</details>

<details>
<summary>&nbsp;&nbsp;<sub><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-finding-badges-v1/compact-v1/minor-dark.svg" /><source media="(prefers-color-scheme: light)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-finding-badges-v1/compact-v1/minor.svg" /><img width="37" height="16" alt="Minor" src="https://storage.googleapis.com/coderabbit_public_assets/review-finding-badges-v1/compact-v1/minor.svg" /></picture></sub> · 1</summary>

<dl><dd>

<ol>
<li>Preserve overlapping home-path matches.<!-- actionable-inline:d72b88f7f123e3e66a441f5be131d8e09f5acc66368daa767cbaa569eba7f7fd --></li>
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
- **Run ID**: `de0d8463-1a27-4161-a68e-18064c7423db`

</dd>
</dl>
</details>

<details>
<summary><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/git-commit-horizontal-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/git-commit-horizontal.svg" width="16" height="16" align="absmiddle" alt=""></picture> Commits</summary>
<dl>
<dd>
<br>

Reviewing files that changed from the base of the PR and between 3e7034b97168f0e192fa215b9218cb9f109442d6 and cac2320541341e1354dd39224c8b3d7368cc91c3.

</dd>
</dl>
</details>

<details>
<summary><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/file-plus-corner.svg" width="16" height="16" align="absmiddle" alt=""></picture> Files selected for processing: 2</summary>
<dl>
<dd>
<br>

* `scripts/history.mjs`
* `tests/history.test.mjs`

</dd>
</dl>
</details>

**Included review availability:** This review used your included allowance. Your plan provides up to 1 included review per hour; 0 remain after this review.

</dd>
</dl>
</details>
</h6>

<!-- This is an auto-generated comment by CodeRabbit for review status -->

<!-- coderabbit-review-publication v1 publication=66e69fea-476e-4fd2-b6ee-78ba5847186c attempt=1eab1cf9-54a2-4756-91e1-0691fb5e9194 batch=1/1 -->

***

**Review (COMMENTED, on commit `fa9c103486c21d31e823dd370bde79de00856d39`)** by `tmathura`, 2026-12-25T15:38:40Z, https://github.com/tmathura/claude-runway/pull/149#pullrequestreview-6508824373

_(empty)_

***

**Review (COMMENTED, on commit `fa9c103486c21d31e823dd370bde79de00856d39`)** by `tmathura`, 2026-12-25T15:38:43Z, https://github.com/tmathura/claude-runway/pull/149#pullrequestreview-6508824718

_(empty)_

***

**Review (COMMENTED, on commit `fa9c103486c21d31e823dd370bde79de00856d39`)** by `tmathura`, 2026-12-25T15:38:45Z, https://github.com/tmathura/claude-runway/pull/149#pullrequestreview-6508825071

_(empty)_

***

**Review (COMMENTED, on commit `fa9c103486c21d31e823dd370bde79de00856d39`)** by `tmathura`, 2026-12-25T15:38:48Z, https://github.com/tmathura/claude-runway/pull/149#pullrequestreview-6508825428

_(empty)_

***

**Review (COMMENTED, on commit `fa9c103486c21d31e823dd370bde79de00856d39`)** by `coderabbitai[bot]`, 2026-12-25T15:39:45Z, https://github.com/tmathura/claude-runway/pull/149#pullrequestreview-6508833815

_(empty)_

***

**Review (COMMENTED, on commit `fa9c103486c21d31e823dd370bde79de00856d39`)** by `copilot-pull-request-reviewer[bot]`, 2026-12-25T15:43:04Z, https://github.com/tmathura/claude-runway/pull/149#pullrequestreview-6508855380

<!-- ccr-overview-v2 -->

### 🟢 Approval recommended

No active review issues are reported for the expanded sensitive-text detection.

**No open issues** 🎉

<details>
<summary><strong>1 resolved since last review</strong></summary>

- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/high-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/high-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/high-v2-light.png" alt="High severity" width="62" height="18" align="texttop"></picture> [Entity exception hides semicolon-terminated tokens after * and $](https://github.com/tmathura/claude-runway/pull/149#discussion_r5055771141)
</details>

<sub>Review effort: Balanced</sub>

***

**Review thread on `scripts/history.mjs` (resolved, outdated)** by `copilot-pull-request-reviewer`, 2026-12-25T15:24:21Z, https://github.com/tmathura/claude-runway/pull/149#discussion_r5055771141

The HTML-entity exception also applies after `*` and `$`, so `[removed: password or key value];` and `[removed: password or key value];` produce no find, although both are detected without the semicolon. The exception stops matching before the mark, leaving a prefix too short to qualify. Restrict the entity exception to `&` so semicolon-terminated credentials remain detectable.

***

**Reply in the thread** by `tmathura`, 2026-12-25T15:38:40Z, https://github.com/tmathura/claude-runway/pull/149#discussion_r5055829049

Fixed in fa9c103486c21d31e823dd370bde79de00856d39: the guard for an entity holds only after `&`. Tests cover a value with `*` and `$` that ends with a semicolon.

***

**Review thread on `scripts/history.mjs` (resolved, outdated)** by `coderabbitai`, 2026-12-25T15:27:20Z, https://github.com/tmathura/claude-runway/pull/149#discussion_r5055783610

<!-- coderabbit-ai-generated:v1 -->

**<picture><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/major-16.svg" width="16" height="16" align="absmiddle" alt=""></picture> Major** · **Security & Privacy** · **<picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/shield-plus-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/shield-plus.svg" width="16" height="16" align="absmiddle" alt=""></picture> Detected with Advanced Tier** · **Quick win**

<!-- cr-reachability -->

**Sensitive Data Exposure**

**Reachability:** External  
**Exploitability:** Moderate  
**CWE:** [CWE-200](https://cwe.mitre.org/data/definitions/200.html) — Exposure of Sensitive Information to an Unauthorized Actor

**Allow empty lines before the first content line of a YAML text block.**

With `password: |`, one empty line, and an indented random value, the value is not flagged. YAML allows blank lines before the first content line of a literal block, so the value is a real secret. The export then copies it into the history file. The `password or key value` rules do not start a value at `|`, and no other rule matches a value without a known prefix.

`TEXT_BLOCK` requires indentation directly after the first newline (`\r?\n[ \t]{1,100}`). With the blank line present, the pattern fails. Without the blank line, the same value matches and is checked by `looksRandom`.

Allow up to 100 blank lines before the indented line. The cap matches the other limits in this file. A block with more than 100 blank lines before its content remains unflagged.

<details>
<summary>Proposed fix</summary>
<dl>
<dd>
<br>

```diff
--- "a/scripts/history.mjs"
+++ "b/scripts/history.mjs"
@@ -146,7 +146,7 @@
 const TYPE = `\\??:[ \\t]{0,20}(?:${QUOTED_TYPE}|(?:string|str)${UNION})[ \\t]{0,20}=(?![=>])`;
 // The start of a text block in YAML, down to its first line. A comment can stand after the sign. After an empty block
 // that line is the next key.
-const TEXT_BLOCK = /:[ \t]{0,20}[|>](?:[+-]\d?|\d[+-]?)?[ \t]{0,20}(?:(?<=[ \t])#[^\r\n]{0,200})?\r?\n[ \t]{1,100}(?![ \t]|\S*[ \t]{0,20}:(?:\s|$))/.source;
+const TEXT_BLOCK = /:[ \t]{0,20}[|>](?:[+-]\d?|\d[+-]?)?[ \t]{0,20}(?:(?<=[ \t])#[^\r\n]{0,200})?\r?\n(?:[ \t]*\r?\n){0,100}[ \t]{1,100}(?![ \t]|\S*[ \t]{0,20}:(?:\s|$))/.source;
 // The `>` of a tag (`<token>`) is a sign too, but not a `>` after a space with no `<` before the name (`if (token > x)`),
 // and not the end of an end tag after the name (`<b>token</b> x`).
 const TAG_END = `(?<=[^ \\t]>|<[\\w.:-]{1,60}[ \\t]{1,20}>)(?<!</(?!\\w{0,9}${KEY_NAME}>)[a-z]\\w{0,9}>)`;
```
</dd>
</dl>
</details>

Add a test for `password: |`, one empty line, and a random value with no prefix. Keep the no-find case for an empty block followed by a key at column 0.

<!-- fingerprinting:phantom:medusa:mongoose55 -->

<!-- cr-indicator-types:potential_issue -->

<!-- cr-comment:v1:3e13636c076a103994af078d -->

<!-- This is an auto-generated comment by CodeRabbit -->

***

**Reply in the thread** by `tmathura`, 2026-12-25T15:38:43Z, https://github.com/tmathura/claude-runway/pull/149#discussion_r5055829196

Fixed in fa9c103486c21d31e823dd370bde79de00856d39: up to 10 empty lines can stand before the first line. An empty block followed by the next key stays no find. Both have tests.

***

**Reply in the thread** by `coderabbitai`, 2026-12-25T15:39:45Z, https://github.com/tmathura/claude-runway/pull/149#discussion_r5055833458

<!-- coderabbit-ai-generated:v1 -->

<details>
<summary>Analysis chain</summary>
<dl>
<dd>
<br>

Script executed:

```shell
#!/bin/bash
printf '%s\n' '--- Revision ---'
git rev-parse HEAD
if git cat-file -e fa9c103486c21d31e823dd370bde79de00856d39^{commit} 2>/dev/null; then
  if git merge-base --is-ancestor fa9c103486c21d31e823dd370bde79de00856d39 HEAD; then
    echo 'Reported fix commit is an ancestor of HEAD.'
  else
    echo 'Reported fix commit is not an ancestor of HEAD.'
  fi
else
  echo 'Reported fix commit is not available locally.'
fi
printf '%s\n' '--- YAML block implementation ---'
rg -n -C 3 'const TEXT_BLOCK|const SIGN =' scripts/history.mjs
printf '%s\n' '--- Test outline ---'
ast-grep outline tests/history.test.mjs --items all --match 'sensitive|secret|yaml|YAML' 2>&1 | head -100
printf '%s\n' '--- YAML-related test cases ---'
rg -n -i -C 5 'empty (line|block)|blank line|yaml|text block' tests/history.test.mjs | head -280
```

Length of output: 3600

---

Script executed:

```shell
#!/bin/bash
printf '%s\n' '--- YAML block regression cases ---'
cat -n tests/history.test.mjs | sed -n '3110,3195p'
printf '%s\n' '--- Assertion helpers ---'
rg -n -C 4 'const (assertReplaced|NONE|VALUE|PASS|TOK)\b|function assertReplaced\b' tests/history.test.mjs | head -180
```

Length of output: 7957

---

</dd>
</dl>
</details>

`@tmathura` The pattern now accepts up to 10 empty lines, and the tests cover the empty-block case.

The finding requested a limit of 100. `TEXT_BLOCK` still misses a value after 11–100 empty lines, so I’m not marking the finding as addressed.

---

<!-- This is an auto-generated comment: tweet message by coderabbit.ai -->

If you found this review helpful, would you consider giving us a shout-out on [X](https://twitter.com/intent/tweet?related=CodeRabbitAI&text=YAML%20secrets%20can%20hide%20behind%20blank%20lines%20in%20block%20scalars.%20%40coderabbitai%20caught%20the%20leak%20and%20suggested%20a%20focused%20fix%20with%20regression%20tests%E2%80%94try%20it%20for%20sharper%20code%20reviews%20%F0%9F%94%90&url=https%3A%2F%2Fgithub.com%2Ftmathura%2Fclaude-runway%2Fpull%2F149%23discussion_r5055783610)?

Thank you for using CodeRabbit!

<!-- end of auto-generated comment: tweet message by coderabbit.ai -->

<sub><i>You are interacting with an AI system.</i></sub>

<!-- This is an auto-generated reply by CodeRabbit -->

***

**Review thread on `scripts/history.mjs` (resolved, outdated)** by `coderabbitai`, 2026-12-25T15:27:20Z, https://github.com/tmathura/claude-runway/pull/149#discussion_r5055783618

<!-- coderabbit-ai-generated:v1 -->

**<picture><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/major-16.svg" width="16" height="16" align="absmiddle" alt=""></picture> Major** · **Security & Privacy** · **<picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/shield-plus-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/shield-plus.svg" width="16" height="16" align="absmiddle" alt=""></picture> Detected with Advanced Tier** · **Quick win**

**Apply the query-field exclusion only after `&`.**

For `[removed: password or key value]`, the `[\w.-]{1,40}=` guard rejects `*`. The remaining prefix has only six characters, so `UNQUOTED` cannot match. The same failure occurs with `$`; removing the final `=` makes the value match.

Plain `token` has no fallback in the earlier assignment rule, so export leaves this newly supported secret form unreported and unredacted. Main also missed these inputs; this is incomplete new support rather than a regression.

Restrict the query-field guard to `&`, preserve the exclusion for `&trace_id=...`, and add padded `*` and `$` test cases.

<!-- fingerprinting:phantom:medusa:wombat61 -->

<!-- cr-indicator-types:potential_issue -->

<!-- cr-comment:v1:6cbd5606ad2cf7e3e17739aa -->

<!-- This is an auto-generated comment by CodeRabbit -->

✅ Addressed in commit fa9c103

***

**Reply in the thread** by `tmathura`, 2026-12-25T15:38:45Z, https://github.com/tmathura/claude-runway/pull/149#discussion_r5055829315

Fixed in fa9c103486c21d31e823dd370bde79de00856d39: the guard for the next query field holds only after `&`. Tests cover a value with `*` and `$` that ends with `=`.

***

**Review thread on `scripts/history.mjs` line 319 (resolved)** by `coderabbitai`, 2026-12-25T15:27:20Z, https://github.com/tmathura/claude-runway/pull/149#discussion_r5055783623

<!-- coderabbit-ai-generated:v1 -->

**<picture><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/amber-16.svg" width="16" height="16" align="absmiddle" alt=""></picture> Minor** · **Security & Privacy** · **<picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/shield-plus-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/shield-plus.svg" width="16" height="16" align="absmiddle" alt=""></picture> Detected with Advanced Tier** · **Quick win**

**Preserve overlapping home-path matches.**

For `c:/users/[removed: home folder path]`, the previous pattern matches `[removed: home folder path]`. The new pattern instead matches `[removed: home folder path]`, and the search resumes after that match without checking the overlapping legacy path.

Consequently, redaction changes from `c:/users/[removed: home folder path]` to `[removed: home folder path]/janedoe`, exposing a previously redacted name. The same failure occurs with `Users` instead of `home`.

Scan the alternatives independently, or allow overlapping home-path searches before merging finds. Add regression tests to preserve existing redactions alongside lowercase-users detection.

<!-- coderabbit-security-generated-presentation -->
<details>
<summary><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/wrench-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/wrench.svg" width="16" height="16" align="absmiddle" alt=""></picture> Tools</summary>
<dl>
<dd>
<br>

<details>
<summary>ast-grep (0.51.4)</summary>
<dl>
<dd>
<br>

[warning] 318-318: Detects non-literal values in regular expressions
Context: new RegExp(`(?<![\\w.])(?:${DRIVE}${SLASH}(?:Users|home)|${SMALL_USERS})${SLASH}[^\\\\/\\s"'\`<>:|*?()[\\]{},;]+`, "g")
Note: [CWE-1333] Inefficient Regular Expression Complexity (ReDoS via non-literal RegExp).

(detect-non-literal-regexp)

</dd>
</dl>
</details>

</dd>
</dl>
</details>

<!-- fingerprinting:phantom:medusa:wombat61 -->

<!-- cr-indicator-types:potential_issue -->

<!-- cr-comment:v1:90c421609dbbfaa3665a18b5 -->

<!-- This is an auto-generated comment by CodeRabbit -->

✅ Confirmed as addressed by @tmathura

***

**Reply in the thread** by `tmathura`, 2026-12-25T15:38:48Z, https://github.com/tmathura/claude-runway/pull/149#discussion_r5055829519

Fixed in fa9c103486c21d31e823dd370bde79de00856d39: a small `users` directly before a second home folder starts no find, so the earlier find stays. Tests cover four such paths, and 62,000 random texts lost no find.
