import { atom, read, update } from "claude-code";
import type { EngineInterface, Register } from "claude-code";

import { burnOf } from "./lib/burn";
import type { Burn } from "./lib/burn";
import { SEPARATOR, arrange, describe } from "./lib/layout";
import {
  EMPTY,
  savedAt,
  withAgents,
  withClear,
  withCompact,
  withMeasure,
  withNewer,
  withSaved,
  withStart,
  withTurn
} from "./lib/view";
import type { Style, View } from "./lib/view";

// Change the tag when the view's fields change: it declines what an earlier version stored.
const view = atom({ plugin: "runway", key: "view" } as const, EMPTY, { shape: "view-4" });

const SAVED_LIMITS = "limits";
const TICK_MS = 30_000;
const FRAME_MS = 150;

const LOOKS: Record<Style, { color?: string; dimColor?: boolean; bold?: boolean }> = {
  plain: {},
  dim: { dimColor: true },
  label: { color: "suggestion" },
  quiet: { color: "merged" },
  good: { color: "success" },
  warn: { color: "warning" },
  alert: { color: "error" },
  // The theme has no orange, and these can be read on a light and on a dark background.
  red: { color: "#e5341d" },
  orange: { color: "#d75f00" },
  yellow: { color: "#a87b00" },
  bold: { bold: true }
};

export const register: Register = (on) => {
  let timer: { cancel: () => void } | null = null;
  let hasSavedSinceTick = false;
  // The time of the last event that brought limits. An object, so that `follow` can set it.
  const lastOwn = { at: 0 };
  let burn: Burn | null = null;
  let burning: { cancel: () => void } | null = null;
  // Counts the starts and the ends, so that an answer from before one leaves the burn alone.
  let era = 0;

  const endBurn = () => {
    burning?.cancel();
    burning = null;
    burn = null;
  };

  on("session.start", async ($, e, next) => {
    era += 1;
    endBurn();
    const usage = await $.session.usage();
    const saved = await $.store.get(SAVED_LIMITS);
    const now = await $.clock.now();
    await update($, view, (before) => withStart(withSaved(before, saved, now), usage));
    await countAgents($);

    timer?.cancel();
    timer = null;
    // A run with no person at the prompt draws no band, and a timer could keep it from ending.
    if (e.isInteractive) {
      // The times in the band go on while nothing else changes, so the clock draws it again.
      timer = $.clock.every(TICK_MS, () => {
        $.ui.invalidate("ui.render");
        void countAgents($).catch(() => {});
        if (!hasSavedSinceTick) {
          void takeNewer($).catch(() => {});
        }
        hasSavedSinceTick = false;
      });
    }

    // A saved reading with no limit left in its window can never be shown again. The store is read
    // again first, because another session can have saved a new reading since. The delete comes
    // last: if it fails, the view and the timer already stand.
    if (isSpent(saved, now) && isSpent(await $.store.get(SAVED_LIMITS), now)) {
      await $.store.delete(SAVED_LIMITS);
    }

    return next(e);
  });

  on("session.end", async ($, e, next) => {
    era += 1;
    endBurn();
    // After /clear or a resume the process goes on with a new conversation, and no session.start
    // comes for it: the timer must go on, and the old conversation's figures must go.
    if (e.reason === "clear" || e.reason === "resume") {
      await update($, view, withClear);
    } else {
      timer?.cancel();
      timer = null;
    }

    return next(e);
  });

  on("session.measure", async ($, e, next) => {
    const now = await $.clock.now();
    if (await follow($, lastOwn, now, (before) => withMeasure(before, e, now))) {
      hasSavedSinceTick = true;
    }

    return next(e);
  });

  on("turn.complete", async ($, e, next) => {
    // A subagent's turn is not a prompt of the main thread: it changes the agents count only.
    if (e.agentId === undefined) {
      const ownEra = era;
      // Another session can save while the calls below run: its reading must be the later one.
      const now = await $.clock.now();
      const usage = await $.session.usage();
      const model = await $.session.model();
      const turn = { reading: usage, tokens: e.usage ?? null, now, model };
      const change = (before: View) => {
        const after = withTurn(before, turn);
        if (era !== ownEra) {
          return after;
        }
        // The write of this change draws the first frame. The change can run again, so it ends the
        // burn of its run before too.
        try {
          endBurn();
          // The slow timer runs only with a person at the prompt.
          const first = timer ? burnOf(before, after) : null;
          if (first) {
            burning = play($, first.frames, (frame) => {
              burn = frame < first.frames ? { ...first, frame } : null;
            });
          }
        } catch {
          burn = null;
        }
        return after;
      };
      if (await follow($, lastOwn, now, change)) {
        hasSavedSinceTick = true;
      }
    }
    await countAgents($);

    return next(e);
  });

  on("session.compact", async ($, e, next) => {
    const result = await next(e);
    // A compaction made ahead of time changes nothing yet, and one that was skipped never does.
    if (e.agentId === undefined && e.trigger !== "precompute" && result.messages) {
      await update($, view, withCompact);
    }

    return result;
  });

  on("ui.render", { component: "AbovePrompt" }, async ($, e, next) => {
    if (e.props.hasSurvey) {
      return next(e);
    }

    const now = await $.clock.now();
    const model = await $.session.model().catch(() => null);
    const facts = { now, model, isWorking: e.props.isWorking, burn };
    const parts = arrange(describe(await read($, view), facts), e.props.bodyColumns);
    if (parts.length === 0) {
      return next(e);
    }

    const { Box, Text } = $.ui.resolve(e);
    const row = parts.flatMap((part, index) => [
      ...(index > 0 ? [Text({ dimColor: true, children: SEPARATOR })] : []),
      ...part.runs.map((run) => Text({ ...LOOKS[run.style], children: run.text }))
    ]);

    return Box({ children: row });
  });
};

function isSpent(saved: unknown, now: number) {
  return saved !== undefined && withSaved(EMPTY, saved, now).limits.length === 0;
}

// Runs a short animation: show gets 0 at once, and then the next number at each redraw. At frames
// the animation is over.
function play($: EngineInterface, frames: number, show: (frame: number) => void) {
  let frame = 0;
  show(frame);
  const timer = $.clock.every(FRAME_MS, () => {
    frame += 1;
    if (frame >= frames) {
      timer.cancel();
    }
    show(frame);
    $.ui.invalidate("ui.render");
  });
  return timer;
}

async function countAgents($: EngineInterface) {
  const list = await $.agent.list();
  const before = await read($, view);
  // An idle session has the same agents at every tick: nothing is written for it.
  if (withAgents(before, list) !== before) {
    await update($, view, (now) => withAgents(now, list));
  }
}

async function takeNewer($: EngineInterface) {
  const saved = await $.store.get(SAVED_LIMITS);
  const now = await $.clock.now();
  const before = await read($, view);
  if (withNewer(before, saved, now) !== before) {
    await update($, view, (current) => withNewer(current, saved, now));
    // The draw of the tick came before the read.
    $.ui.invalidate("ui.render");
  }
}

// Updates the view, and keeps the saved limits in step: the other sessions read them, and a new one
// does so before its own first answer brings a reading. Only a limit whose reset time is a date is
// saved: another session shows no other. The saved limits are deleted only when this update took
// the view's limits away. True means that this session saved a reading.
async function follow(
  $: EngineInterface,
  lastOwn: { at: number },
  at: number,
  change: (before: View) => View
): Promise<boolean> {
  let before = EMPTY;
  let after = EMPTY;
  // Only the change of this event counts here: a later event saves and deletes for itself.
  await update($, view, (current) => {
    before = current;
    after = change(current);
    if (after.ownAt === at) {
      lastOwn.at = at;
    }
    return after;
  });
  const lasting = after.limits.filter((limit) => !Number.isNaN(Date.parse(limit.resetsAt ?? "")));
  const isGone = before.limits.length > 0 && after.limits.length === 0;
  if (after.ownAt !== at || (lasting.length === 0 && !isGone)) {
    return false;
  }

  const saved = await $.store.get(SAVED_LIMITS);
  // The clock is read after the store: a reading that was saved since the event is not in the future.
  const other = savedAt(saved, await $.clock.now());
  if (other !== null && other > at) {
    return false;
  }
  if (isGone) {
    await $.store.delete(SAVED_LIMITS);
    return false;
  }
  // A later event of this session can have taken the limits away since, and deleted the saved ones.
  // A read of the view would not tell: inside one event it shows one moment only.
  if (lastOwn.at > at) {
    return false;
  }
  await $.store.set(SAVED_LIMITS, { at, limits: lasting });
  return true;
}
