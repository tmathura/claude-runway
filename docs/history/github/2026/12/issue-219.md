---
kind: "issue"
number: 219
title: "Keep the band still for people who asked for less motion"
state: "open"
state_reason: null
labels: ["accessibility","enhancement"]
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
