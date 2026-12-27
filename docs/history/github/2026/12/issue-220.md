---
kind: "issue"
number: 220
title: "Write the rules for a wisp in the band"
state: "closed"
state_reason: "completed"
labels: ["documentation"]
author: "tmathura"
created_at: "2026-12-26T19:36:22Z"
closed_at: "2026-12-27T00:13:25Z"
url: "https://github.com/tmathura/claude-runway/issues/220"
headings: ["Problem","Expected behaviour","Decision","Solution requirements","Acceptance criteria","Plan comparison"]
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


## Plan comparison

- **All three plans agree:** version 1.6.0 of the constitution, a new record 0021 with the nine answers and the dropped options, a link from record 0017, the built pages, and no file of the mod.
- **Where the rules go:** Copilot CLI puts all wisp rules in a section of their own. Codex puts the exception in Principles III and IV and the rest in the constitution too. Taken: a section "The wisp", with one short line in Principle III and one in Principle IV, so that a reader of these principles sees the exception.
- **The reasons for two dropped options:** the issue gives no reason for rows of their own above the band and for the left edge. Codex wants to mark the reasons as a guess. Not needed: the owner gave the choice in the chat of 2026-12-26, and the record says that.
- **`NOTICE`:** Codex leaves it to #221, with the drawings. Taken.
- **Dropped:** only a decision record and no change of the constitution, because its rule of one row would then still forbid the wisp.
- **Changed in the plan review:** one rule says when the wisp is shown (it is on, three rows or more, every part with a reading fits). In every other case it goes away before a part of the band does. "Today" in answer 6 is version 0.7.0, the version of that day. The limit of 2 seconds is for every animation other than the one that crosses the band.

Plan review: 3 rounds, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

***

**Comment** by `tmathura`, 2026-12-26T23:59:27Z, https://github.com/tmathura/claude-runway/issues/220#issuecomment-8106931724

Plan review round 1 (2026-12-27): Codex needs-attention, 3 findings; Copilot CLI needs-attention, 3 findings

fixed: Codex: the exception for three rows and the rule for a narrow width can be read in two orders. Both texts now say that the wisp goes away first.

fixed: Codex: the constitution text left out "today" of answer 6. The wisp may use only what the mod had before the wisp was added.

fixed: Codex, Copilot CLI: the constitution text left out the new ticket for a change of a drawing (answer 8).

fixed: Codex: answers 4 and 5 in the decision record were not complete.

fixed: Codex, Copilot CLI: the Constitution Check called the new part justified in the decision record. The spec of #222 still has to give the reason, and the new line in Principle III says so.

rejected: Copilot CLI: `NOTICE` must credit claude-deck in this ticket: by design: #221 has this as a requirement, together with the drawings that the idea leads to, and record 0021 names claude-deck now.

***

**Comment** by `tmathura`, 2026-12-27T00:01:15Z, https://github.com/tmathura/claude-runway/issues/220#issuecomment-8106965066

Plan review round 2 (2026-12-27): Codex needs-attention, 3 findings; Copilot CLI needs-attention, 1 finding

fixed: Codex: the exception in Principle IV named the width and not the height. It names both now.

fixed: Codex: the limit of 2 seconds also held for the animation that crosses the band. Now every other animation has 2 seconds.

fixed: Copilot CLI: "today" had no fixed point, and the two texts used other words for it. Both now say version 0.7.0, the version of the day of the decision.

rejected: Codex: the plan must say how #219 gets the choice for less motion under Principle I: out of scope: the plan of #219 decides that and checks it against Principle I. The Constitution Check here now says so.

***

**Comment** by `tmathura`, 2026-12-27T00:03:50Z, https://github.com/tmathura/claude-runway/issues/220#issuecomment-8107015694

Plan review round 3 (2026-12-27): Codex needs-attention, 3 findings; Copilot CLI needs-attention, 1 finding

fixed: Codex: the place of the wisp and the fallback to one row were two rules that could be read against each other. One rule now says when the wisp is shown, and Principle IV points to it.

fixed: Codex: the limit to version 0.7.0 was on what the wisp shows. It is now on what it uses.

rejected: Codex: Principle I does not name the state "a turn runs", which #223 needs: out of scope: the mod reads that state already for the cache, and answer 6 says that Principle I does not change. The plan of #223 checks it.

rejected: Copilot CLI: an accepted record gets only a new status line, so record 0017 may get no link: by design: this issue asks for the link. The text of the record stays the same, and one line is added.
