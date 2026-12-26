---
kind: "issue"
number: 220
title: "Write the rules for a wisp in the band"
state: "open"
state_reason: null
labels: ["documentation"]
author: "tmathura"
created_at: "2026-12-26T19:36:22Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/220"
headings: ["Problem","Expected behaviour","Decision","Solution requirements","Acceptance criteria"]
---

# Issue #220: Write the rules for a wisp in the band

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-26T19:36:22Z, https://github.com/tmathura/claude-runway/issues/220

## Problem

The owner wants a small character in the band that shows what the session does. The idea of a character that acts out the session comes from the pet in [claude-deck](https://github.com/nvr0x5/claude-deck). The present rules do not allow it:

| Rule | What it says today | What the wisp needs |
| --- | --- | --- |
| Constitution, Principle IV | The band is one row | Three rows while the wisp is on |
| Constitution, Principle III | The default answer to a new part or option is no | A new part, and an option to turn it on |
| Decision record 0017 | No constant animation | A character that moves for a short time |

**Changed on 2026-12-26:** the wizard became a wisp, a small flame with two eyes. The owner looked at trials of both. The wizard needs 6 rows and has too many small parts for a terminal.

## Expected behaviour

The constitution and a new decision record say what the wisp may do, before a line of it is written.

## Decision

The owner agreed to these answers on 2026-12-26, after a live trial in a terminal:

1. **Place: in the band, at the right edge.** With the wisp on, the band has 3 rows. The text is in the middle row and starts at the left, as today. The wisp has a fixed place of 10 columns at the right.
2. **On or off: off until the person turns it on.** Without the wisp, the band is one row and follows its present rules.
3. **Motion: only when something happens.** Then the wisp stands still again. An animation takes 2 seconds at most. The one that crosses the band takes 4 seconds at most. Both stay under the 5 seconds after which the web accessibility rules ask for [a way to pause or stop motion](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide). With less motion asked for (#219), there is only the still picture.
4. **Over the text: only when a limit window starts again.** At other times the wisp stays in its place or in empty space. Text that it covered comes back at once.
5. **The band goes first.** When there are fewer than 3 rows, or when the text and the wisp do not fit side by side, the wisp goes away and the band is one row again.
6. **What it may read: only the figures and states that the mod has today.** Principle I does not change. The wisp does not read the names of tools.
7. **How it is drawn: as text, with coloured block characters.** `Box` and `Text` are on every surface that has the band. So the rule "one tree on every surface" stays, and `Raster` stays out, as record 0017 says.
8. **Pictures: drawn for this repo.** An AI tool may draw them, and `NOTICE` says so. Each drawing is in a picture in the repo, so that the owner can look at it, also after the merge. A change that the owner wants is a new ticket. No drawing copies the art of another mod, a game or a brand.
9. **One mod: a part of `runway`.**

## Solution requirements

- Write the rules from "Decision" into the constitution and raise its version to the next MINOR. The rules for a band without the wisp stay the same.
- Write a new decision record with the options that were tried and dropped: the wizard (6 to 10 rows), a ghost (too close to the ghosts of Pac-Man), a character that floats beside the prompt (covers the chat, needs the full-screen layout, not in VS Code), rows of its own above the band, 2 rows (looks like a boat, not a flame), and the left edge.
- Record 0017 stays in force and gets a link to the new record.
- Change no file of the mod.

## Acceptance criteria

- [ ] The constitution and the decision record agree with each of the nine answers.
- [ ] The constitution has a new version.
- [ ] The decision record holds the dropped options with their reasons, and record 0017 links to it.
- [ ] Without the wisp, the rules for the band are the same as before.
