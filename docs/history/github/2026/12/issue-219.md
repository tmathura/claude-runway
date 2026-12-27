---
kind: "issue"
number: 219
title: "Keep the band still for people who asked for less motion"
state: "closed"
state_reason: "completed"
labels: ["accessibility","enhancement"]
author: "tmathura"
created_at: "2026-12-26T19:36:19Z"
closed_at: "2026-12-27T09:30:43Z"
url: "https://github.com/tmathura/claude-runway/issues/219"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
---

# Issue #219: Keep the band still for people who asked for less motion

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-26T19:36:19Z, https://github.com/tmathura/claude-runway/issues/219

## Problem

The band has three short animations: the burn of the 5-hour share, the pulse of `ends in` and the bar that empties. They run for everybody, also for a person who wants less motion on the screen. Nothing in `plugins/runway/hooks/runway.ts` lets a person turn them off.

[claude-deck](https://github.com/nvr0x5/claude-deck) stops the motion of its desktop drawings for these people. The wisp (#223) needs the same rule.

**Changed on 2026-12-27:** the first plan read the choice "Reduce motion" of Claude Code with `$.config.list()`. That call has no filter. It gives the mod every row of the settings menu, also free text of other plugins, and Principle I of the constitution allows only figures. The mod now gets an option of its own. The owner answered this in chat: go on with the recommended option.

## Expected behaviour

A person turns on `Less motion` in `/config` and sees a band that changes only when a figure changes.

## Solution requirements

- Add one option to the mod, on or off, with the title `Less motion`. It is off by default.
- The mod reads only this option of its own. It does not read "Reduce motion" of Claude Code, a setting of the system, a file or another plugin. Say in `docs/configuration.md` that a person who has "Reduce motion" on must turn on this option too, and why.
- With the option on, start no animation timer. Every text, colour and figure still shows its last state at once.
- With the option off, or with a missing or unknown value, the band is the same as today.
- The slow redraw every 30 seconds stays, because it brings new figures.
- The later tickets of the wisp use the same option (#223).

## Acceptance criteria

- [ ] `/config` has the option `Less motion`, off by default.
- [ ] With the option on, a prompt that takes 3 points, a high recent pace and a reset start no animation timer.
- [ ] With the option on, the band shows the new figures and the red `ends in` at once.
- [ ] With the option off, the present animation tests still pass with no change.
- [ ] The mod does not call `$.config`.
- [ ] `docs/configuration.md` names the option and says that "Reduce motion" of Claude Code does not turn it on.
- [ ] The change is a release, with its `CHANGELOG.md` entry.


## Plan comparison

Codex and Copilot CLI each wrote a plan from the task alone. Both plans agree with the merged plan on the option `lessMotion`, off by default, on the docs, the tests and the version 0.17.0.

- **Where the option acts:** one check, `canPlay`, at each place that starts an animation, as Codex planned. Copilot CLI planned a `play` that jumps to the last frame. The option would then have to go through every function between the hook and `play`.
- **From Codex:** the tests also cover a reading of another session, which comes with the look every 30 seconds, and `NOTICE` credits claude-deck for the idea.
- **Not taken from Codex:** a new line in Principle I. The mod has three options of its own already, and their plans passed the principle.
- **Changed in the plan review:** `ends in` stays red only while the forecast is urgent, as today. The tests cover each event that can start an animation. A test fails when the code of the mod names one of the two ways to the setting.
- **Changed in the work:** the plan review rejected a test for the entry in `plugin.json` (Copilot CLI). The work showed that Copilot CLI was right, so a test now compares the options in the code with the ones in `plugin.json`. A value that is not on or off never reaches the mod, because Claude Code then does not load it.

Analyze: clean after 7 passes; left: none

Plan review: 2 rounds, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

Spec: .specify/specs/219-option-for-less-motion/

***

**Comment** by `tmathura`, 2026-12-27T00:14:14Z, https://github.com/tmathura/claude-runway/issues/219#issuecomment-8107220111

workflow-auto: waits for the owner

No branch and no code yet. The plan stopped at the Constitution Check.

question: May the mod read the "Reduce motion" setting, and how?

Facts:

- This issue asks for `$.config.list()`. Principle I of the constitution says that the mod must read only the figures that Claude Code gives it (token counts, limits, cost, the model id, the agents). A setting is no such figure. The principle also says that a feature that needs more must change the principle first, in its own ticket.
- `$.config.list()` has no filter. It returns every row of the settings menu with its value, also the option values of other plugins, which can be free text. The mod would use one row, but it would get all of them. Options that a plugin marks as secret are not in the menu.
- Principle I is what makes the mod safe to leave on in every session, so a run does not change it without the owner.

Options:

1. **An option of the mod itself (recommended).** The mod gets an option for less motion, off by default. The mod then reads only its own option and no other setting. A person must set it once more, next to the setting of Claude Code. This issue then changes its first requirement, and Principle I gets a line that allows the mod's own options.
2. **Change Principle I to allow one more reading.** A ticket adds this rule: the mod may call `$.config.list()`, may use only the row `reduceMotion`, and may not keep or show any other row. This issue then stays as it is.
3. **Leave the band as it is.** This issue is closed, and #223 needs another way to know who asked for less motion, or loses that rule.

#223 depends on this issue, and #224 depends on #223, so both wait too.

To answer: write a comment that starts with `decision:`, then remove the `question` label. Only a comment of the owner counts.

***

**Comment** by `tmathura`, 2026-12-27T09:04:31Z, https://github.com/tmathura/claude-runway/issues/219#issuecomment-8116512034

workflow-auto: the owner answered in chat

On 2026-12-27 the owner read this question with its options in the chat of the run, and told the run to go on until all tickets are done. Before that, the owner had said to take the recommended option when it has no security concern. So option 1 holds: the mod gets an option of its own for less motion, and reads no other setting.

One point differs from the text of option 1 above. Principle I needs no new line: the mod has three options of its own already (`alerts`, `workdays` and `wisp`), and their plans passed this principle.

This comment was written by the run.

***

**Comment** by `tmathura`, 2026-12-27T09:11:17Z, https://github.com/tmathura/claude-runway/issues/219#issuecomment-8116633960

Plan review round 1 (2026-12-27): Codex needs-attention, 3 findings; Copilot CLI needs-attention, 2 findings

fixed: Codex: `ends in` "stays red" is against the forecast that changes with time. The spec now says that it does not pulse, and a test covers the change to yellow

fixed: Codex: the spec does not say what happens when the option changes during an animation. It is an edge case now: Claude Code loads the mod again

fixed: Codex, Copilot CLI: the check for `$.config` covers one spelling. The test now looks for the word `config` in any form, and the list of calls of `claude plugin validate` is the second proof

rejected: Codex: a check of the switch in a real `/config` session: by design: loading a mod again is the work of Claude Code and the same for the three options that are released

rejected: Codex: a test with "Reduce motion" on and the option off: by design: the mod has no input for that setting, so there is nothing that a test could change

rejected: Copilot CLI: no test proves that the option in the manifest reaches the hook: wrong: the test kit reads each option through the manifest and fills in the defaults of the manifest

***

**Comment** by `tmathura`, 2026-12-27T09:14:04Z, https://github.com/tmathura/claude-runway/issues/219#issuecomment-8116683831

Plan review round 2 (2026-12-27): Codex needs-attention, 2 findings; Copilot CLI needs-attention, 1 finding

fixed: Codex: the tests could miss an animation that a measure starts. The pace and the reset now come from a turn, from a measure and from another session

fixed: Codex: the check for a settings call misses the `Client` element. The test now looks for `isMotionReduced` too

rejected: Copilot CLI: a call whose name is put together while the mod runs passes the check: rare case: the test guards against a mistake, and code that hides a call would stand out in the review
