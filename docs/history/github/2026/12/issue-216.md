---
kind: "issue"
number: 216
title: "Show a short message when a limit is about to run out"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-26T19:36:09Z"
closed_at: "2026-12-27T03:59:09Z"
url: "https://github.com/tmathura/claude-runway/issues/216"
headings: ["Problem","Expected behaviour","Solution requirements","Decision","Acceptance criteria","Plan comparison"]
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

## Plan comparison

Codex, Copilot CLI and Claude each planned this. The two reviewers saw the issue text and the code of #214 only.

- **Same in all three:** the red state of the parts that the band has already, with no second set of limits. The window is saved before the message shows, with its name and reset time only. The context is remembered in the session, until a compaction or `/clear`. One boolean option, on by default. A decision record. A minor release.
- **Where the logic is:** Copilot CLI: a new pure file, `alerts.ts`. Codex: in `runway.ts`. Taken: the pure file, as the conventions ask.
- **Two sessions at the same instant:** Codex wants a write that depends on what was read, and a higher lowest version of Claude Code for it. Not taken: people with an older version would lose the whole mod, and the case costs one message more. It is written in the spec.
- **The most urgent:** Codex: a reached limit first, then the order of the band. Copilot CLI: the order of the band. Taken: a reached limit, then the limit that ends first, then the context.
- **Added by Claude:** the saved list can hold more than one window of the same name, so that two accounts do not bring the message back at each tick. No look at the context between a compaction and the next answer, because the count is then an old one.
- **Added by the plan review:** an entry stays saved for one minute after its reset time. Every tick looks for a red part. The context is marked before its message shows, so that a message that fails is not tried again. The figures of the context move to one function that the band and the message both use.

Analyze: clean after 14 passes; left: none

Plan review: 3 rounds, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

Spec: .specify/specs/216-message-when-red/

***

**Comment** by `tmathura`, 2026-12-27T02:56:49Z, https://github.com/tmathura/claude-runway/issues/216#issuecomment-8110303291

Plan review round 1 (2026-12-27): Codex needs-attention, 4 findings; Copilot CLI needs-attention, 2 findings

fixed: Codex: two sessions that write at the same instant for different windows can lose an entry, and the message comes once more later. The limit in FR-002, its edge case and the research name this now. The store of the lowest supported version has no write that depends on what was read.

fixed: Codex: the hooks tests do not prove that a person sees the message. A task was added: look at a message in a hidden terminal, and name in the PR what nobody has seen.

rejected: Codex: two accounts with the same window and reset times less than one minute apart give one message: rare case: the mod has no id of an account, and the constitution allows only figures. The spec names the case now.

rejected: Codex: an answer of the old conversation that ends after `/clear` can give the message of the old context: rare case: the band itself shows that count then, as it does on `main`, and the message follows the band.

rejected: Copilot CLI: the check across sessions is not one step: by design: it needs a higher lowest version of Claude Code, and people with an older version would lose the whole mod. The spec names the limit.

rejected: Copilot CLI: a message that fails is not tried again: by design: the window is saved first, so that a message can never come at each tick. The band shows the part in red. The spec says it now.

***

**Comment** by `tmathura`, 2026-12-27T03:02:27Z, https://github.com/tmathura/claude-runway/issues/216#issuecomment-8110397790

Plan review round 2 (2026-12-27): Codex needs-attention, 2 findings; Copilot CLI needs-attention, 3 findings

fixed: Codex: a tick after a saved reading would not look for a red part. The plan says now that every tick looks, with a test for it.

fixed: Codex: an entry that goes exactly at its reset time can bring the message of the same window again, when a later reading names a reset time some seconds later. FR-008 keeps the entry for one minute more.

fixed: Copilot CLI: a limit does not turn red because its end comes closer. With no new reading, it turns red only when its forecast starts. The edge case and the test say this now.

fixed: Copilot CLI: no test covered the sound. The API has no option for a sound, and the test checks now that the message has only the time as an option.

rejected: Copilot CLI: a message on the screen breaks "MUST NOT send a message" in Principle I: by design: the decision in the issue says that this rule is about messages to the session. A message on the screen leaves the conversation and the model untouched.

rejected: Copilot CLI: nobody looks at a message in the desktop app and in VS Code: by design: the owner releases these tickets without a look at the band (decision record 0020), and the PR names each surface that nobody has seen.

***

**Comment** by `tmathura`, 2026-12-27T03:05:23Z, https://github.com/tmathura/claude-runway/issues/216#issuecomment-8110448285

Plan review round 3 (2026-12-27): Codex needs-attention, 2 findings; Copilot CLI needs-attention, 1 finding

fixed: Copilot CLI: the plan did not say that the context is marked as told before its message shows, and no test covered a message of the context that fails. Both are there now.

fixed: Codex: the edge case promised a message within 30 seconds, but a look that is still busy can move it to the next tick. The edge case names the next tick now, by FR-006.

rejected: Codex: after a compaction, an answer that brings cache counts and no count of the context can bring the message of the old count again: rare case: the band itself shows that old count in red then, as it does on `main`, and the message follows the band.
