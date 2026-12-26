---
kind: "issue"
number: 216
title: "Show a short message when a limit is about to run out"
state: "open"
state_reason: null
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-26T19:36:09Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/216"
headings: ["Problem","Expected behaviour","Solution requirements","Decision","Acceptance criteria"]
---

# Issue #216: Show a short message when a limit is about to run out

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-26T19:36:09Z, https://github.com/tmathura/claude-runway/issues/216

## Problem

The band warns with colour only. A person who does not look at the band, or whose band is collapsed, can reach a limit with no notice.

[claude-deck](https://github.com/nvr0x5/claude-deck) shows a toast (a short message that goes away by itself) when a limit is on pace to run out, at 80% and at 90%, and when the context passes 60% and 85%. Each limit message comes once for each window, across all sessions.

## Expected behaviour

When a part turns red for a limit or for the context, one short message says so, once.

## Solution requirements

- Follow "Decision" below. Write a decision record that names record 0016 and says why this case is different.
- Use the red states that the band has already. Add no second set of limits.
- One message for each limit window, across all open sessions on the computer. One for the context until the next compaction or `/clear`.
- Keep only window names and times in the local storage, as Principle I allows.
- Two messages that are due at the same time: show only the most urgent one.
- No sound. No message in a run with no person at the prompt. No message for a saved reading at the start of a session when that window had its message already.
- An error in the message must not stop the hook that saves the limits.
- Update `docs/configuration.md` ("What the mod keeps") and the mod's README. Credit the idea in `NOTICE`.

## Decision

The owner asked for the recommended answers on 2026-12-26. These are the answers:

- **Build it: yes.** Record 0016 dropped a message for a share that jumps, and its reason was not recorded. A jump is only news. A red part means that the person must act soon, and a person who does not look at the band misses it.
- **On by default, with one option in `/config` to turn it off.** It comes at most once for each window, so it is rare. A person must still be able to stop a message that interrupts. claude-deck can turn its alerts off too.
- **Red only.** Yellow stays a colour in the band. No message at fixed shares such as 80% and 90%.
- **The band stays the main place.** The message goes away by itself, so it says nothing that the band does not show. Guides for such messages say the same: show [one at a time](https://eui.elastic.co/docs/components/display/toast/), and do not use them as the only place for something important.
- **It stays for 8 seconds.** The default of Claude Code is 4 seconds, which is short for a person who is reading something else.
- **It does not break Principle I.** "MUST NOT send a message" is about messages to the session. `$.ui.toast` leaves the transcript and the model untouched. The spec says this in its Constitution Check.
- **#213 comes first.** Today the 7-day forecast can warn too early in the week, and a false red would give a message.

## Acceptance criteria

- [ ] A decision record holds the decision and names record 0016.
- [ ] With the option off, there is no message, and the band is the same.
- [ ] A limit that turns red gives one message. More readings in the same window give none.
- [ ] A second session gives no message for the same window.
- [ ] A new window can give a message again.
- [ ] The context gives one message, and can give one again after a compaction.
- [ ] Hooks tests cover these cases and a failed message.
- [ ] The change is a minor release, with its `CHANGELOG.md` entry.

Depends on #213
