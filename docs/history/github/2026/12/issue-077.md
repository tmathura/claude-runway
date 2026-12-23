---
kind: "issue"
number: 77
title: "Report a dropped Copilot re-request, and keep polling through a short gh outage"
state: "open"
state_reason: null
labels: ["bug"]
author: "tmathura"
created_at: "2026-12-23T20:18:24Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/77"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria"]
---

# Issue #77: Report a dropped Copilot re-request, and keep polling through a short gh outage

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-23T20:18:24Z, https://github.com/tmathura/claude-runway/issues/77

## Problem

Two faults in `.claude/skills/workflow-common/poll-reviews.mjs`:
- After a timeout, the loop asks Copilot again. The script takes the request time from the PR's own events (`:157-168`). A dropped request leaves no event, so the first request still counts, its `copilot_work_started` counts as a start, and the poll waits the full 30 minutes again. After three timeouts `workflow-auto` stops the whole run (`.claude/skills/workflow-auto/SKILL.md:223`).
- One failed `gh` call ends the poll with exit 2 (`:133-135`, `:154-156`). No call has a time limit, so a call that hangs blocks the poll.

The open #186 and #187 of copilot-plugin-cc describe the same faults.

## Expected behaviour

A dropped re-request is reported as exit 4 about 2 minutes after it was made. A short `gh` outage does not end the poll.

## Solution requirements

- Planning: Claude plan mode. No mod file changes, so this is not a release.
- Line numbers here are at commit `434fa2a`. Earlier tickets can move the text, so find it by its section.
- First check on a real PR whether a dropped `gh pr edit --add-reviewer "@copilot"` leaves a `review_requested` event. Write the result in the PR.
- Add an optional `--requested-at <UTC time>`. The start check and the 2-minute clock use it. A review of the head that lands between the two requests still counts. Read the reviews once more before exit 4. Without the option, nothing changes.
- A failed read is tried again at the next interval. Exit 2 comes after 10 minutes of failures in a row, with the last error. Bad arguments still give exit 2 at once. Limit each call to 120 seconds.
- When the tries run out while `gh` fails, end with exit 2, not with a timeout that blames a reviewer.
- Update the script's header, the PR review loop and the timeout row in `workflow-auto`.
- This ticket changes existing tests on purpose: the ones in `tests/poll-reviews.test.mjs` that expect exit 2 at the first failed read (`:503-517`).
- #59 changes the same script. Run one after the other.

## Acceptance criteria

- [ ] Tests: a dropped re-request gives exit 4 near 2 minutes; a review between the requests gives exit 0; without the option nothing changes.
- [ ] Tests: one failed read and then a success goes on; 10 minutes of failures give exit 2 with the error; a call that hangs is cut off.
- [ ] `npm run build`, `npm test` and `npm run check-version` pass.
