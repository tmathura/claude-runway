---
kind: "issue"
number: 78
title: "Record the reviewer and the outcome of every review finding"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-23T20:18:27Z"
closed_at: "2026-12-25T20:58:35Z"
url: "https://github.com/tmathura/claude-runway/issues/78"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
---

# Issue #78: Record the reviewer and the outcome of every review finding

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-23T20:18:27Z, https://github.com/tmathura/claude-runway/issues/78

## Problem

A round commit records only rejected findings, with a free reason (`.claude/skills/workflow-common/REFERENCE.md:417-421`). A fixed finding names no reviewer. A wrong finding reads the same as a true one that is out of scope. A round with nothing to fix makes no commit, so its verdicts are lost. After the squash only the PR body reaches `main`, so a fixed finding leaves no trace there.

One entry in another form also fails every later round: `collect-rejected.mjs` exits 1 (`.claude/skills/workflow-common/collect-rejected.mjs:51-63`), and commits are never amended.

The open #180 and #179 of copilot-plugin-cc ask for this.

## Expected behaviour

Each round's record gives each reviewer's verdict, each finding, and how it ended, in one short fixed form. A malformed entry is named, and the round goes on.

## Solution requirements

- Planning: Claude plan mode. No mod file changes, so this is not a release.
- Line numbers here are at commit `434fa2a`. Earlier tickets can move the text, so find it by its section.
- First line of the body: `Code review round <k> (<date>, head <short sha>): <reviewer> <verdict>[, <n> findings]; ...`. The names come from the tables of #67. `code-review` and `docs check` are names too.
- One line for each finding: `fixed: <name>: <finding>`, `rejected: <name>: <finding>: <class>: <reason>`, `repeat: <name>: <finding>: same reason as round <n>`, or `not applied: <name>: <finding>: <why>`. The classes are `wrong`, `out of scope`, `by design`, `rare case`, `wording only` and `other`.
- Every round commits its record, PR review loop rounds too, with `--allow-empty` when nothing changed. "Stop the loop" writes the record first.
- A verdict that cannot be read is `verdict unknown`, never `approve`.
- After a `not applied:` line, the next round reviews the whole branch. An owner's choice that comes back with no new evidence is not asked again.
- The PR body's **Review rounds** gives, for each round, the verdicts and the count of fixed and rejected findings, and the last bot review that closed the loop. The rejected findings stay as today.
- **Plan comparison** in the PR body also names each option that was dropped after planning.
- The collector reads the old and the new form. It prints every entry, names a malformed one on stderr, and exits 3, which is no failure. `workflow-auto` lists it under "To verify". Keep its filter on the commit subject.
- This ticket changes existing tests on purpose: the ones in `tests/collect-rejected.test.mjs` for a malformed entry (`:86-133`).
- Keep the form short. A script that counts findings per reviewer (copilot-plugin-cc #182) and a `review-rounds.md` file (the main part of its #181) are left out on purpose: the PR body and the issue keep what is needed here.

## Acceptance criteria

- [ ] A round commit has the first line and one line for each finding, fixed ones too.
- [ ] A round that fixes nothing still commits its record.
- [ ] The PR body gives the verdicts and counts of each round.
- [ ] A malformed entry gives exit 3 with the full list. A git failure still gives exit 2. Old entries are still read. Each has a test.
- [ ] `npm run build`, `npm test` and `npm run check-version` pass.

Depends on #67


**Scope change, 2026-12-25:** a PR review round that changes no file makes no commit. Its record goes in the PR body only. An empty commit there would need one more push after the last clean review, which starts CI and every online review again. The code review rounds commit every record, as written above.

## Plan comparison

Codex and Copilot CLI each wrote a plan from the issue text alone.

- **All agree:** one form for each round; every round of the code review commits it, also an empty one; the PR body gives the verdicts and the counts of each round; the collector prints the whole list, names a malformed entry and ends with exit 3; a git failure stays exit 2; old entries can still be read; the tests for a malformed entry change on purpose.
- **Different:** what a PR review round does when it changes no file. Copilot CLI commits and pushes an empty commit. Codex keeps an empty commit on this machine and does not push it. The plan writes the record of that round in the PR body and makes no commit. A pushed commit would start every online review and CI again, and a commit that is not pushed makes the branch differ from the PR just before the merge.
- **Taken from Codex:** a count that an old round did not record is written as unknown.
- **Only in Claude's plan:** an entry ends at the next entry too, so the new form needs no blank line between entries.

Changed by the plan review:

- The lines of a record are not wrapped by `workflow-commit`, so the first line stays one line (Codex).
- After a round with an unknown verdict, the next round reviews the whole branch, because an empty round commit would leave nothing to review (Codex).
- An open `not applied:` line stays in **State** only, so that an old one does not start a new round (Codex).
- The collector also names a `fixed:`, `repeat:` or `not applied:` entry with a list mark or an indent (Copilot CLI).

Rejected:

- Codex, Copilot CLI: a PR review round that changes no file must make an empty commit too: each PR would then get one more push after its last clean review, which starts CI and every online review again. The squash drops that commit, and the PR body, which stays on `main`, has the same record. The owner left such choices to the recommendation. The scope line in this issue names it.

Plan review: 1 round, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract
