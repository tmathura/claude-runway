---
kind: "issue"
number: 212
title: "Show how much the next message writes again after a model change"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-26T19:35:54Z"
closed_at: "2026-12-27T01:36:28Z"
url: "https://github.com/tmathura/claude-runway/issues/212"
headings: ["Problem","Expected behaviour","Solution requirements","Tests that change on purpose","Acceptance criteria","Plan comparison"]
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

## Plan comparison

Codex, Copilot CLI and Claude each planned this from the issue text alone.

- **Same in all three:** the size text is built once in `cachePart`, and the cold state and the model change both use it. With no count, or zero, the text of before stays. The part stays yellow. Version 0.10.0 (minor).
- **A changed model with a cache past its life:** Codex and Copilot CLI keep the model change first, as on `main`. Claude wanted the cold state first, because going back does not help then. Taken: the model change first. The size is the same in both, and the issue does not ask for another order.
- **How the text is shared:** Copilot CLI wants a small function, Codex a constant. Taken: a constant, because both states are in the same function.
- **Taken from both:** a test in `tests/layout.test.ts` that the whole text fits in one row at 80 columns.
- **Dropped:** a read of the band in a real session before the release (Codex): decision record 0020.
- **Added by the plan review:** the size follows the count of the `ctx` part. A band with less room than the text drops the part, as it does for the cold state.

Analyze: clean after 4 passes; left: none

Plan review: 1 round, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

Spec: .specify/specs/212-show-rewrite-after-model-change/

***

**Comment** by `tmathura`, 2026-12-27T01:26:58Z, https://github.com/tmathura/claude-runway/issues/212#issuecomment-8108637246

Plan review round 1 (2026-12-27): Codex needs-attention, 2 findings; Copilot CLI needs-attention, 1 finding

fixed: Codex: the spec did not say which count shows when a reading has none. It says now: the count that the `ctx` part shows, so the last known one stays, as in the cold state.

fixed: Codex: in a band with less room than the text, the part can go although no other part warns. The spec accepts this now, as the cold state has the same limit.

rejected: Copilot CLI: the cold state must win over the changed model: by design: the cost is the same, the text is true in both cases, and a person who goes back to the model before sees `cache cold` at once, before a message costs anything.
