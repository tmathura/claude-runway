---
kind: "issue"
number: 224
title: "Add three more wisps and let the person pick one"
state: "open"
state_reason: null
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-26T19:36:37Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/224"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria"]
---

# Issue #224: Add three more wisps and let the person pick one

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-26T19:36:37Z, https://github.com/tmathura/claude-runway/issues/224

## Problem

After #221 to #223 there is one wisp, a blue one. The first idea was a set of characters for the four elements, and the mod has no way to choose one.

**Changed on 2026-12-26:** the wizard became a wisp, a small flame with two eyes. The owner looked at trials of both. The wizard needs 6 rows and has too many small parts for a terminal. The eight wizards became four wisps.

## Expected behaviour

A person picks a wisp in `/config`: water, fire, earth or air. Water is the blue wisp of #221.

## Solution requirements

- Draw the three other wisps by the standard of #221. They have the same size, the same place for the eyes and the same states, so that a change of the wisp moves nothing.
- Each element has its own calm colours and its own small sign in the shape, for example at the tip. A person can tell them apart without colour.
- The calm colours of a wisp must not look like yellow, red, orange or grey, because these show a state (#223). So the fire wisp is not orange. Start from these colours (body, light part):
  - water: `#2f8fe8` `#8fd8ff`, with the plain tip of #221;
  - fire: violet, `#8b5cf6` `#d3c4ff`, with two tips;
  - earth: green, `#2f9e44` `#8ce99a`, with a small leaf at the tip;
  - air: turquoise, `#0f9fa8` `#b5f5ee`, with a tip that curls to one side.
- The colours of the states are the same for all four.
- Add `fire`, `earth` and `air` to the list of the option `wisp` from #222. `off` stays the default, and a person who has `water` keeps it.
- A value outside the list counts as `off`, as in #222, and breaks nothing.
- Update `docs/configuration.md` and the mod's README, with a picture of the four on a light and on a dark background.

## Acceptance criteria

- [ ] All four wisps pass the check of the picture standard.
- [ ] The picture of the four is in `docs/`, and the PR links to it. The PR says that the owner has not seen the three new ones yet. The merge does not wait for that; a change that the owner wants is a new ticket.
- [ ] Each choice in `/config` shows the right wisp, and off shows none.
- [ ] A person who turned the wisp on after #222 still has it on after the update.
- [ ] An unknown value shows no wisp, and the band is the same as with `off`.
- [ ] The four can be told apart without colour, and none looks like a state of another.
- [ ] The change is a minor release, with its `CHANGELOG.md` entry.

Depends on #223
