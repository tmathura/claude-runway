# 0027. Publish version 1.1.0 without a band reading

- Status: accepted
- Date: 2026-12-28
- Source: the owner in the chat of 2026-12-28. Written in ticket [#260](https://github.com/tmathura/claude-runway/issues/260). No ticket recorded this decision.

## Context

The constitution (Principle V) asks that the owner reads the band in a real session before each release. On 2026-12-28 the owner looked at the band of version 1.0.1 and said that the numbers are right. Then the owner agreed to ticket #260 as one ticket with all six reactions, and to version 1.1.0 with no band check at its end.

## Options considered

- **Wait until the owner reads the band of 1.1.0.** This is the rule. The release would wait for the owner.
- **Publish without the reading, for this version only.** Chosen by the owner, as in [0025](0025-publish-1-0-0-without-a-band-reading.md).

## Decision

Version 1.1.0 is published without a reading of its own band. It adds the mouse to the wisp and changes no figure of the band.

The run table gives step 3 the result `unsure`, with a note that nobody read the band of 1.1.0. The other steps (validate, the hooks tests, the CI run) must still pass. A security concern still stops the release.

## Consequences

- Claude tried the mouse in a hidden terminal on Windows, with made-up figures. No person has tried it when it is published.
- This is an exception to [0014](0014-no-release-without-its-own-band-reading.md) for version 1.1.0 only. Record 0014 stays accepted, and it holds for every later release.
