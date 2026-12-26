---
kind: "issue"
number: 16
title: "Show the newest saved limits reading in every open session"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-11-14T23:26:08Z"
closed_at: "2026-12-26T06:56:12Z"
url: "https://github.com/tmathura/claude-runway/issues/16"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Decisions (2026-11-15)","Notes for the run","Plan comparison"]
---

# Issue #16: Show the newest saved limits reading in every open session

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-11-14T23:26:08Z, https://github.com/tmathura/claude-runway/issues/16

## Problem

An open session does not show the limits that another session has read since.

- Each session shows the limits of its own last answer. It reads the saved reading of another session only once, at its start, and only when it has no limits of its own (`withSaved`, `plugins/runway/hooks/lib/view.ts:149`).
- The timer (`TICK_MS`, 30 seconds, `plugins/runway/hooks/runway.ts:12`) only draws the band again, so the times count down. It brings no new shares.
- The saved reading (`$.store`, key `limits`) has no time. A session cannot tell whether it is newer than its own reading.

Example from 2026-11-15, two sessions on one account at the same moment: one band showed `5h 41%`, the other `5h 39%`. The second one stays at 39% until its own next answer, however long that takes.

## Expected behaviour

Every open session shows the newest limits reading that any session on this computer has saved, within one tick of the timer. A session never shows a reading that is older than its own.

## Solution requirements

- Save the time of the answer with the limits reading: one record, as today, with one time added. No table and no history of readings.
- The time is the time of the answer that brought the limits, not the time of the save. A turn that sent nothing to the model, or a measure with no new reading of the limits, gives no new time.
- On a tick, a session reads the saved record and takes its limits when the record's time is later than the time of the session's own reading. Otherwise it keeps its own.
- To keep the reads few: a session that got an answer of its own since the last tick does not need the read on that tick. Say in the plan whether this rule is used.
- A session saves its reading only when it is later than the saved one. Say in the plan how this fits with #15, which asks for the same guarantee by another test; if this ticket makes #15 unnecessary, say so there.
- Keep the rules of today: a saved limit whose reset time has passed is not shown, only a limit whose reset time is a date is saved, and the saved reading is deleted when the limits left the account.
- A record that an earlier version saved has no time. Say in the plan how it is read (for example: as older than any reading with a time).
- The session's own figures do not change: the cost mark, the context, the chart and the cache come only from the session's own answers.
- No network request, no file read and no file write. Only `$.store`, `$.state` and the clock, as today.
- Update `docs/configuration.md` ("What the mod keeps") and the diagram in `docs/architecture.md`.

## Acceptance criteria

- [ ] Session A shows `5h 39%`. Session B saves `5h 41%` with a later time. After one tick, session A shows `5h 41%`.
- [ ] A saved record with an earlier time than the session's own reading changes nothing in the band.
- [ ] A turn that sent nothing to the model does not change the saved record or its time.
- [ ] A record with no time, from an earlier version, does not break the band and never replaces a reading that has a time.
- [ ] A session with no person at the prompt (no timer) makes no extra read.
- [ ] A hooks test covers each case above.
- [ ] The change is a minor release, with its `CHANGELOG.md` entry.


## Decisions (2026-11-15)

These settle the points that the text above leaves to the plan. The plan may depart from one only with a reason, and must then say so in the PR.

- **This ticket covers #15.** #15 is closed as a duplicate of this one. Its cases are part of this ticket:
  - a turn whose token counts are all zero does not change the saved record or its time (already above);
  - a measure that does not name `rateLimits` in `changed` does not change the saved record or its time;
  - a turn with a real answer, and a measure that names `rateLimits`, save the reading with the time of that event.
- **The time** is `$.clock.now()` at the event that brought the reading. It is saved as a number of milliseconds in the record, next to `limits`.
- **The read on a tick is skipped** when the session saved a reading of its own since the last tick.
- **A record with no time** (from version 0.1.2 or earlier) counts as older than any reading that has a time. At the start of a session it is still shown as today, when the session has no limits of its own.
- **The tick stays at 30 seconds** (`TICK_MS`). No new timer.
- **Which limits a session shows:** the whole newer record replaces the session's limits. Do not mix single windows of two readings.

## Notes for the run

- Order: no dependency. Do it before #17, which builds on the readings with their times.
- Planning mode: Spec Kit spec flow (new behaviour in the mod). Release: minor.
- Add one more acceptance case to the tests: two sessions in one hooks test are not possible, so write the other session's record straight into the test's store before the tick, as the tests of #7 and #10 do.


## Plan comparison

Codex and Copilot each wrote a plan from this issue alone, before they saw Claude's plan.

- **Where all three agree:** save one record `{ at, limits }` with the clock's time of the event; save only after a main-thread turn with token counts or a measure that names `rateLimits`; read the store on the existing 30-second tick and take the whole record when its time is later; a record with no time is older than any timed one; skip the read after a save of the session's own; shape tag `view-3`; minor release 0.2.0; hooks tests that write the other session's record into the test store.
- **The times in the view.** Copilot keeps one time (`limitsAt`). Codex keeps the session's own reading and the taken reading apart. Claude takes two times, `limitsAt` and `ownAt`, as Codex does: with one time, the session cannot tell its own limits from a record it took (research §1).
- **A measure that does not name `rateLimits`.** Copilot lets such a measure never change the limits. Claude lets it change them only while the band shows the session's own limits: then nothing changes from today (a share that moved less than a whole point still shows), and a newer record that the session took is not replaced by its own older figure (research §3).
- **The limits at the start of a session.** Copilot gives them the start's time. Claude gives them no time, because no answer of this session brought them (research §2).
- **A write that checks and sets in one step.** Codex asked whether the store has one. It has (`ifVersion`). Claude does not use it in this ticket: it needs a versioned read, a retry loop and a new store stand-in in the tests, for a race of a few milliseconds that the next answer corrects. The spec names the race (research §4).
- **The skipped read.** Both reviewers note that reading on every tick is simpler, and Codex notes that a record saved just before a skipped tick shows one tick later. Claude keeps the owner's decision and writes the 60-second bound into the spec (research §5).
- **#17** planned the tag `view-3`; it now takes `view-4`.
- **Planned again on 2026-12-25:** the folder of the first planning was not on this machine. The new spec is written from this issue and keeps each decision above. New: a saved time that is later than now counts as no time.
- **Applied from the review of the new plan:** the band is drawn again after a session took a newer record; a test for one read and no write on an idle tick (Copilot CLI).
- **Rejected in that review:** a write that checks and sets in one step (Copilot CLI): decided above, for a race of a few milliseconds that the next answer corrects. A time for the limits at the start (Copilot CLI): each answer saves its limits, so the saved record is never older than the last answer.
- **Changed by `/speckit-analyze`:** the clock just after the read of the record decides if a saved time is in the future; limits that a session has at its start win over the saved ones, as today; a record with the same time counts as older; a list with no limit that can be read changes nothing.
- **Rejected in round 2 of that review** (Copilot CLI): two sessions that get an answer in the same millisecond can show two readings. The next answer corrects it.

Analyze: clean after 1 passes; left: none

Plan review: 2 rounds, Codex not available (usage limit), Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

Spec: .specify/specs/016-newest-saved-limits-reading/

***

**Comment** by `tmathura`, 2026-12-09T23:09:05Z, https://github.com/tmathura/claude-runway/issues/16#issuecomment-7568901231

workflow-auto: waits for the owner

**Where it stopped:** Step 4, plan review round 2 of the Spec Kit plan in `.specify/specs/016-newest-saved-limits-reading/` (branch `feature/16-newest-saved-limits-reading`, worktree `.claude/worktrees/feature-16-newest-saved-limits-reading`, spec files not committed yet). No code is written and there is no PR.

**Why:** the Codex plan review call of round 2 stayed in its "starting" phase for more than 30 minutes (round 1 took about 2 minutes), so it was stopped. By the workflow rules ("Background calls"), a reviewer whose call was stopped is not ready for the rest of the ticket, and workflow-auto holds a ticket whose reviewer is not ready. Copilot's round 2 findings are applied to the spec files.

**Decision needed:**

- **Run the plan review round 2 again with Codex, then go on (Recommended).** The stop came from the review tool, not from the plan.
- Go on without the Codex round 2 review, and let the code review round find what it would have found.
- Stop the ticket.

Answer with a comment that starts with `decision:`, then remove the `question` label. Only a comment from the repo owner counts.

***

**Comment** by `tmathura`, 2026-12-26T05:47:50Z, https://github.com/tmathura/claude-runway/issues/16#issuecomment-8085879202

The hold of 2026-12-09 is over. On 2026-12-25 the owner told the running session to go on with every ticket and to take the recommended option. The spec folder of the first planning was never pushed and is not on this machine, so the spec is written again from this issue. Codex is at its usage limit until 2026-12-30, so the ticket goes on without it. Copilot CLI, `code-review`, Copilot on GitHub and CI still check it.

***

**Comment** by `tmathura`, 2026-12-26T05:47:52Z, https://github.com/tmathura/claude-runway/issues/16#issuecomment-8085879643

Plan review round 1 (2026-12-25): Copilot CLI needs-attention, 4 findings, on the new spec. Codex: not available (usage limit).

fixed: Copilot CLI: the band must be drawn again after a session took a newer record. The plan and a test say so now.
fixed: Copilot CLI: no test showed that an idle tick does one read and no write. There is a task for it now.
rejected: Copilot CLI: a write that checks and sets in one step: rare case: a race of a few milliseconds that the next answer corrects (research.md, section 4).
rejected: Copilot CLI: a time for the limits at the start of a session: by design: each answer saves its limits, so the saved record is never older than the last answer (research.md, section 2).

***

**Comment** by `tmathura`, 2026-12-26T05:47:53Z, https://github.com/tmathura/claude-runway/issues/16#issuecomment-8085880055

Plan review round 2 (2026-12-26): Copilot CLI needs-attention, 1 finding. Codex: not available (usage limit). Before this round, three passes of `/speckit-analyze` changed the spec: which clock decides that a time is in the future, the limits at the start, and two saves at the same time.

rejected: Copilot CLI: two sessions that get an answer in the same millisecond can show two readings: rare case: the next answer corrects it (research.md, section 4).

loop ended: no finding changed a requirement or a contract
