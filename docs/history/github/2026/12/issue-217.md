---
kind: "issue"
number: 217
title: "Say what to do when the cache is cold and the context is large"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-26T19:36:12Z"
closed_at: "2026-12-27T02:38:02Z"
url: "https://github.com/tmathura/claude-runway/issues/217"
headings: ["Problem","Expected behaviour","Solution requirements","Tests that change on purpose","Acceptance criteria","Plan comparison"]
---

# Issue #217: Say what to do when the cache is cold and the context is large

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-26T19:36:12Z, https://github.com/tmathura/claude-runway/issues/217

## Problem

`cache cold · 289k to rewrite` says what the next message costs, but not what the person can do about it. New users do not know that a new session avoids that cost.

[token-weather-usage](https://github.com/augiefra/claude-mods) adds a short hint to the cold state: `/compact` from 100k tokens, and a new thread from 300k. Its reason: after a pause, a compaction must also read the whole context again at full price, and a new thread does not.

## Expected behaviour

When the cache is cold and the context is large, the `cache` part ends with a short hint, for example `cache cold · 289k to rewrite · /compact`.

## Solution requirements

- Decide in the plan which hint is right at which size, and check the reason above first. Do not copy the two sizes without that check.
- A small context gets no hint.
- The hint is dim, and it is the first text to go when the row is narrow. It must not push out another part.
- The mod only shows text. It never runs a command.
- Update the states in the mod's README. Credit the idea in `NOTICE`.

## Tests that change on purpose

In `tests/cache.test.ts`, when 289,000 tokens get a hint: "a lapsed cache is cold and says what the next message writes again" and the cold cache in "the states that warn are one run in their colour".

## Acceptance criteria

- [ ] A cold cache with a large context shows the hint that the plan sets for that size.
- [ ] A cold cache with a small context, and a warm cache, show no hint.
- [ ] On a row that is too narrow for the hint, the hint goes and every part of today stays.
- [ ] `node --test` tests cover both sides of each size.
- [ ] The change is a release, with its `CHANGELOG.md` entry.

## Plan comparison

Codex, Copilot CLI and Claude each planned this. The two reviewers saw the issue text and the code of #214 only.

- **Same in all three:** the hint is an extra text of the cold state, as the share at the reset of #214. It is dim, starts at 100,000 tokens, and shows only when the row has room. No hint for a small context, an unknown size or a warm cache. Version 0.12.0 (minor).
- **Which hint:** Copilot CLI: `/compact` from 100,000 and `new thread` from 300,000 tokens. Codex: `new session` for all sizes, because `/compact` reads the whole conversation too. Claude read the Claude Code docs: with a cold cache, `/compact` reads the whole history again at full price, and `/clear` costs nothing. Taken: one hint, `new task? /clear`. It names the command, and asks first, because `/clear` leaves the conversation behind.
- **Two extra texts in one row:** all three add the share at the reset first and the hint last. Taken: each text on its own, from the end of the drop order, whatever the urgency of the parts.
- **Dropped:** the second size of 300,000 tokens. The docs name no size at which the advice changes.

Analyze: clean after 3 passes; left: none

Plan review: 1 round, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

Spec: .specify/specs/217-hint-for-cold-cache/

***

**Comment** by `tmathura`, 2026-12-27T02:27:14Z, https://github.com/tmathura/claude-runway/issues/217#issuecomment-8109794262

Plan review round 1 (2026-12-27): Codex needs-attention, 2 findings; Copilot CLI needs-attention, 2 findings

fixed: Copilot CLI: the size of 100,000 tokens was explained as half of a window of 200,000 tokens, but it holds for each window. The research says now that the cost follows the number of tokens, and not the share of the window. The size itself did not change.

rejected: Codex: after a compaction and an answer that brings no count, the hint can use the count from before: rare case: the hint uses the same count that the part shows as `to rewrite`. The band shows that count today, and the hint adds no new wrong figure.

rejected: Codex: when the read of the model fails after a change of the model, the hint can show: rare case: the part says `cache cold` then, as today. The advice is right there too, because the new model has no cache of the conversation.

rejected: Copilot CLI: 99,999 and 100,000 tokens both show as `100k`, with and without the hint: by design: a limit has to be somewhere, and the spec names this case. One token of difference is one draw of the band.
