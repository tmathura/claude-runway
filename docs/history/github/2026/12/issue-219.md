---
kind: "issue"
number: 219
title: "Keep the band still for people who asked for less motion"
state: "open"
state_reason: null
labels: ["accessibility","enhancement","question"]
author: "tmathura"
created_at: "2026-12-26T19:36:19Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/219"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria"]
---

# Issue #219: Keep the band still for people who asked for less motion

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-26T19:36:19Z, https://github.com/tmathura/claude-runway/issues/219

## Problem

The band has three short animations: the burn of the 5-hour share, the pulse of `ends in` and the bar that empties. They run for everybody, also for a person who asked for less motion in Claude Code or in the system. Nothing in `plugins/runway/hooks/runway.ts` looks at that choice.

[claude-deck](https://github.com/nvr0x5/claude-deck) stops the motion of its desktop drawings for these people. The wisp (#223) needs the same rule.

## Expected behaviour

A person who asked for less motion sees a band that changes only when a figure changes.

## Solution requirements

- Read the choice with `$.config.list()`: the row with the key `reduceMotion` ("Reduce motion" in `/config`) has `true` or `false`. A trial mod on 2026-12-27 got this row in Claude Code 2.1.358, in a run with `claude -p`.
- This row holds the choice in Claude Code. The type file says that a `Client` element also knows the choice of the system. The band has no such element, so the system's choice is not covered. Say so in `docs/configuration.md`.
- Decide in the plan when to read the row, so that a change in `/config` counts from the next animation on.
- No row, an error, or a version with no `$.config.list`: the choice is not known. Do not read files or start a process to get it.
- With less motion, start no animation timer. Every text, colour and figure still shows its last state at once.
- Where the choice is not known, the band is the same as today.
- Update `docs/configuration.md`.

## Acceptance criteria

- [ ] The plan names the way to know the choice, and what happens on a surface that does not report it.
- [ ] With less motion, a prompt that takes 3 points, a high recent pace and a reset start no animation timer.
- [ ] With less motion, the band shows the new figures and the red `ends in` at once.
- [ ] With no such choice, the present animation tests still pass.
- [ ] The change is a release, with its `CHANGELOG.md` entry.

***

**Comment** by `tmathura`, 2026-12-27T00:14:14Z, https://github.com/tmathura/claude-runway/issues/219#issuecomment-8107220111

workflow-auto: waits for the owner

No branch and no code yet. The plan stopped at the Constitution Check.

question: May the mod read the "Reduce motion" setting, and how?

Facts:

- This issue asks for `$.config.list()`. Principle I of the constitution says that the mod must read only the figures that Claude Code gives it (token counts, limits, cost, the model id, the agents). A setting is no such figure. The principle also says that a feature that needs more must change the principle first, in its own ticket.
- `$.config.list()` has no filter. It returns every row of the settings menu with its value, also the option values of other plugins, which can be free text. The mod would use one row, but it would get all of them. Options that a plugin marks as secret are not in the menu.
- Principle I is what makes the mod safe to leave on in every session, so a run does not change it without the owner.

Options:

1. **An option of the mod itself (recommended).** The mod gets an option for less motion, off by default. The mod then reads only its own option and no other setting. A person must set it once more, next to the setting of Claude Code. This issue then changes its first requirement, and Principle I gets a line that allows the mod's own options.
2. **Change Principle I to allow one more reading.** A ticket adds this rule: the mod may call `$.config.list()`, may use only the row `reduceMotion`, and may not keep or show any other row. This issue then stays as it is.
3. **Leave the band as it is.** This issue is closed, and #223 needs another way to know who asked for less motion, or loses that rule.

#223 depends on this issue, and #224 depends on #223, so both wait too.

To answer: write a comment that starts with `decision:`, then remove the `question` label. Only a comment of the owner counts.
