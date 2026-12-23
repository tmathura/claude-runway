---
kind: "issue"
number: 85
title: "Allow a refactor that a change needs, and reuse code first"
state: "open"
state_reason: null
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-23T20:18:46Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/85"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria"]
---

# Issue #85: Allow a refactor that a change needs, and reuse code first

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-23T20:18:46Z, https://github.com/tmathura/claude-runway/issues/85

## Problem

Step 4 says "Make one change per ticket. Do not change things nobody asked for." (`.claude/skills/workflow-manual/SKILL.md:166`). A refactor that a feature needs can then be read as out of scope. No rule says to look for existing code before writing new code.

The open #202 of copilot-plugin-cc asks for the same. This ticket is optional.

## Expected behaviour

A feature or a fix may hold the refactor it needs. Existing code is used before new code is written.

## Solution requirements

- Planning: Claude plan mode. No mod file changes, so this is not a release.
- Line numbers here are at commit `434fa2a`. Earlier tickets can move the text, so find it by its section.
- A change holds one concern. A needed refactor moves or reshapes code for a new caller, and each present caller keeps its behaviour. The plan, spec or bug notes name it, with the callers and the reason. Any other refactor is its own ticket.
- Look for code that does the same thing first, and do not write a copy.
- Two limits stay: no code from other mods, and the files under `hooks/lib` stay pure.
- A copy that is on `main` already and that the change does not need is out of scope.
- `workflow-auto` lists a needed refactor under "To verify".
- Keep it to about 8 lines in all: the constitution (raise its version), `docs/conventions.md` and Step 4.

## Acceptance criteria

- [ ] The three files state the same rule.
- [ ] A needed refactor must be named in the planning text.
- [ ] `workflow-auto` lists it.
- [ ] `npm run build`, `npm test` and `npm run check-version` pass.
