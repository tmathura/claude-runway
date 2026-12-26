---
kind: "issue"
number: 213
title: "Wait longer before the 7-day forecast warns"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-26T19:35:59Z"
closed_at: "2026-12-26T23:41:35Z"
url: "https://github.com/tmathura/claude-runway/issues/213"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
---

# Issue #213: Wait longer before the 7-day forecast warns

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-26T19:35:59Z, https://github.com/tmathura/claude-runway/issues/213

## Problem

The forecast of both limits starts when one tenth of the window has passed and 5% is used (`MIN_ELAPSED` and `MIN_USED`, `plugins/runway/hooks/lib/limits.ts`). For the 5-hour limit that is 30 minutes. For the 7-day limit it is about 17 hours, so one busy first day can turn the `7d` part yellow for a week that ends fine.

Example: 17 hours after the start of the week, 11% is used. The average pace gives an end in about 5 days and 17 hours, which is before the reset. The part turns yellow at 11% used, and a yellow part moves to the front of the band.

Both mods that we looked at wait longer:

- [token-weather-usage](https://github.com/augiefra/claude-mods) waits for one full day and 15% used.
- [claude-deck](https://github.com/nvr0x5/claude-deck) turns a limit yellow for its pace only from 40% used. Its change log for 0.5.1 gives this same reason.

## Expected behaviour

The `7d` part does not warn about the pace in the first part of the week, when one day says little about the other days.

## Solution requirements

- Give the start of the forecast for each window its own values. The values of the `5h` part stay.
- The forecast of `7d` starts when one full day has passed and 15% is used. The plan shows with examples what a heavy first day gives.
- The other states of `7d` stay: yellow at 90% used, red when the limit is reached.
- A pace that really ends the limit within 24 hours must still turn the part red. So before the new start, the start values of today (one tenth of the window and 5% used) still count, but only for a pace that ends the limit within 24 hours.
- Add no option.
- Update the fixed values in `docs/configuration.md` and the text in the mod's README.

## Acceptance criteria

- [ ] 17 hours into the week with 11% used, the `7d` part is calm and shows no `ends in`.
- [ ] After the new start values, a pace that ends the limit before the reset shows `ends in` as today.
- [ ] A limit that ends within 24 hours at the average pace is red on the first day too, as the plan defines it.
- [ ] The `5h` part gives the same result as before for every present test.
- [ ] `node --test` tests cover the values on both sides of each new limit.
- [ ] The change is a release, with its `CHANGELOG.md` entry.


## Plan comparison

Codex, Copilot CLI and Claude each planned this from the issue text alone.

- **Same in all three:** the start values become a part of each limit window in `limits.ts`. The present values stay as the lowest start, and before the new start an end counts only within 24 hours. The `5h` part keeps its values. No option.
- **The version:** Copilot CLI planned a patch release (0.7.1), Codex a minor one (0.8.0). Taken: 0.8.0, because the band looks different in the same situation.
- **Credit:** only Codex named `NOTICE`. Taken: the constitution asks for a credit for an idea from another mod.
- **Dropped:** a special case for `seven_day` in the function (named by Copilot CLI as the simpler option), because a value for each window is as short. A later start with no exception (named by Codex), because it would hide a limit that ends today.
- **Dropped:** a test in `tests/layout.test.ts` (Codex). The order follows from the tone, and tests on `main` cover that.

- **Added by the plan review:** the text says now that no forecast comes before one tenth of the window, also not a red one, and that an end counts only before the reset.

Analyze: clean after 5 passes; left: none

Plan review: 1 rounds, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

Spec: .specify/specs/213-wait-longer-7-day-forecast/

***

**Comment** by `tmathura`, 2026-12-26T23:21:07Z, https://github.com/tmathura/claude-runway/issues/213#issuecomment-8106208238

Plan review round 1 (2026-12-27): Codex needs-attention, 3 findings; Copilot CLI needs-attention, 2 findings

fixed: Codex, Copilot CLI: the story promised a red part on the whole first day, but the lowest start of one tenth of the window hides it before 16 h 48 min. The issue keeps that start, so the story, a scenario and research §2 say it now. The behaviour does not change.

fixed: Codex: the requirements did not say that an end counts only before the reset. FR-001 says it now, and T001 tests 15% used after 48 hours.

rejected: Codex: no test covers which limit stays on a narrow band when the tone of `7d` changes: by design: the order and the drop follow from the tone, and `tests/layout.test.ts` on `main` covers both.

rejected: Copilot CLI: decision record 0020 does not belong in this ticket: by design: `docs/development.md` ("Decision records") says that a record goes in the PR of the ticket in work, and the owner made this decision.
