# 0019. Publish v0.2.0 and the releases of the band backlog without a band reading

- Status: accepted
- Date: 2026-12-26
- Source: the owner in the chat of the `workflow-auto` run of 2026-12-26. Written in ticket #17. No ticket recorded this decision.

## Context

The constitution (Principle V) asks that the owner reads the band in a real session before each release. The backlog run merged #16 and stopped, because v0.2.0 waited for that reading. Five more tickets waited for that release: #17, #21, #18, #19 and #20.

## Options considered

- **The owner reads the band for each release.** This is the rule, and Claude asked for it.
- **Publish without the reading, for this backlog only.** Chosen by the owner.

## Decision

The owner said to clear the backlog, to publish the releases, and that the band check can be skipped for that. This holds for v0.2.0 and for the releases of #17, #21, #18, #19 and #20.

The run table of each of these releases gives step 3 the result `unsure`, with a note that nobody read the band. The other steps (validate, the hooks tests, the CI run) must still pass.

## Consequences

- Nobody has seen these versions of the band in a real session when they are published. A fault in the look of the band can reach users.
- This is an exception to [0014](0014-no-release-without-its-own-band-reading.md) for the releases that are named above. Record 0014 stays accepted, and it holds again for every later release, as does the constitution.
- The owner can still read the band later. A fault then gets a new ticket and a new patch release.
