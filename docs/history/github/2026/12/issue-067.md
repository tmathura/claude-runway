---
kind: "issue"
number: 67
title: "Keep the reviewers in one list, with one file per reviewer"
state: "open"
state_reason: null
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-23T20:17:53Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/67"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria"]
---

# Issue #67: Keep the reviewers in one list, with one file per reviewer

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-23T20:17:53Z, https://github.com/tmathura/claude-runway/issues/67

## Problem

Codex and Copilot are named in many places as the tools that a step runs: `.claude/skills/workflow-common/REFERENCE.md:302-350`, `.claude/skills/workflow-manual/SKILL.md:36-37`, `.claude/skills/workflow-manual/SKILL.md:125`, `.claude/skills/workflow-auto/SKILL.md:43-45`, `.claude/skills/workflow-auto/SKILL.md:223-224` and `docs/development.md:49-55`. To add, change or remove a reviewer you must find them all. Nothing says how to remove one. A foreground review that hits the Bash limit of 600000 ms (`.claude/skills/workflow-common/REFERENCE.md:330-331`) has no recovery rule, so a second review could start beside the first. The bot table names only the "previously missed" list of a Copilot review body (`.claude/skills/workflow-common/REFERENCE.md:466`), so other findings there can be missed.

copilot-plugin-cc did this in its #188. Its open #185 asks for the body findings.

## Expected behaviour

One "Reviewers" section in `REFERENCE.md` is the only list. It has a table of local reviewers (Codex, Copilot CLI) and a table of online reviewers (Copilot on GitHub, CodeRabbit). Each has its own file in `.claude/skills/workflow-common/reviewers/`.

## Solution requirements

- Planning: Claude plan mode. No mod file changes, so this is not a release.
- Line numbers here are at commit `434fa2a`. Earlier tickets can move the text, so find it by its section.
- Codex and the Copilot CLI stay the local reviewers. This ticket changes the structure, not who reviews.
- Each row gives the reviewer, its record name, its file, and what `workflow-auto` does when it is missing.
- Use four record names from the start: `Codex`, `Copilot CLI`, `Copilot (GitHub)`, `CodeRabbit`. The collector does not read the name, so old entries still work.
- A local file has: readiness check and fix, calls for each kind of review, background call, wait and recover, verdict words, skip records, and "Outside this file" (each script, test and doc that names it).
- An online file has: request, wait and retry, skip records, how to read its review, when nothing is left, and "Outside this file".
- The loop files say "each local reviewer" or "each online reviewer". Request, wait and read are the first three steps of the PR review loop. Update every pointer to a step number, also in the export steps.
- Recovery: read the job with the companion's `status`, `status <id> --wait` and `result`, and do not start the review again. Check first that the job survives the limit, and write the result in the PR.
- `copilot-github.md` says what counts as a finding in a review body: a "Previously missed" item, a defect sentence under "Needs a closer look", an item in an "open issues" list. A file named only in the summary table or under "Files not reviewed" is no finding.
- Keep this repo's thread query with 100 reviews, 100 threads and paging (`.claude/skills/workflow-common/REFERENCE.md:498-509`). The one in copilot-plugin-cc reads less.
- Add the steps to add and to remove a reviewer, and a "Removed reviewers" list (empty).
- Carry over the text of #59 if it has landed. The constitution keeps "bot reviewer".
- Update the hook of #64 and the index of #65.

## Acceptance criteria

- [ ] The two tables, the four files, and the add and remove steps exist.
- [ ] A test checks that each row has a file, each file has a row, and the sections are there.
- [ ] A search in the PR shows no reviewer named as the tool a step runs, outside the list, its files and the scripts.
- [ ] Each local file has the recovery steps.
- [ ] The thread query still pages.
- [ ] `npm run build`, `npm test` and `npm run check-version` pass.

Depends on #66
