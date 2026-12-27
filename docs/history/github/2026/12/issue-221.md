---
kind: "issue"
number: 221
title: "Set the drawing standard and draw the wisp"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-26T19:36:26Z"
closed_at: "2026-12-27T05:58:01Z"
url: "https://github.com/tmathura/claude-runway/issues/221"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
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


## Plan comparison

Codex, Copilot CLI and Claude each planned this. The two reviewers saw the issue text and the code of #217 only.

- **Same in all three:** one pure file `hooks/lib/wisp.ts` with the drawings as rows of dots, a function that changes each 2 x 2 cell into one character with colours and refuses a cell that needs more, one page with the standard, an SVG made from the same dots, and tests that show that a wrong drawing is found.
- **The drawing in the issue breaks its own rule** in two cells. Codex and Claude found this. Both change one light dot on each side into a body dot. The trial that the owner approved drew it like that.
- **Where the picture is made:** Copilot CLI: in the file of the mod. Taken: a script outside the mod, because a user never needs it. A test compares the file with the drawings, as Copilot CLI planned.
- **Release:** Copilot CLI: none, because the band does not change. Codex: by the workflow of the repo. Taken: a patch release, because `docs/development.md` asks for one for each change under `plugins/runway/`.
- **Added by the plan review:** the function refuses also rows of different length, an odd size and an unknown dot, and the tests check each drawing by its name.

Analyze: clean after 7 passes; left: none

Plan review: 2 rounds, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

Spec: .specify/specs/221-draw-the-wisp/

***

**Comment** by `tmathura`, 2026-12-27T05:42:59Z, https://github.com/tmathura/claude-runway/issues/221#issuecomment-8113100534

Plan review round 1 (2026-12-27): Codex needs-attention, 3 findings; Copilot CLI needs-attention, 2 findings

fixed: Codex, Copilot CLI: the requirement said that the function refuses every wrong drawing, but the plan left the size to a test. The function refuses a drawing that it cannot show without losing a dot, an odd size too. A test has the size of each drawing, and a drawing with no size there fails.

fixed: Codex: the tests could pass when the change into characters loses dots. A test reads the characters and colours back into dots now.

fixed: Codex: it was not clear what "without the colours" means. The body and the light part count as the same, and the eyes stay dark.

fixed: Copilot CLI: the text for `NOTICE` said that the owner approved every drawing. It names the shape and the colours of the wisp only.

Analyze: clean after 4 passes; left: none

***

**Comment** by `tmathura`, 2026-12-27T05:45:46Z, https://github.com/tmathura/claude-runway/issues/221#issuecomment-8113145975

Plan review round 2 (2026-12-27): Codex needs-attention, 1 finding; Copilot CLI needs-attention, 1 finding

fixed: Codex, Copilot CLI: a drawing under the wrong name, or with a wrong dot or colour, could pass the tests. The test checks the size, the eye height, the top and the colours of each drawing by its name. The other dots are compared once with the spec folder before the PR, because a test with a second copy of all dots would only repeat the drawings.

Analyze: clean after 5 passes; left: none
