---
kind: "issue"
number: 215
title: "Add an option to count only workdays in the 7-day pace"
state: "open"
state_reason: null
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-26T19:36:05Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/215"
headings: ["Problem","Expected behaviour","Solution requirements","Decision","Acceptance criteria"]
---

# Issue #215: Add an option to count only workdays in the 7-day pace

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-26T19:36:05Z, https://github.com/tmathura/claude-runway/issues/215

## Problem

The `7d` part compares the use with all 7 days of the week. For a person who uses Claude Code from Monday to Friday, a normal workday then looks too fast, and the part can warn about a limit that lasts the week.

[token-weather-usage](https://github.com/augiefra/claude-mods) has an option for this since 3.20.0. It is off by default.

## Expected behaviour

With the option on, the time in the pace of the 7-day limit counts Monday to Friday only. With the option off, the band is the same as today.

## Solution requirements

- Follow "Decision" below. The mod has no options today, so the spec gives the reason that Principle III asks for.
- Use `userConfig` in `plugin.json`, so that the option shows in `/config`. It is off by default.
- It changes the bar, `ends in` and any other figure from the 7-day pace. The time to the reset stays the real time.
- The days are those of the computer's time zone. Weeks with a change to or from summer time must work.
- An end that falls in a weekend moves to the next workday.
- The functions in `hooks/lib/` stay pure: the option is an argument.
- Update `docs/configuration.md`, which says that the mod has no options.

## Decision

The owner asked for the recommended answers on 2026-12-26. These are the answers:

- **Build it: yes, off by default.** A warning that is wrong each week teaches a person to ignore the colour. No figure tells the mod which days a person works, so it cannot find this out by itself. Two other tools have the same choice, and both count all days by default: token-weather-usage and [ccpool](https://github.com/SeanLF/ccpool) (its `weekdays` profile).
- **One switch, Monday to Friday, whole days.** No choice of other days, no work hours and no holidays. ccpool lets a person set the weight of each day and hour. Here that waits until a person asks for it.
- **Use at the weekend still counts.** Only the clock of the pace stands still. The share used is always the real one.

## Acceptance criteria

- [ ] The spec gives the reason for the option, as Principle III asks.
- [ ] With the option off, every present test gives the same result.
- [ ] With the option on, the bar and the forecast of `7d` do not move forward on Saturday and Sunday.
- [ ] The `5h` part is the same with the option on and off.
- [ ] `node --test` tests cover a window that starts in the middle of a day, a weekend at each end, and a change to summer time.
- [ ] The change is a minor release, with its `CHANGELOG.md` entry.
