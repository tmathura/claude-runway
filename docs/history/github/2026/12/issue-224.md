---
kind: "issue"
number: 224
title: "Add three more wisps and let the person pick one"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-26T19:36:37Z"
closed_at: "2026-12-27T12:06:02Z"
url: "https://github.com/tmathura/claude-runway/issues/224"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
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

## Plan comparison

Codex and Copilot CLI each wrote a plan from the task alone. Both agree with the merged plan on one shared set of poses with the tip and the colours of each element, on the same drawings for the states with their own colours, on a new picture, on the tests and on the version 0.19.0.

- **From Codex:** the race and the look up use the picked wisp too, not only the calm pose.
- **From Copilot CLI:** a new picture, `docs/wisps.svg`, and the line about the pictures in `CLAUDE.md`.
- **Dropped by Copilot CLI and here:** all drawings four times. They could differ by mistake.
- **Added by Claude:** the small flames of the agents and the three dots of a running turn have the colours of the picked wisp. The leaf of earth turns to the other side in place of a move by one dot, because a cell has room for two colours only.
- **Test changed on purpose:** "with a wrong option there is no wisp, on every surface" in `plugins/runway/tests/runway.test.ts`. It uses `fire` as the wrong value, and `fire` is a choice now. It gets another wrong value.
- **Added by the plan review:** a test for the list of choices in the manifest, and the moving scenes tested in the band for each choice. The spec names each drawing that has the colours of the element.
- **Dropped in the planning:** a leaf with no stalk. Without colour, it looked too much like the water wisp.

Analyze: clean after 6 passes; left: none

Plan review: 1 round, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

Spec: .specify/specs/224-add-three-more-wisps/

***

**Comment** by `tmathura`, 2026-12-27T11:26:29Z, https://github.com/tmathura/claude-runway/issues/224#issuecomment-8119179876

Plan review round 1 (2026-12-27): Codex needs-attention, 4 findings; Copilot CLI needs-attention, 2 findings

fixed: Codex: no test looked at the list of choices in the manifest, so a missing choice could stay unseen: a test checks the five choices and the default

fixed: Codex: the scenario of the calm wisp did not say that the wisp needs room: the four go away by the same rules as water today, with tests for the new choices

fixed: Codex: it was not exact which frames and small drawings have the colours of the element: FR-004 now names them all, with the two calm poses at the start of asleep and the shared trail of the race

fixed: Codex: the look in the terminal could be read as the band reading of the release: the task now says that it uses a test copy with made-up figures, and that the band reading stays unsure

fixed: Copilot CLI: the moving scenes were to be tested in the band for one new element only: now for each choice

rejected: Copilot CLI: the owner must accept the drawings by eye on each surface before the release: by design: the issue says that the merge does not wait for the look of the owner, and decision record 0020 lets the release go without a band reading. The PR says what nobody has seen
