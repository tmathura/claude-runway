---
kind: "issue"
number: 217
title: "Say what to do when the cache is cold and the context is large"
state: "open"
state_reason: null
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-26T19:36:12Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/217"
headings: ["Problem","Expected behaviour","Solution requirements","Tests that change on purpose","Acceptance criteria"]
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
