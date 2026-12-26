---
kind: "issue"
number: 221
title: "Set the drawing standard and draw the wisp"
state: "open"
state_reason: null
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-26T19:36:26Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/221"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria"]
---

# Issue #221: Set the drawing standard and draw the wisp

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-26T19:36:26Z, https://github.com/tmathura/claude-runway/issues/221

## Problem

The mod has no drawing of the wisp and no rule for how to draw one. A trial on 2026-12-26 showed that a drawing at this size works only when it is simple: one round body and two big eyes. The trial is not in the repo.

**Changed on 2026-12-26:** the wizard became a wisp, a small flame with two eyes. The owner looked at trials of both. The wizard needs 6 rows and has too many small parts for a terminal. The size (3 rows) and the shape below come from that trial.

## Expected behaviour

The repo has one written standard for the drawing, and the wisp in its still poses.

## Solution requirements

- Draw with the quarter-block characters of Unicode (`▘▝▀▖▌▞▛▗▚▐▜▄▙▟█`). One terminal cell then has 2 x 2 dots. The wisp is 14 dots wide and 6 dots high: 7 columns and 3 rows.
- Start from this drawing. `A` is the body, `B` the light part, `E` an eye and `.` is empty:

  ```
  ......AA......
  ....AAAAAA....
  ..AABBBBBBAA..
  .AABEEBBEEBAA.
  .AABEEBBEEBAA.
  ...ABBBBBBA...
  ```

- **Eyes:** open is 2 dots high, as above. Closed has only the lower row of dots. Wide is 3 dots high.
- **Tip:** the two dots at the top move one dot to the left or right, so that the flame looks alive.
- **Colours of the trial** (body, light part): calm `#2f8fe8` `#8fd8ff`, yellow `#e08a10` `#ffd34d`, red `#d93636` `#ff9a66`, costly prompt `#f76707` `#ffe066`, asleep `#6a7390` `#98a2bd`. The eyes are `#1d1a2b`.
- **Two more drawings:** the small ember for a limit that is reached, and the small flame for an agent. Both are one row high. In the trial they were plain, so draw them better.
- A cell can show two colours only, and one colour when a part of it is empty. A drawing must not need more, or a dot is lost. The wisp moves by whole columns for the same reason.
- A pure function in `plugins/runway/hooks/lib/` changes the dots into text with colours.
- Each state must be clear from the eyes or the shape too, not only from the colour.
- Make a picture of all poses from the same dots, as one SVG file in `docs/`, on a light and on a dark background.
- Write the standard in one file in `docs/`: the size, the characters, the colours, the eyes, and the rule of two colours in a cell.
- Say in `NOTICE` how the drawing was made (#220, point 8), and credit claude-deck for the idea of a character that acts out the session.

## Acceptance criteria

- [ ] The standard is in `docs/`, and another doc links to it.
- [ ] The wisp has its still poses: calm, eyes closed, eyes wide, yellow, red, costly prompt and asleep, with the ember and the small flame.
- [ ] A `node --test` test checks each drawing for its size and for the rule of two colours in a cell, and shows that it finds a wrong one.
- [ ] The picture in `docs/` shows every pose on a light and on a dark background, and the PR links to it. The owner approved the shape and the colours above in the trial of 2026-12-26, so the merge does not wait for a new approval.

Depends on #220
