# Research: Give the red wisp a tall flame

Decisions for #257. The plan comparison is in the issue.

## §1 The drawing (2026-12-28)

The red drawing has an empty top row and three tips of the same height (`plugins/runway/hooks/lib/wisp.ts`). In a terminal
this looks like a cut. The other parts of the band do not cover it and do not cut it.

**Decision**: a tall flame in the middle and a small one on each side (FR-001 in [spec.md](spec.md)). The owner agreed to it
in chat.

**Rejected**: move the three tips one row up. Then it has almost the top of the wisp of a costly prompt, and the two differ
by little more than the colour.

## §2 The release level (2026-12-28)

**Decision**: a patch release, 1.0.1. It is a fix of a look that the owner reported as a defect. No option, part or state is
added.

**Rejected**: a minor release. Nothing new comes with it.
