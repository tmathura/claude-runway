---
kind: "issue"
number: 207
title: "Decide in April 2027 whether to raise the minimum Node version"
state: "open"
state_reason: null
labels: ["enhancement","question"]
author: "tmathura"
created_at: "2026-12-26T18:07:26Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/207"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria"]
---

# Issue #207: Decide in April 2027 whether to raise the minimum Node version

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-26T18:07:26Z, https://github.com/tmathura/claude-runway/issues/207

**Do not start before April 2027.** This issue stays open until then. The `question` label keeps `workflow-auto` from taking it. Only the owner removes that label.

## Problem

The repo supports Node 22.18 and later (`engines` in `package.json`), and CI runs on Node 22. Node 22 gets no more fixes after 2027-04-30 ([release schedule](https://github.com/nodejs/Release#release-schedule)). After that date, the minimum version is one that Node no longer supports.

On 2026-12-26, a higher minimum had no gain that we know of, and it would drop people on Node 22 and 24. So the minimum stays for now, and `@types/node` stays at 22 with it. With newer types, the type check would accept an API that Node 22 does not have.

Dependabot offers a new major version of `@types/node` from time to time. Until this issue is decided, close each such PR with a comment that links here. Updates to a newer 22.x version are fine.

## Expected behaviour

In April 2027, the owner decides whether to raise the minimum Node version, and to which version. The minimum, the types, CI and the docs then name the same version.

## Solution requirements

- Read the release schedule again. On 2026-12-26 it gave these end dates: Node 24 on 2028-04-30, and Node 26 on 2029-04-30.
- Check what people would lose, and whether the mod or its scripts gain from a newer version. Node 24 is the first candidate, because it drops fewer people than Node 26.
- If the minimum goes up, change these together: `engines` in `package.json`, `@types/node`, `node-version` in `.github/workflows/pull-request-ci.yml`, and each doc that names Node 22, such as "Commands" in `.claude/skills/workflow-common/REFERENCE.md`. Search the repo for other places that name it.
- Decide the planning mode and the release level then.
- If the minimum stays, write the reason in a comment and close this issue as not planned.

## Acceptance criteria

- [ ] The owner's decision, with its reason, is in a comment on this issue.
- [ ] If the minimum goes up: `engines`, `@types/node`, CI and the docs name the same Node version.
- [ ] If the minimum goes up: the tests pass in CI on the new minimum version.
