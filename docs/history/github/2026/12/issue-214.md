---
kind: "issue"
number: 214
title: "Show where the 7-day limit ends at the present pace"
state: "open"
state_reason: null
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-26T19:36:02Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/214"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria"]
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
