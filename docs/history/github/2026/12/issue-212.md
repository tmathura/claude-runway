---
kind: "issue"
number: 212
title: "Show how much the next message writes again after a model change"
state: "open"
state_reason: null
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-26T19:35:54Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/212"
headings: ["Problem","Expected behaviour","Solution requirements","Tests that change on purpose","Acceptance criteria"]
---

# Issue #212: Show how much the next message writes again after a model change

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-26T19:35:54Z, https://github.com/tmathura/claude-runway/issues/212

## Problem

After `/model`, the band shows `cache: model changed` and nothing more (`cachePart`, `plugins/runway/hooks/lib/cache.ts`). A cold cache does show the size: `cache cold · 289k to rewrite`. Both cases have the same result: the next message writes the whole context again. So the person sees the size of the cost in one case and not in the other, although `facts.tokens` is there in both.

[token-weather-usage](https://github.com/augiefra/claude-mods) shows the size in both cases.

## Expected behaviour

After a model change, the part shows the tokens that the next message writes again, for example `cache: model changed · 412k to rewrite`.

## Solution requirements

- Use the same text and the same function for the size as the cold state.
- With no token count, or a count of zero, show the text of today.
- The part stays yellow. Going back to the model before still finds its cache while that cache is warm.
- When the cache is past its life and the model changed too, decide in the plan which of the two states shows. Today it is the model change.
- Show tokens only, no dollars. A price table in the mod would get old with each new model.
- Update the states in the mod's README.

## Tests that change on purpose

In `tests/cache.test.ts`, because the text gets the size: "another model than the one that wrote the cache warns" and the model change in "the states that warn are one run in their colour".

## Acceptance criteria

- [ ] With 412,000 tokens in the context, a model change shows `412k to rewrite` in the `cache` part.
- [ ] Going back to the model before removes the text.
- [ ] With no token count, the part shows `cache: model changed` only.
- [ ] The band is still one row at 80 columns.
- [ ] `node --test` tests cover these cases.
- [ ] The change is a release, with its `CHANGELOG.md` entry.
