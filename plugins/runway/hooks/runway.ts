import { atom, read, update } from "claude-code";
import type { BoxProps, EngineInterface, Register } from "claude-code";

import { ANNOYED, COSTLY, RACE_FRAMES, actOf, clickScenes, raceScene, stateOf } from "./lib/acts";
import type { Scene, WispState } from "./lib/acts";
import { alertsOf, untold, withTold } from "./lib/alerts";
import type { Alert } from "./lib/alerts";
import { burnOf } from "./lib/burn";
import type { Burn } from "./lib/burn";
import { WISP_COLUMNS, gridOf, groupsOf, hasRoom, inOneLine, roomsOf, rowsOf, wayOf } from "./lib/grid";
import type { GridRun } from "./lib/grid";
import { SEPARATOR, arrange, columnsOf, describe, placeCard, startOf } from "./lib/layout";
import { PULSE_MS, cellsOf, drainsOf, goesOn, pulseSteps } from "./lib/limits";
import type { Drain } from "./lib/limits";
import { KINDS, NO_CLICKS, keptKind, nextKind, poked, reasonOf } from "./lib/poke";
import type { Clicks, Reaction } from "./lib/poke";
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
import { elementOf } from "./lib/wisp";

// Change the tag when the view's fields change: it declines what an earlier version stored.
const view = atom({ plugin: "runway", key: "view" } as const, EMPTY, { shape: "view-5" });

const SAVED_LIMITS = "limits";
const TOLD_WINDOWS = "alerts";
const PICKED_KIND = "wisp";
const TICK_MS = 30_000;
const FRAME_MS = 150;
const MESSAGE_MS = 8000;
// Claude Code keeps one column of the button for its bar.
const BUTTON_COLUMNS = WISP_COLUMNS - 1;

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
type Click = { does: Reaction; scenes: Scene[] };
// A surface that shows the wisp. No state means that the next one comes with no move. At rest there is
// no frame. A click that plays takes the place of the move of the state.
type Wisp = {
  timer: { cancel: () => void } | null;
  state: WispState | null;
  frame: number | null;
  clicks: Clicks;
  click: Click | null;
};
// The costly prompt or the race, on the surfaces that showed the wisp when it started.
type WispEvent = {
  timer: { cancel: () => void } | null;
  name: "costly" | "race" | null;
  frame: number;
  surfaces: Set<string>;
};
type Wisps = { shown: Map<string, Wisp>; event: WispEvent };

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
  const wisps: Wisps = { shown: new Map(), event: { timer: null, name: null, frame: 0, surfaces: new Set() } };
  const talk: Talk = { askedAt: null, isContextTold: false, contexts: 0, workdays };
  const option = KINDS.findIndex((name) => name === options.wisp);
  let kind = option;
  // Counts the starts and the clicks on `change`: an answer of the store for an older one comes too late.
  let kindEra = 0;

  // The scenes of a click are drawings of the old kind, so they end.
  const takeKind = (newKind: number) => {
    kind = newKind;
    wisps.shown.forEach(endMove);
  };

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
    endMoves(wisps);
    // The band does not wait for the kind. A new conversation has no look of its own, so it keeps this one.
    kindEra += 1;
    const ownKindEra = kindEra;
    const isLast = () => kindEra === ownKindEra;
    const look = pickedKind($, option, isLast)
      .then((picked) => {
        if (picked !== null && picked !== kind && isLast()) {
          takeKind(picked);
          $.ui.invalidate("ui.render");
        }
      })
      .catch(() => {});
    const usage = await $.session.usage();
    const saved = await $.store.get(SAVED_LIMITS);
    const now = await $.clock.now();
    await update($, view, (before) => withStart(withSaved(before, saved, now), usage));
    forget(talk);
    forgetStates($, wisps);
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
              setEmptying($, emptying, wisps, before, after);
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

    // A very short session must not end before an old pick is deleted.
    await look;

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
    endMoves(wisps);
    // After /clear or a resume the process goes on with a new conversation, and no session.start
    // comes for it: the timer must go on, and the old conversation's figures must go.
    if (e.reason === "clear" || e.reason === "resume") {
      await update($, view, withClear);
      forget(talk);
      forgetStates($, wisps);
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
        setEmptying($, emptying, wisps, before, after);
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
          if (wisps.event.name === "costly") {
            endEvent(wisps.event);
          }
          const first = canPlay() ? burnOf(before, after) : null;
          if (first) {
            burning = play($, FRAME_MS, first.frames, (frame) => {
              burn = frame < first.frames ? { ...first, frame } : null;
            });
            // The limits of an answer can come before the end of its turn, and their race goes on.
            if (wisps.event.name !== "race") {
              startEvent($, wisps, "costly", COSTLY.length);
            }
          }
        } catch {
          burn = null;
        }
        if (canPlay()) {
          setPulse($, pulse, before, after, now);
          // A race that starts here ends the act of the costly prompt.
          setEmptying($, emptying, wisps, before, after);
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
      leave(wisps, e.surface);
      return next(e);
    }

    const ownContexts = talk.contexts;
    const now = await $.clock.now();
    const model = await $.session.model().catch(() => null);
    const { drains, frame } = emptying;
    const facts = { now, model, isWorking: e.props.isWorking, burn, isDim: pulse.isDim, drains, frame, workdays };
    const { bodyColumns: columns, maxRows, isCollapsed } = e.props;
    const current = await read($, view);
    const all = describe(current, facts);
    // No wait may come after this. A draw from before a new context leaves the wisp of the new one alone.
    const isOwn = talk.contexts === ownContexts;
    const parts = arrange(all, columns);
    if (parts.length === 0) {
      if (isOwn) {
        leave(wisps, e.surface);
      }
      return next(e);
    }

    const { Box, Text, Button } = $.ui.resolve(e);
    const textsOf = (runs: Run[]) => runs.map((run) => Text({ ...LOOKS[run.style], children: run.text }));
    const cardOf = (
      details: string[],
      place: BoxProps,
      group?: BoxProps["hover"],
      more: ReturnType<typeof Button>[] = []
    ) =>
      Box({
        position: "absolute",
        ...place,
        flexDirection: "column",
        backgroundColor: "userMessageBackground",
        display: "none",
        hover: { ...group, display: "flex" },
        children: [...details.map((line) => Text({ children: line })), ...more]
      });
    const partOf = (row: Part[], index: number, runs: Run[], room?: number, isCardApart = false) => {
      const part = row[index];
      if (!part?.details) {
        return textsOf(runs);
      }
      if (isCardApart) {
        return [Box({ key: part.id, hover: { scope: part.id }, children: textsOf(runs) })];
      }

      // The surface shows the card while the pointer is on the Box with the key.
      const card = cardOf(part.details, { bottom: 1, ...placeCard(row, index, room) });
      return [Box({ key: part.id, children: [...textsOf(runs), card] })];
    };

    const element = elementOf(KINDS[kind]);
    try {
      if (element && !isCollapsed && hasRoom(all, columns, maxRows, current.agents.running, wisps.shown.has(e.surface))) {
        const room = columns - WISP_COLUMNS;
        const state = stateOf(all, current, e.props.isWorking, now);
        const { moves, still } = actOf(state, current.agents.running, element);
        if (isOwn) {
          showState($, wisps, e.surface, state, canPlay() ? moves.length : 0);
        }
        const { shown, event } = wisps;
        const wisp = shown.get(e.surface);
        const playing = event.surfaces.has(e.surface) ? event.name : null;
        const rooms = roomsOf(columns, current.agents.running);
        let rows = rowsOf(all).map((row, y) => inOneLine(arrange(row, rooms[y]), columns));
        const playedMoves = wisp?.click?.scenes ?? moves;
        let scene = playedMoves[wisp?.frame ?? playedMoves.length] ?? still;
        if (playing === "costly") {
          scene = COSTLY[event.frame] ?? still;
        } else if (playing === "race") {
          scene = raceScene(event.frame, wayOf(rows, columns), element);
          // The race can cut a part in two, and a card needs one Box for its part.
          rows = rows.map((row) => row.map((part) => ({ ...part, details: undefined })));
        }
        // Below the last row there is no row of the band for a card.
        const opensDown = (y: number) => y < rows.length - 1;
        // A letter that the font does not have can be wider than its cell. In these boxes it does not
        // move the drawing.
        const boxesOf = ([first, ...more]: [GridRun, ...GridRun[]], y: number) => {
          const { text, color, backgroundColor } = first;
          if (color) {
            return [...text].map((dots) =>
              Box({ width: 1, flexShrink: 0, children: Text({ color, backgroundColor, children: dots }) })
            );
          }
          const runs = [first, ...more];
          const children = groupsOf(runs, (a, b) => a.part === b.part).flatMap((group) => {
            const texts = group.flatMap(({ style, text }) => (style ? [{ style, text }] : []));
            return partOf(rows[y] ?? [], group[0].part ?? -1, texts, room, opensDown(y));
          });
          return [Box({ width: columnsOf(runs.map((run) => run.text).join("")), flexShrink: 0, children })];
        };
        const lineOf = (runs: GridRun[], y: number) =>
          Box({
            minHeight: 1,
            children: groupsOf(runs, (a, b) => !a.color && !b.color).flatMap((group) => boxesOf(group, y))
          });
        const lines = gridOf(rows, columns, scene).map(lineOf);
        // The rows below would be painted over a card inside its part, so these cards come after all rows.
        const cards = rows.flatMap((row, y) =>
          row.flatMap((part, index) => {
            if (!part.details || !opensDown(y)) {
              return [];
            }
            const { width, left } = placeCard(row, index, room);
            return [cardOf(part.details, { top: y + 1, width, left: startOf(row, index) + left }, { scope: part.id })];
          })
        );
        // The surface shows the button and its card while the pointer is on the Box with the key. No hook
        // runs for the pointer.
        const pressable = (own: Wisp) => {
          const drawing = state === "calm" && own.frame === null ? element.eyesWide : scene;
          const isAnnoyed = own.click?.does === "annoyed";
          const texts = isAnnoyed ? ["Stop poking me"] : [reasonOf(state, current, all, facts), "Click me"];
          const width = Math.min(room, Math.max(...texts.map(columnsOf)));
          const cut = texts.map((text) => [...text].slice(0, width).join(""));
          // A press can come late: the session has ended, the wisp is gone or has another state or kind, or
          // something plays that a press must not end.
          const canPress = () =>
            timer !== null &&
            elementOf(KINDS[kind]) === element &&
            shown.get(e.surface) === own &&
            own.state === state &&
            !event.surfaces.has(e.surface) &&
            own.click?.does !== "annoyed";
          const scenesOf = (does: Reaction) => clickScenes(does, state, current.agents.running, element);
          const button = Button({
            key: "poke",
            label: "wisp",
            plain: true,
            onPress: async () => {
              try {
                const ownEra = era;
                const pressedAt = await $.clock.now();
                if (era === ownEra && canPress()) {
                  startClick($, own, pressedAt, canPlay(), scenesOf);
                }
              } catch {
                // The wisp goes on as it is.
              }
            },
            children: Box({
              flexDirection: "column",
              children: gridOf(rows.map(() => []), BUTTON_COLUMNS, drawing).map(lineOf)
            })
          });
          const changer = Button({
            key: "change",
            label: "change",
            plain: true,
            onPress: async () => {
              if (!canPress()) {
                return;
              }
              kindEra += 1;
              takeKind(nextKind(kind));
              try {
                $.ui.invalidate("ui.render");
                await $.store.set(PICKED_KIND, { kind, option });
              } catch {
                // The new kind holds until the mod is loaded again.
              }
            }
          });
          const place: BoxProps = { position: "absolute", top: 0, width: WISP_COLUMNS, height: rows.length };
          return Box({
            key: "wisp",
            ...place,
            left: room,
            children: [
              Box({ ...place, left: 0, display: "none", hover: { display: "flex" }, children: [button] }),
              // A gap would hide the card on the way of the pointer to it.
              cardOf(cut, { top: 0, left: -width, width }, undefined, isAnnoyed ? [] : [changer])
            ]
          });
        };
        const mouse: ReturnType<typeof Box>[] = [];
        try {
          // The other surfaces draw only the label of such a button, or a button of their own around it.
          if (e.surface === "terminal" && wisp && !playing) {
            mouse.push(pressable(wisp));
          }
        } catch {
          // The wisp stays without the button.
        }
        return Box({ mono: true, flexDirection: "column", children: [...lines, ...cards, ...mouse] });
      }
    } catch {
      // The band goes on without the wisp.
    }
    if (isOwn) {
      leave(wisps, e.surface);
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

function setEmptying($: EngineInterface, emptying: Emptying, wisps: Wisps, before: View, after: View) {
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
      startEvent($, wisps, "race", RACE_FRAMES);
    }
  } catch {
    // The change of the view goes on, with still bars.
    endEmptying(emptying);
  }
}

function endMove(wisp: Wisp) {
  wisp.timer?.cancel();
  wisp.timer = null;
  wisp.frame = null;
  wisp.click = null;
}

function startMove($: EngineInterface, wisp: Wisp, frames: number, ms: number) {
  wisp.timer = play($, ms, frames, (frame) => {
    if (frame < frames) {
      wisp.frame = frame;
    } else {
      endMove(wisp);
    }
  });
}

// With less motion a click only counts, and the annoyed wisp is one still scene.
function startClick(
  $: EngineInterface,
  wisp: Wisp,
  now: number,
  canMove: boolean,
  scenesOf: (does: Reaction) => Scene[]
) {
  const { clicks, does } = poked(wisp.clicks, now);
  wisp.clicks = clicks;
  if (!canMove && does !== "annoyed") {
    return;
  }
  endMove(wisp);
  try {
    const scenes = canMove ? scenesOf(does) : ANNOYED.slice(-1);
    wisp.click = { does, scenes };
    startMove($, wisp, scenes.length, canMove ? FRAME_MS : ANNOYED.length * FRAME_MS);
  } catch {
    // Without a timer the wisp stands still.
    endMove(wisp);
  }
  $.ui.invalidate("ui.render");
}

// The kind that the person picked with the button. An old pick must not come back later, so it is deleted.
// A click during the reads saves its own kind, which must stay.
async function pickedKind($: EngineInterface, option: number, canDelete: () => boolean): Promise<number | null> {
  try {
    if (!(await $.store.keys()).includes(PICKED_KIND)) {
      return null;
    }
    const readKind = async () => keptKind(await $.store.get(PICKED_KIND), option);
    // Another session can have saved a new pick since the first read.
    const picked = (await readKind()) ?? (await readKind());
    if (picked === null && canDelete()) {
      await $.store.delete(PICKED_KIND);
    }
    return picked;
  } catch {
    return null;
  }
}

function endEvent(event: WispEvent) {
  event.timer?.cancel();
  event.timer = null;
  event.name = null;
  event.surfaces.clear();
}

function endMoves({ shown, event }: Wisps) {
  endEvent(event);
  shown.forEach(endMove);
}

// A new conversation starts with no state of the old one. The surfaces go on to show the wisp.
function forgetStates($: EngineInterface, wisps: Wisps) {
  endMoves(wisps);
  wisps.shown.forEach((wisp) => {
    wisp.state = null;
    wisp.clicks = NO_CLICKS;
  });
  // A draw during the write can have started a move, and its first frame would stay. The button of that
  // draw does nothing, because its state is forgotten.
  if (wisps.shown.size > 0) {
    $.ui.invalidate("ui.render");
  }
}

function leave({ shown, event }: Wisps, surface: string) {
  const wisp = shown.get(surface);
  if (wisp) {
    endMove(wisp);
    shown.delete(surface);
  }
  if (event.surfaces.delete(surface) && event.surfaces.size === 0) {
    endEvent(event);
  }
}

// frames is the length of the move, or 0 when nothing may play.
function showState($: EngineInterface, { shown, event }: Wisps, surface: string, state: WispState, frames: number) {
  const wisp = shown.get(surface) ?? { timer: null, state: null, frame: null, clicks: NO_CLICKS, click: null };
  shown.set(surface, wisp);
  if (wisp.state === state) {
    // With fewer agents the move is shorter, and can be over already. A click has its own length.
    if (wisp.frame !== null && !wisp.click && wisp.frame >= frames) {
      endMove(wisp);
    }
    return;
  }

  const isNew = wisp.state !== null;
  wisp.state = state;
  endMove(wisp);
  if (isNew && frames > 0 && !event.surfaces.has(surface)) {
    startMove($, wisp, frames, FRAME_MS);
  }
}

function startEvent($: EngineInterface, wisps: Wisps, name: "costly" | "race", frames: number) {
  const { shown, event } = wisps;
  if (shown.size === 0) {
    return;
  }
  endMoves(wisps);
  try {
    event.name = name;
    event.surfaces = new Set(shown.keys());
    event.timer = play($, FRAME_MS, frames, (frame) => {
      event.frame = frame;
      if (frame >= frames) {
        endEvent(event);
      }
    });
  } catch {
    // The change of the view goes on, with a still wisp.
    endEvent(event);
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
