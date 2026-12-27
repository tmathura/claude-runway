---
kind: "issue"
number: 211
title: "Take the life of the prompt cache from the figures that Claude Code reports"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-26T19:35:51Z"
closed_at: "2026-12-27T01:12:46Z"
url: "https://github.com/tmathura/claude-runway/issues/211"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
---

# Issue #211: Take the life of the prompt cache from the figures that Claude Code reports

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-26T19:35:51Z, https://github.com/tmathura/claude-runway/issues/211

## Problem

The `cache` part guesses how long the prompt cache lives. It takes 60 minutes when the account has a `five_hour` or `seven_day` limit, and 5 minutes on any other account (`LIFE_SUBSCRIPTION` and `LIFE_API_KEY`, `plugins/runway/hooks/lib/cache.ts`).

- The guess can be wrong. [token-weather-usage](https://github.com/augiefra/claude-mods) says that a subscription that is over its limit and uses paid credits gets 5 minutes, and that environment settings can change the life. The band then shows up to 60 minutes for a cache that is cold after 5.
- The guess is not needed for a turn that writes to the cache. In the type file of Claude Code 2.1.358, the token counts of a turn (`TurnUsage`) have `ephemeral_5m_input_tokens` and `ephemeral_1h_input_tokens`: the cache writes by lifetime. `docs/configuration.md` and the mod's README still say that the life is not reported.

## Expected behaviour

The countdown uses the life of the cache that the last turns really wrote. The guess of today stays only for a session that has no such figure yet.

## Solution requirements

- Read the two counts from the `usage` of `turn.complete`, which the mod reads already. Add no hook and do not read environment settings.
- Both counts are absent when no write named its life. Then keep the last life that this session saw. With none seen, use the guess of today.
- Decide in the plan which life counts when one turn has writes of both kinds, and say why.
- Decide in the plan what happens to the life that was seen after `/clear`, a resume and a change of the model.
- Check in the plan whether Claude Code 2.1.323, the oldest supported version, has the two counts. If not, the guess must still work there.
- The yellow state stays at one sixth of the life.
- If the fields of the view change, change its shape tag.
- Correct the text about the life in `docs/configuration.md` and in the mod's README.

## Acceptance criteria

- [ ] An account with limits whose turn wrote only 5-minute cache shows a countdown from 5 minutes.
- [ ] An account with no limits whose turn wrote only 1-hour cache shows a countdown from 60 minutes.
- [ ] A turn that only read the cache keeps the life that was seen before.
- [ ] With no reported life in the session, the band shows the same as today.
- [ ] An absent, negative or wrong count breaks nothing.
- [ ] `node --test` tests cover these cases, and a hooks test covers one case from an answer to the band.
- [ ] The change is a release, with its `CHANGELOG.md` entry.


## Plan comparison

- **All three plans agree:** one new field in the view for the life that was seen last, a new shape tag, the guess of today as the fallback, yellow at one sixth, no new hook. The life stays after a compaction and a change of the model.
- **Writes of both kinds in one turn:** all three take 5 minutes, because the first part of the cache is then cold after 5 minutes. Claude Code 2.1.323 has the same rule in its own code. In local usage figures of about 60,000 answers, none had both kinds.
- **The oldest supported version:** Codex could not check it, and Copilot CLI says that it does not have the counts. Checked in the published package of 2.1.323: the usage of `turn.complete` there has only the four token counts and the model. So the guess stays in use there.
- **What counts as a wrong pair:** Codex also wants whole numbers, and a sum that is not above all cache writes. Not taken: a pair counts when both are numbers of 0 or more, as the mod checks the other counts, and one is above 0.
- **`/clear` and a resume:** all three plans removed the life there. Changed by the plan review: it stays, because the account and its settings give the life, not the conversation. So a late answer of the old conversation cannot bring back a life that should be gone, and no guard is needed.
- **Added by the plan review:** the two counts stand on their own, so another wrong token count of the turn does not matter. The text rounds down as before: `cache 4m` from one millisecond after the answer.
- **Dropped:** the life inside the cache reading of a turn (Copilot CLI names it), because a compaction clears that reading.

Analyze: clean after 6 passes; left: none

Plan review: 2 rounds, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

Spec: .specify/specs/211-cache-life-from-figures/

***

**Comment** by `tmathura`, 2026-12-27T00:36:26Z, https://github.com/tmathura/claude-runway/issues/211#issuecomment-8107647821

Plan review round 1 (2026-12-27): Codex needs-attention, 3 findings; Copilot CLI needs-attention, 1 finding

fixed: Codex, Copilot CLI: an answer that ends after `/clear` or a resume could bring back the life that these remove. The life stays there now, because the account and its settings give it, not the conversation.

fixed: Codex: the success criterion did not say when the band shows `cache 5m`. It says now "at the moment of the answer", with the rounding and the redraw of today.

fixed: Codex: the spec did not say what an update of the mod does to a running session. It says now that the view starts empty, as after each change of its fields.

rejected: Codex: add a test for a stored view of the old shape: by design: Claude Code declines a value of another shape, and the mod has no code for it.

***

**Comment** by `tmathura`, 2026-12-27T00:39:06Z, https://github.com/tmathura/claude-runway/issues/211#issuecomment-8107696719

Plan review round 2 (2026-12-27): Codex needs-attention, 2 findings; Copilot CLI needs-attention, 1 finding

fixed: Copilot CLI: the plan took the life only from a turn whose other token counts were right. The two counts stand on their own now, as FR-002 says, and a test covers it.

fixed: Codex: the success criterion promised `cache 5m`, but the text rounds down, so it is `cache 4m` one millisecond after the answer. The criterion and a test say both now.

rejected: Codex: an older answer that ends after a newer one can replace its life: rare case: it needs a `/clear` within the seconds of an open answer and a change of the life between the two. The next answer that names a life corrects it, and the other cache figures on `main` work the same way.
