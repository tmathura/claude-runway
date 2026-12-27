import { atom, read, update } from "claude-code";
import type { EngineInterface, Register } from "claude-code";

import { alertsOf, untold, withTold } from "./lib/alerts";
import type { Alert } from "./lib/alerts";
import { burnOf } from "./lib/burn";
import type { Burn } from "./lib/burn";
import { WISP_COLUMNS, gridOf, groupsOf, hasRoom, inOneLine } from "./lib/grid";
import type { GridRun } from "./lib/grid";
import { SEPARATOR, arrange, columnsOf, describe, placeCard } from "./lib/layout";
import { PULSE_MS, cellsOf, drainsOf, goesOn, pulseSteps } from "./lib/limits";
import type { Drain } from "./lib/limits";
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
import type { Part, Run, Style, View } from "./lib/view";
import { drawings } from "./lib/wisp";

// Change the tag when the view's fields change: it declines what an earlier version stored.
const view = atom({ plugin: "runway", key: "view" } as const, EMPTY, { shape: "view-5" });

const SAVED_LIMITS = "limits";
const TOLD_WINDOWS = "alerts";
const TICK_MS = 30_000;
const FRAME_MS = 150;
const MESSAGE_MS = 8000;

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

type Pulse = { timer: { cancel: () => void } | null; isDim: boolean };
// askedAt is the start of the look that uses the store. contexts counts the times that the context
// started again.
type Talk = { askedAt: number | null; isContextTold: boolean; contexts: number; workdays: boolean };
type Emptying = { timer: { cancel: () => void } | null; drains: Drain[]; frame: number };

export const register: Register = (on, options) => {
  let timer: { cancel: () => void } | null = null;
  let hasSavedSinceTick = false;
  // The time of the last event that brought limits. An object, so that `follow` can set it.
  const lastOwn = { at: 0 };
  let burn: Burn | null = null;
  let burning: { cancel: () => void } | null = null;
  const pulse: Pulse = { timer: null, isDim: false };
  const emptying: Emptying = { timer: null, drains: [], frame: 0 };
  // Counts the starts and the ends, so that an event from before one leaves the animations alone.
  let era = 0;
  const workdays = options.workdays === true;
  // The surfaces whose last draw had the wisp.
  const wisps = new Set<string>();
  const talk: Talk = { askedAt: null, isContextTold: false, contexts: 0, workdays };

  const endBurn = () => {
    burning?.cancel();
    burning = null;
    burn = null;
  };

  // The slow timer runs only with a person at the prompt.
  const canTalk = () => options.alerts === true && timer !== null;
  const canPlay = () => timer !== null && options.lessMotion !== true;

  on("session.start", async ($, e, next) => {
    era += 1;
    endBurn();
    endPulse(pulse);
    endEmptying(emptying);
    const usage = await $.session.usage();
    const saved = await $.store.get(SAVED_LIMITS);
    const now = await $.clock.now();
    await update($, view, (before) => withStart(withSaved(before, saved, now), usage));
    forget(talk);
    const ownContexts = talk.contexts;
    await countAgents($);

    timer?.cancel();
    timer = null;
    // A run with no person at the prompt draws no band, and a timer could keep it from ending.
    if (e.isInteractive) {
      // The times in the band go on while nothing else changes, so the clock draws it again.
      timer = $.clock.every(TICK_MS, () => {
        $.ui.invalidate("ui.render");
        void countAgents($).catch(() => {});
        const tickContexts = talk.contexts;
        let ready = Promise.resolve();
        if (!hasSavedSinceTick) {
          const ownEra = era;
          const change = (before: View, saved: unknown, now: number) => {
            const after = withNewer(before, saved, now);
            if (era === ownEra && canPlay()) {
              setPulse($, pulse, before, after, now);
              setEmptying($, emptying, before, after);
            }
            return after;
          };
          ready = takeNewer($, change).catch(() => {});
        }
        void ready.then(() => {
          if (canTalk()) {
            void warn($, talk, tickContexts);
          }
        });
        hasSavedSinceTick = false;
      });
    }
    if (canTalk()) {
      void warn($, talk, ownContexts);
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
    endPulse(pulse);
    endEmptying(emptying);
    // After /clear or a resume the process goes on with a new conversation, and no session.start
    // comes for it: the timer must go on, and the old conversation's figures must go.
    if (e.reason === "clear" || e.reason === "resume") {
      await update($, view, withClear);
      forget(talk);
    } else {
      timer?.cancel();
      timer = null;
    }

    return next(e);
  });

  on("session.measure", async ($, e, next) => {
    const ownEra = era;
    const ownContexts = talk.contexts;
    const now = await $.clock.now();
    const change = (before: View) => {
      const after = withMeasure(before, e, now);
      if (era === ownEra && canPlay()) {
        setPulse($, pulse, before, after, now);
        setEmptying($, emptying, before, after);
      }
      return after;
    };
    if (await follow($, lastOwn, now, change)) {
      hasSavedSinceTick = true;
    }
    if (canTalk()) {
      void warn($, talk, ownContexts);
    }

    return next(e);
  });

  on("turn.complete", async ($, e, next) => {
    // A subagent's turn is not a prompt of the main thread: it changes the agents count only.
    if (e.agentId === undefined) {
      const ownEra = era;
      const ownContexts = talk.contexts;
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
          const first = canPlay() ? burnOf(before, after) : null;
          if (first) {
            burning = play($, FRAME_MS, first.frames, (frame) => {
              burn = frame < first.frames ? { ...first, frame } : null;
            });
          }
        } catch {
          burn = null;
        }
        if (canPlay()) {
          setPulse($, pulse, before, after, now);
          setEmptying($, emptying, before, after);
        }
        return after;
      };
      if (await follow($, lastOwn, now, change)) {
        hasSavedSinceTick = true;
      }
      if (canTalk()) {
        void warn($, talk, ownContexts);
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
      forget(talk);
    }

    return result;
  });

  on("ui.render", { component: "AbovePrompt" }, async ($, e, next) => {
    if (e.props.hasSurvey) {
      wisps.delete(e.surface);
      return next(e);
    }

    const now = await $.clock.now();
    const model = await $.session.model().catch(() => null);
    const { drains, frame } = emptying;
    const facts = { now, model, isWorking: e.props.isWorking, burn, isDim: pulse.isDim, drains, frame, workdays };
    const { bodyColumns: columns, maxRows, isCollapsed } = e.props;
    const all = describe(await read($, view), facts);
    // No wait may come between this and the draw: another draw of the surface would see no wisp.
    const hadWisp = wisps.delete(e.surface);
    const parts = arrange(all, columns);
    if (parts.length === 0) {
      return next(e);
    }

    const { Box, Text } = $.ui.resolve(e);
    const textsOf = (runs: Run[]) => runs.map((run) => Text({ ...LOOKS[run.style], children: run.text }));
    const partOf = (row: Part[], index: number, runs: Run[], room?: number) => {
      const part = row[index];
      if (!part?.details) {
        return textsOf(runs);
      }

      // The surface shows the card while the pointer is on the Box with the key.
      const card = Box({
        position: "absolute",
        bottom: 1,
        ...placeCard(row, index, room),
        flexDirection: "column",
        backgroundColor: "userMessageBackground",
        display: "none",
        hover: { display: "flex" },
        children: part.details.map((line) => Text({ children: line }))
      });
      return [Box({ key: part.id, children: [...textsOf(runs), card] })];
    };

    try {
      if (options.wisp === "water" && !isCollapsed && hasRoom(all, columns, maxRows, hadWisp)) {
        const room = columns - WISP_COLUMNS;
        const row = inOneLine(arrange(all, room), columns);
        // A letter that the font does not have can be wider than its cell. In these boxes it does not
        // move the drawing.
        const boxesOf = ([first, ...more]: [GridRun, ...GridRun[]]) => {
          const { text, color, backgroundColor } = first;
          if (color) {
            return [...text].map((dots) =>
              Box({ width: 1, flexShrink: 0, children: Text({ color, backgroundColor, children: dots }) })
            );
          }
          const runs = [first, ...more];
          const children = groupsOf(runs, (a, b) => a.part === b.part).flatMap((group) => {
            const texts = group.flatMap(({ style, text }) => (style ? [{ style, text }] : []));
            return partOf(row, group[0].part ?? -1, texts, room);
          });
          return [Box({ width: columnsOf(runs.map((run) => run.text).join("")), flexShrink: 0, children })];
        };
        const rows = gridOf(row, columns, drawings.calm).map((runs) =>
          Box({ minHeight: 1, children: groupsOf(runs, (a, b) => !a.color && !b.color).flatMap(boxesOf) })
        );
        const band = Box({ mono: true, flexDirection: "column", children: rows });
        wisps.add(e.surface);
        return band;
      }
    } catch {
      // The band goes on without the wisp.
    }

    const row = parts.flatMap((part, index) => [
      ...(index > 0 ? [Text({ dimColor: true, children: SEPARATOR })] : []),
      ...partOf(parts, index, part.runs, columns)
    ]);
    return Box({ children: row });
  });
};

// Call this after the view is written: a look must not see the old context with the new count.
function forget(talk: Talk) {
  talk.isContextTold = false;
  talk.contexts += 1;
}

// No event waits for a look. ownContexts is the count at the start of the event, because inside one
// event the view can be older than the count of now.
async function warn($: EngineInterface, talk: Talk, ownContexts: number) {
  let isAsking = false;
  try {
    const now = await $.clock.now();
    const alerts = alertsOf(await read($, view), now, talk.workdays);
    if (talk.askedAt !== null && now - talk.askedAt < TICK_MS) {
      return;
    }
    // While an older look waits for the store, a second call could undo what the first one saves.
    isAsking = talk.askedAt === null && alerts.some((alert) => alert.resetsAt !== null);
    if (isAsking) {
      talk.askedAt = now;
    }
    const news = isAsking ? await tell($, alerts, now) : [];
    if (await isLate($, now)) {
      return;
    }
    const context = alerts.find((alert) => alert.resetsAt === null);
    if (context && !talk.isContextTold && talk.contexts === ownContexts) {
      talk.isContextTold = true;
      news.push(context);
    }
    if (news[0]) {
      $.ui.toast(news[0].text, { timeoutMs: MESSAGE_MS });
    }
  } catch {
    // The band shows the part in red.
  } finally {
    if (isAsking) {
      talk.askedAt = null;
    }
  }
}

// The looks after a late one spoke in its place.
async function isLate($: EngineInterface, startedAt: number) {
  return (await $.clock.now()) - startedAt >= TICK_MS;
}

// Saves the red windows that had no message, and returns their alerts. A window that cannot be saved
// has none, because its message would come at each look.
async function tell($: EngineInterface, alerts: Alert[], now: number): Promise<Alert[]> {
  try {
    const saved = await $.store.get(TOLD_WINDOWS);
    const news = untold(alerts, saved, now);
    if (news.length > 0 && !(await isLate($, now))) {
      await $.store.set(TOLD_WINDOWS, withTold(saved, news, now));
    }
    return news;
  } catch {
    return [];
  }
}

function isSpent(saved: unknown, now: number) {
  return saved !== undefined && withSaved(EMPTY, saved, now).limits.length === 0;
}

// Runs a short animation: show gets 0 at once, and then the next number at each redraw. At frames
// the animation is over.
function play($: EngineInterface, ms: number, frames: number, show: (frame: number) => void) {
  let frame = 0;
  show(frame);
  const timer = $.clock.every(ms, () => {
    frame += 1;
    if (frame >= frames) {
      timer.cancel();
    }
    show(frame);
    $.ui.invalidate("ui.render");
  });
  return timer;
}

function endPulse(pulse: Pulse) {
  pulse.timer?.cancel();
  pulse.timer = null;
  pulse.isDim = false;
}

// A change of the view can run again, so each run leaves one timer at most. An error here must not
// stop the change.
function setPulse($: EngineInterface, pulse: Pulse, before: View, after: View, at: number) {
  try {
    const newest = after.recent.at(-1);
    // An event can be older than the newest reading, and the pace has no end at that time.
    const steps = pulseSteps(after.limits, after.recent, Math.max(at, newest?.at ?? at));
    const isNew = newest !== undefined && !before.recent.includes(newest);
    if (steps === 0 || isNew) {
      endPulse(pulse);
    }
    if (steps > 0 && isNew) {
      pulse.timer = play($, PULSE_MS, steps, (step) => {
        pulse.isDim = step < steps && step % 2 === 1;
      });
    }
  } catch {
    // Without a timer the end stays red.
  }
}

function endEmptying(emptying: Emptying) {
  emptying.timer?.cancel();
  emptying.timer = null;
  emptying.drains = [];
}

function setEmptying($: EngineInterface, emptying: Emptying, before: View, after: View) {
  try {
    const drains = drainsOf(before.limits, after.limits);
    if (drains.length > 0 || !emptying.drains.every((drain) => goesOn(drain, before.limits, after.limits))) {
      endEmptying(emptying);
    }
    if (drains.length > 0) {
      const frames = Math.max(...drains.map((drain) => drain.cells - cellsOf(drain.to)));
      emptying.timer = play($, FRAME_MS, frames, (frame) => {
        emptying.drains = frame < frames ? drains : [];
        emptying.frame = frame;
      });
    }
  } catch {
    // The change of the view goes on, with still bars.
    endEmptying(emptying);
  }
}

async function countAgents($: EngineInterface) {
  const list = await $.agent.list();
  const before = await read($, view);
  // An idle session has the same agents at every tick: nothing is written for it.
  if (withAgents(before, list) !== before) {
    await update($, view, (now) => withAgents(now, list));
  }
}

async function takeNewer($: EngineInterface, change: (before: View, saved: unknown, now: number) => View) {
  const saved = await $.store.get(SAVED_LIMITS);
  const now = await $.clock.now();
  const before = await read($, view);
  if (withNewer(before, saved, now) !== before) {
    await update($, view, (current) => change(current, saved, now));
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
