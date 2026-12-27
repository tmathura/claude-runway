# Research: Take the life of the prompt cache from the reported figures

Decisions for #211. The plan comparison is in the issue.

## §1 Which versions report the life (2026-12-27)

**Decision**: read the two counts where they are there, and keep the guess for all other cases.

- The type file of Claude Code 2.1.358 has `ephemeral_5m_input_tokens` and `ephemeral_1h_input_tokens` in `TurnUsage`.
  Both are there, or none.
- The published package of 2.1.323, the oldest supported version, builds the usage of `turn.complete` from the four token
  counts and the model only. So it never has the two counts.

**Rejected**: a higher oldest version. The guess works there as before.

**Rejected**: the two counts matter only in a turn whose other token counts are right, as the first plan said. The life
is a figure of its own, and one wrong count must not bring the guess back (plan review, 2026-12-27).

## §2 A turn with both kinds (2026-12-27)

**Decision**: 5 minutes. A part of the cache is cold after that time, and the band must not say that all of it is warm.
Claude Code 2.1.323 has the same rule in its own code. The case is rare: in local usage figures of about 60,000 answers,
no answer had both kinds.

**Rejected**: the kind with the most tokens. It can show a warm cache when a part of it is cold.

## §3 How long the life stays (2026-12-27)

| Event | The life | Why |
| --- | --- | --- |
| A compaction | Stays | The account and its settings give the life, not the conversation. |
| A change of the model | Stays | The same. Until the next answer, the part says that the model changed. |
| `/clear`, a resume | Stays | The same, and the process goes on. No cache time shows before the first answer. |

**Rejected**: the life goes after `/clear` and a resume, as the first plan said. Then a first answer that only reads the
cache would show the guess, although the session knows better. Also an answer that ends after `/clear` would bring the
life back, which both reviewers of the plan found.

**Rejected**: the life inside the cache reading of a turn. A compaction removes that reading, and the life with it.
