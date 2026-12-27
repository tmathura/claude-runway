# 0025. Publish version 1.0.0 without a band reading

- Status: accepted
- Date: 2026-12-27
- Source: the owner in the chat of 2026-12-27. Written in ticket [#253](https://github.com/tmathura/claude-runway/issues/253). No ticket recorded this decision.

## Context

The constitution (Principle V) asks that the owner reads the band in a real session before each release. On 2026-12-27 the owner compared the band of version 0.19.0 with `/usage`, `/context` and `/cost`, and the figures were right. Then the owner asked for ticket #253 and version 1.0.0, and was away while it was made.

## Options considered

- **Wait until the owner reads the band of 1.0.0.** This is the rule. The release would wait for the owner.
- **Publish without the reading, for this version only.** Chosen by the owner, as in [0020](0020-publish-the-wisp-backlog-without-a-band-reading.md).

## Decision

Version 1.0.0 is published without a reading of its own band. The functions that make the figures are the same as in 0.19.0: this version changes only where the texts are while the wisp shows.

The run table gives step 3 the result `unsure`, with a note that nobody read the band of 1.0.0. The other steps (validate, the hooks tests, the CI run) must still pass. A security concern still stops the release.

## Consequences

- Nobody has seen the new layout in a real session of their own when it is published. A fault in its look can reach users who turned the wisp on.
- This is an exception to [0014](0014-no-release-without-its-own-band-reading.md) for version 1.0.0 only. Record 0014 stays accepted, and it holds for every later release.
