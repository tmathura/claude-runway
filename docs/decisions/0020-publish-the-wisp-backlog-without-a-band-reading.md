# 0020. Publish the releases of #211 to #224 without a band reading

- Status: accepted
- Date: 2026-12-27
- Source: the owner in the chat of the `workflow-auto` run of 2026-12-27. Written in ticket #213. No ticket recorded this decision.

## Context

The constitution (Principle V) asks that the owner reads the band in a real session before each release. The backlog #211 to #224 has 14 tickets, and most of them are releases. The owner wanted the run to go on during the night, with no questions.

## Options considered

- **The owner reads the band for each release** (`--ask-band`). This is the rule. The run would wait for the owner at each release.
- **Publish without the reading, for this backlog only.** Chosen by the owner, as in [0019](0019-publish-the-band-backlog-without-a-band-reading.md).

## Decision

The owner said that they do not want to check the band, and that the releases are to be published automatically. This holds for the releases of #211 to #224, and for a fix ticket that one of these releases needs.

The run table of each of these releases gives step 3 the result `unsure`, with a note that nobody read the band. The other steps (validate, the hooks tests, the CI run) must still pass. A security concern still stops a ticket.

## Consequences

- Nobody has seen these versions of the band in a real session when they are published. A fault in the look of the band can reach users.
- This is an exception to [0014](0014-no-release-without-its-own-band-reading.md) for the releases that are named above. Record 0014 stays accepted, and it holds again for every later release, as does the constitution.
- The owner can still read the band later. A fault then gets a new ticket and a new patch release.
