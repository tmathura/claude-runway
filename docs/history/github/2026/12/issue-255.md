---
kind: "issue"
number: 255
title: "Show the band with the wisp on Claude Code 2.1.323"
state: "closed"
state_reason: "completed"
labels: ["bug"]
author: "tmathura"
created_at: "2026-12-27T20:23:51Z"
closed_at: "2026-12-29T20:25:32Z"
url: "https://github.com/tmathura/claude-runway/issues/255"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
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

The docs say which version of Claude Code the wisp needs, and which one its mouse needs. A person whose band does not show finds this case in the docs.

## Solution requirements

- No code of the mod changes.
- The docs name 2.1.331 as the oldest version for the wisp, and 2.1.337 for its mouse. 2.1.323 stays the oldest version for the mod without the wisp.
- The docs say what happens on an older version with the wisp on, and what to do.

## Acceptance criteria

- [ ] `README.md`, `docs/configuration.md` and `plugins/runway/README.md` name the oldest version for the wisp.
- [ ] `docs/configuration.md` and `plugins/runway/README.md` name the oldest version for the mouse.
- [ ] `docs/operations.md` has the case under "The band does not show".
- [ ] The code of the mod is the same as in 1.1.0.

## Plan comparison

- **Agreed by all three plans:** the cause is `mono` on the root `Box`; the terminal does not need it; the oldest supported version stays; the docs say that the mouse needs a later version; the tests of the mouse need their own check of what the version accepts.
- **Different:** Codex and Copilot CLI catch the refusal and draw again without `mono`. A test on 2.1.323 shows that this cannot work: the call does not fail, and Claude Code refuses the tree after the hook has ended. So the plan reads the version with `$.session.version()`. Copilot CLI named such a check as the way for this case.
- **Measured:** `mono` on a `Box` works from 2.1.331, and a button that holds a `Box` from 2.1.337.
- **Found in the plan review:** the constitution (Principle I) does not allow the mod to read the version today (Codex).
- **Decided by the owner:** no fix in the code. The docs name the versions.

Plan review: 2 rounds, Codex needs-attention, Copilot CLI approve; exit: no finding changed a requirement or a contract

Scope change (2026-12-29): the owner chose to leave the code as it is and to name the needed versions in the docs. A fix needs either a new reading, which the constitution does not allow today, or a wisp that can be out of shape on six versions.

Bug notes: .specify/bugs/255-show-wisp-band-old-version/

***

**Comment** by `tmathura`, 2026-12-29T19:24:18Z, https://github.com/tmathura/claude-runway/issues/255#issuecomment-8197172880

From the review of #261: when this is fixed, the docs must also say that the wisp has no mouse on Claude Code 2.1.323. That version refuses a button that holds a `Box` (`JSX element <Button key="poke"> holds strings and Text, not <Box>`). The code of the button has its own `try`, so the wisp then stays without the button, the card and `change`.

The hooks tests of the mouse need the button, so they fail on that version: 62 of 407 on a copy without `mono`, before the review fixes of #260. The acceptance criterion "`claude plugin test plugins/runway` passes with Claude Code 2.1.323" needs a way to leave these tests out there.

***

**Comment** by `tmathura`, 2026-12-29T20:11:13Z, https://github.com/tmathura/claude-runway/issues/255#issuecomment-8198437499

Plan review round 1 (2026-12-29): Codex needs-attention, 5 findings; Copilot CLI approve

fixed: Codex: reading the version of Claude Code is not on the list of Principle I: the owner decided to change no code

fixed: Codex: the plan does not validate on 2.1.323: no code changes any more

fixed: Codex: the version is read with the wisp off too: no code changes any more

fixed: Codex: the check for `mono` must look at the drawn result: no code and no test changes any more

fixed: Codex: the root README is missing in the list of files: added

***

**Comment** by `tmathura`, 2026-12-29T20:12:21Z, https://github.com/tmathura/claude-runway/issues/255#issuecomment-8198468900

Plan review round 2 (2026-12-29): Codex needs-attention, 3 findings; Copilot CLI approve

fixed: Codex: "on an older version" in the changelog can be read as older than the version for the mouse

fixed: Codex: the texts on the mouse do not say that the wisp shows without it only on 2.1.331 to 2.1.336, and `docs/operations.md` names no version for `change`

rejected: Codex: decision record 0026 names only 2.1.323 for the button: by design: a record keeps what was known on its date, and its sentence is still true

fixed: Codex: the check of Principle V does not name the version of Claude Code
