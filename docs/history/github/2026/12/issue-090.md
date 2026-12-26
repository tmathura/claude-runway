---
kind: "issue"
number: 90
title: "Build the spec review page as Markdown that GitHub shows"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-23T20:19:01Z"
closed_at: "2026-12-26T04:10:09Z"
url: "https://github.com/tmathura/claude-runway/issues/90"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
---

# Issue #90: Build the spec review page as Markdown that GitHub shows

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-23T20:19:01Z, https://github.com/tmathura/claude-runway/issues/90

## Problem

The page skill writes `review.html` (`.claude/skills/spec-review-page/SKILL.md:16-19`). GitHub shows an HTML file as source text, so a reader must download it or check out the branch. The page also loads a script and fonts from the network.

The open #203 of copilot-plugin-cc asks for the same. Another repo with a similar workflow builds its page this way.

## Expected behaviour

The skill writes `review.md`, which GitHub shows with its headings, tables, diagrams and collapsed parts.

## Solution requirements

- Planning: Claude plan mode. No mod file changes, so this is not a release.
- Line numbers here are at commit `434fa2a`. Earlier tickets can move the text, so find it by its section.
- Same sections, word budget and writing rules. Diagrams are `mermaid` blocks, and collapsed parts use `<details>`. Delete `template.html`.
- The author writes `[[cite file:line]]`. The build checks the file and the line, and writes a link that opens that line on GitHub.
- The build sends the page to GitHub's renderer (`gh api markdown`) before it writes, and fails when a citation is not a link. Without a login it writes nothing. It takes `gh` only from absolute folders on the PATH.
- Keep the guards: refuse a folder that is or holds a link, never overwrite a file that the skill did not write, and write in one step.
- Drop `--out`. Refuse a content file inside the planning folder. Print the success line after the write, and have the page step check it with the exit code.
- **The page is Markdown itself.** Leave `review.md` out of each rule that reacts to the Markdown files of the folder: the trigger of the page step (`.claude/skills/workflow-common/REFERENCE.md:240`), the files of the Step 6 commit (`.claude/skills/workflow-manual/SKILL.md:190-198`), and the skill's own source list and status check. Otherwise each page commit starts a new page.
- When the commit of the last page no longer exists, leave out "What moved" and say why.
- An old `review.html` with the marker is the first baseline. The pages of merged bug folders are history: leave them.
- Change the page's name in the skip rule of #63, in the hook and in `docs/development.md`.
- Tests use no network (`docs/conventions.md:47`): use a fake `gh`. This ticket changes `tests/spec-review-page.test.mjs` on purpose.
- The constitution calls the builder a copy from copilot-plugin-cc (`.specify/memory/constitution.md:57-60`). Correct that sentence if it is no longer true.

## Acceptance criteria

- [ ] A page built for a real folder shows correctly on GitHub, and its citations open the cited lines.
- [ ] The build fails on a citation whose file or line does not exist.
- [ ] A page commit does not start another page.
- [ ] Tests cover the renderer check, the guards and the missing baseline.
- [ ] `npm run build`, `npm test` and `npm run check-version` pass.

Depends on #63 and #68


## Plan comparison

Copilot CLI wrote a plan from the issue text alone. The plan of Codex is missing: its account hit the usage limit on 2026-12-25.

- **Both agree:** the builder checks the citations first, sends the exact text to `gh api markdown`, checks that each citation is a link, and only then replaces a page with the marker; `review.md` is left out of each rule that looks at the Markdown of the folder; an old `review.html` is the first baseline; no "What moved" when its commit does not exist; `template.html` and `--out` go away; a fake `gh` in the tests; the constitution sentence is corrected.
- **Different:** Copilot CLI writes links with the address of the repo and a commit. The plan writes links that are relative to the page, because the page and its sources are in the same folder of the same commit, also on `main` after the merge.
- **Taken from Copilot CLI:** `workflow-commit` and `.gitattributes` in the list of files.

Plan review: 1 round, Codex not available (usage limit), Copilot CLI approve; exit: every reviewer approves
