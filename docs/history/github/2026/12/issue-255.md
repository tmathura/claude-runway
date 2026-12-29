---
kind: "issue"
number: 255
title: "Show the band with the wisp on Claude Code 2.1.323"
state: "open"
state_reason: null
labels: ["bug"]
author: "tmathura"
created_at: "2026-12-27T20:23:51Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/255"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria"]
---

# Issue #255: Show the band with the wisp on Claude Code 2.1.323

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-27T20:23:51Z, https://github.com/tmathura/claude-runway/issues/255

## Problem

The docs say that the mod works with Claude Code 2.1.323 or later (`README.md`, `docs/configuration.md`, `plugins/runway/README.md`). With the option `Wisp` on, that is not true: on 2.1.323 the band does not show at all while the wisp has room.

The cause is the prop `mono` on the root `Box` of the band with the wisp (`plugins/runway/hooks/runway.ts:367`). Claude Code 2.1.323 refuses it with `Box prop "mono" is not allowed`, and then draws nothing for the band. The prop came with #222, in version 0.16.0. With the wisp off, which is the default, the band does not use the prop and works.

Evidence, from `claude plugin test plugins/runway` with Claude Code 2.1.323, on 2026-12-27:

- Version 0.19.0: 99 of 338 tests fail.
- Version 1.0.0: 105 of 344 tests fail, all with this error.
- A copy of version 1.0.0 without this one prop: all 344 pass.

With Claude Code 2.1.358 all 344 tests pass. It is not known which version between the two is the first that accepts the prop. No CI job runs the hooks tests with the oldest supported version, so nothing showed the defect.

## Expected behaviour

With the wisp on, the band shows on each version of Claude Code that the docs name as supported.

## Solution requirements

- On Claude Code 2.1.323 with the wisp on, the band shows its text and the wisp.
- Outside the terminal the font is not fixed-width by default, so the drawing needs `mono` there. On a version that accepts the prop, the wisp keeps its shape in the desktop app and in VS Code.
- The band with the wisp off does not change.
- Do not raise the oldest supported version as the fix, unless the plan shows that no other way works. Then the owner decides.

## Acceptance criteria

- [ ] `claude plugin test plugins/runway` passes with Claude Code 2.1.323 and with the present version.
- [ ] A test fails when the band with the wisp uses a prop that 2.1.323 refuses and has no way around it.
- [ ] On a version that accepts `mono`, the band with the wisp still uses it outside the terminal.
- [ ] The docs that name the oldest supported version are true for the wisp too.

***

**Comment** by `tmathura`, 2026-12-29T19:24:18Z, https://github.com/tmathura/claude-runway/issues/255#issuecomment-8197172880

From the review of #261: when this is fixed, the docs must also say that the wisp has no mouse on Claude Code 2.1.323. That version refuses a button that holds a `Box` (`JSX element <Button key="poke"> holds strings and Text, not <Box>`). The code of the button has its own `try`, so the wisp then stays without the button, the card and `change`.

The hooks tests of the mouse need the button, so they fail on that version: 62 of 407 on a copy without `mono`, before the review fixes of #260. The acceptance criterion "`claude plugin test plugins/runway` passes with Claude Code 2.1.323" needs a way to leave these tests out there.
