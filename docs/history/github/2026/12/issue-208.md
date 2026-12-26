---
kind: "issue"
number: 208
title: "Keep the Node types at the minimum Node version"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-26T18:07:30Z"
closed_at: "2026-12-26T18:13:40Z"
url: "https://github.com/tmathura/claude-runway/issues/208"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
---

# Issue #208: Keep the Node types at the minimum Node version

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-26T18:07:30Z, https://github.com/tmathura/claude-runway/issues/208

## Problem

The mod and its scripts support Node 22.18 and later (`engines` in `package.json`), and CI runs on Node 22 only. But `@types/node` is at 26.6.12, so the type check accepts an API that Node 22 does not have. Such code passes the check and can fail for a person on Node 22.

It was at version 26 from the first commit of the band (#1). PR #55 raised it to 26.6.12 on 2026-12-26. That merge was a mistake: the check before it looked at the package only, not at the minimum Node version.

## Expected behaviour

The Node types have the same major version as the minimum Node version, so the type check fails when code uses an API that is new in a later major version.

## Solution requirements

- Set `@types/node` to the newest 22.x version (22.20.8 on 2026-12-26), in `package.json` and `package-lock.json`.
- Do not change `engines`, CI or the version of the mod.
- Do not add a Dependabot ignore rule. A PR for a new major version of `@types/node` is closed by hand, with a comment that links to #207, until the owner has decided there.

## Acceptance criteria

- [ ] `npm ls @types/node` shows a 22.x version.
- [ ] The type check and all tests pass with it.
- [ ] No other dependency changes, except `undici-types`, which `@types/node` brings.

## Plan comparison

Codex and Copilot CLI each wrote a plan from the task alone, before they saw Claude's plan.

- **Agreed:** change only `package.json` and `package-lock.json`, with `npm install` and a range that stays in 22.x; leave `engines`, CI and Dependabot as they are; prove it with the build, the tests and the version check.
- **Different:** Codex also asks for a test run on exactly Node 22.18.0, because the 22.x types can hold an API that came after 22.18. Not taken: CI runs on the newest Node 22 today, and this ticket does not change that. It is a known limit.
- **Added by the plan review:** a clean `npm ci`, `npm ls @types/node` and a look at the diff before the commit.

Plan review: 1 round, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

***

**Comment** by `tmathura`, 2026-12-26T18:09:33Z, https://github.com/tmathura/claude-runway/issues/208#issuecomment-8099837934

Plan review round 1 (2026-12-26): Codex needs-attention, 1 finding; Copilot CLI needs-attention, 2 findings

fixed: Codex, Copilot CLI: the plan had no clean `npm ci`, no `npm ls @types/node` and no check of the diff. The plan has them now.

rejected: Copilot CLI: `npm install -D @types/node@^22` can leave the range `^22` in `package.json`: wrong: the command wrote `^22.20.8`

loop ended: no finding changed a requirement or a contract
