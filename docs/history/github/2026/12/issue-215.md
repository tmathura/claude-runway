---
kind: "issue"
number: 215
title: "Add an option to count only workdays in the 7-day pace"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-26T19:36:05Z"
closed_at: "2026-12-27T04:39:22Z"
url: "https://github.com/tmathura/claude-runway/issues/215"
headings: ["Problem","Expected behaviour","Solution requirements","Decision","Acceptance criteria","Plan comparison"]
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

## Plan comparison

Codex, Copilot CLI and Claude each planned this. The two reviewers saw the issue text and the code of #214 only.

- **Same in all three:** one boolean option, off by default, given to the pure functions as an argument. The time goes from one local midnight to the next, so days of 23 and 25 hours are right. It changes the bar, the colour, `ends in` and the share at the reset of the `7d` part. The time to the reset stays real. A minor release.
- **What `ends in` shows:** Codex: workday time, so that it is steady in a weekend. Copilot CLI: real time. Taken: real time, because a person compares it with the reset time next to it.
- **What red means:** neither plan says it. Taken: an end within 24 hours of workday time. With real time, the part would turn red on a Sunday while nothing changed.
- **The start of the forecast:** 24 hours of workday time in place of one full day.
- **Where the code is:** both reviewers want it in `limits.ts`. Taken: a small file of its own, `workdays.ts`, because it needs tests with a fixed time zone.
- **From the plan review:** the window is always the 168 hours before the reset. The text and the colours of the `5h` part stay the same, but its place follows the other parts, as today. In a weekend the part stays the same only while the use stays the same and the window runs.

Analyze: clean after 7 passes; left: none

Plan review: 2 rounds, Codex needs-attention, Copilot CLI approve; exit: no finding changed a requirement or a contract

Spec: .specify/specs/215-count-only-workdays/

***

**Comment** by `tmathura`, 2026-12-27T04:14:05Z, https://github.com/tmathura/claude-runway/issues/215#issuecomment-8111604641

Plan review round 1 (2026-12-27): Codex needs-attention, 2 findings; Copilot CLI needs-attention, 1 finding

fixed: Codex: the part cannot stay the same in a weekend when its window resets there. The scenario and SC-002 hold until the reset now, and a test crosses such a reset.

fixed: Codex: the option can change the place of the `5h` part, because the row sorts by colour. FR-006 now says that its text and colours stay the same, and that its place follows the other parts, as today.

fixed: Copilot CLI: the spec did not say what the window is in a week with a change of summer time. It is the 168 hours before the reset, as today. A test of the whole part covers both changes.

***

**Comment** by `tmathura`, 2026-12-27T04:17:31Z, https://github.com/tmathura/claude-runway/issues/215#issuecomment-8111662832

Plan review round 2 (2026-12-27): Codex needs-attention, 3 findings; Copilot CLI approve

fixed: Codex: SC-002 did not repeat "with the same share used" of the scenario, and no test had a use that rises in a weekend. Both are there now.

fixed: Codex: a longer `ends in` can leave no room for the `5h` part. FR-006 now says that its place follows the colour and the width of the other parts, as today.

fixed: Codex: the research gave 12 hours for one tenth of the window, but a week with a change of summer time has another tenth. The research says "in a usual week" now, and a test covers the other one.
