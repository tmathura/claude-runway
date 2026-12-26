---
kind: "issue"
number: 91
title: "Colour the changed diagram boxes and add alert boxes to the spec review page"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-23T20:19:03Z"
closed_at: "2026-12-26T04:27:24Z"
url: "https://github.com/tmathura/claude-runway/issues/91"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
---

# Issue #91: Colour the changed diagram boxes and add alert boxes to the spec review page

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-23T20:19:03Z, https://github.com/tmathura/claude-runway/issues/91

## Problem

Once the page is Markdown (#90), each diagram box looks the same, and the main point looks like the rest of the text. The reader must read each caption to see what is new, removed or changed.

The open #204 of copilot-plugin-cc asks for the same. This ticket is optional.

## Expected behaviour

A box that a change adds, removes or changes has a fixed colour. One or two alert boxes show what matters most.

## Solution requirements

- Planning: Claude plan mode. No mod file changes, so this is not a release.
- Line numbers here are at commit `434fa2a`. Earlier tickets can move the text, so find it by its section.
- In a `flowchart`: removed `fill:#ffebe9,stroke:#cf222e,color:#1f2328`, new `fill:#dafbe1,stroke:#1a7f37,color:#1f2328`, changed `fill:#fff8c5,stroke:#9a6700,color:#1f2328`. Use `,` between the parts, never `;`. No colours in a `sequenceDiagram`.
- The words still say what changed. The colour never replaces them.
- At most two alert boxes: `WARNING` or `CAUTION` above "What breaks", `IMPORTANT` for the one decision, `NOTE` when nothing changes for users, `TIP` for where to start.
- Say how to write one: the marker alone on the first line, `>` on each next line, only at the top level of a section.
- The build cannot check boxes or colours. Say that the owner looks at the page on GitHub.
- Change "note boxes" in the rule "No review controls" (`.claude/skills/spec-review-page/SKILL.md:30`) to "note fields for the reviewer".

## Acceptance criteria

- [ ] The skill lists the three colours, and when and how to use each alert box.
- [ ] A page with both shows correctly on GitHub in the light and the dark theme.
- [ ] The skill says what the build cannot check, and who checks it.
- [ ] `npm run build`, `npm test` and `npm run check-version` pass.

Depends on #90


## Plan comparison

Copilot CLI wrote a plan from the issue text alone. The plan of Codex is missing: its account hit the usage limit on 2026-12-25.

- **Both agree:** only the skill text changes; the exact colours for a removed, a new and a changed box; the words still say what changed; no colours in a `sequenceDiagram`; the limit, the use and the form of the alert boxes; the text says what the build cannot check; "note boxes" becomes "note fields for the reviewer"; the owner looks at the page in both themes.
- **Different:** nothing in the approach.
- **Added by the plan:** a row in the test of the skill text, and one sample that goes through GitHub's renderer.

Changed by the plan review:

- The test checks each colour line in its exact form and each rule for the alert boxes (Copilot CLI).

Rejected:

- Copilot CLI: the skill still builds HTML: this ticket starts only after #90 is merged.

Plan review: 1 round, Codex not available (usage limit), Copilot CLI needs-attention; exit: no finding changed a requirement or a contract
