---
kind: "issue"
number: 214
title: "Show where the 7-day limit ends at the present pace"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-26T19:36:02Z"
closed_at: "2026-12-27T02:07:33Z"
url: "https://github.com/tmathura/claude-runway/issues/214"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
---

# Issue #214: Show where the 7-day limit ends at the present pace

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-26T19:36:02Z, https://github.com/tmathura/claude-runway/issues/214

## Problem

The `7d` part says something about the pace only when the limit ends before its reset (`ends in`). At any other time the reader must compare the bar with the clock to see how much of the week is spare.

Both mods that we looked at give a figure for a calm week too: [token-weather-usage](https://github.com/augiefra/claude-mods) shows `→ 64% Mon`, and [claude-deck](https://github.com/nvr0x5/claude-deck) shows `~45% at reset`.

## Expected behaviour

When the week ends below 100% at the average pace, the `7d` part shows the share that it reaches at the reset, for example `7d ▰▰▱▱▱▱▱▱ 26% 5d ~91% at reset`.

## Solution requirements

- Use the average pace since the start of the window, as `averageEnd` in `plugins/runway/hooks/lib/limits.ts` does. Keep no new readings.
- The part shows this figure or `ends in`, never both.
- The figure starts at the same time as the 7-day forecast.
- The figure is dim. It never changes the colour of the part.
- Say in the plan what a narrow row does. The figure must not push out another part that fits today.
- Say in the plan whether the `5h` part gets the figure too. Start with `7d` only.
- Update the mod's README and `docs/configuration.md`. Credit the idea in `NOTICE`.

## Acceptance criteria

- [ ] Halfway through the week with 30% used, the part shows `~60% at reset`.
- [ ] A week that ends before the reset at its pace shows `ends in` and not this figure.
- [ ] Before the forecast starts, and with no reset time, the figure does not show.
- [ ] At a width where all parts fit today, no part goes away because of the figure.
- [ ] `node --test` tests cover these cases.
- [ ] The change is a minor release, with its `CHANGELOG.md` entry.

Depends on #213

## Plan comparison

Codex, Copilot CLI and Claude each planned this from the issue text alone.

- **Same in all three:** the share used divided by the share of the window that has passed, from the start of the 7-day forecast (one full day and 15%), dim, never next to `ends in`, only in the `7d` part. No new reading. Version 0.11.0 (minor).
- **A narrow row:** Copilot CLI takes the figure out first and then drops parts. Claude shows it only when every part fits with it. Codex first fits the parts as today, then adds the figure when there is room left. Taken: the rule of Codex, because the figure can never change which parts show, and a narrow band with room left still gets it.
- **Taken from both:** the credit goes in both `NOTICE` files, and a hooks test looks at the dim text on each surface.
- **Dropped:** the figure as a normal text of the part. It pushes out other parts.
- **Added by the plan review:** a fast pace before the forecast starts shows neither text, as today. For an end at the very moment of the reset, the rounding decides; no code is added for it.

Analyze: clean after 3 passes; left: none

Plan review: 1 round, Codex needs-attention, Copilot CLI approve; exit: no finding changed a requirement or a contract

Spec: .specify/specs/214-show-share-at-reset/

***

**Comment** by `tmathura`, 2026-12-27T01:51:35Z, https://github.com/tmathura/claude-runway/issues/214#issuecomment-8109094992

Plan review round 1 (2026-12-27): Codex needs-attention, 2 findings; Copilot CLI approve

fixed: Codex: the scenario for `ends in` asked for it at every pace that ends the limit before the reset, also before the forecast starts. It names now only a pace for which the band shows `ends in` today, and a fast pace before the start is an edge case with a test.

fixed: Codex: the spec promised that neither text shows for an end exactly at the reset, but the rounding of numbers can give another answer. The spec does not promise it any more: this is one moment, the figure would say `~99% at reset`, and the two texts never show together. A shared comparison was not added.
