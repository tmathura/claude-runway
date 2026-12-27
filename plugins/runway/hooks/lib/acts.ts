import { isReached } from "./limits";
import type { Part, View } from "./view";
import { drawings, elements } from "./wisp";
import type { Drawing, Element } from "./wisp";

export type WispState = "reached" | "asleep" | "red" | "yellow" | "agents" | "works" | "calm";
// x and y count whole cells, from the top left cell of the wisp in its place.
type Placed = Drawing & { x?: number; y?: number };
export type Scene = Placed & { beside?: Placed[]; coversText?: boolean };
type Act = { moves: Scene[]; still: Scene };

export const RACE_FRAMES = 26;
// The places of the small flames, one for each agent.
export const FLAMES = [-4, -8, -12];
const COSTLY_FRAMES = 12;
const TRAIL = ["#ff8f8a", "#ffc832", "#5dcaa5", "#c9a0ff"];

const { yellow, red, costlyPrompt, asleep, ember, smallFlame, dot, drop, z } = drawings;
const lowDot = { ...dot, rows: [...dot.rows].reverse() };

const ACTS: Record<WispState, (element: Element, agents: number) => Act> = {
  reached: () => ({
    moves: [
      ...hold(4, red),
      ...hold(4, { ...smallFlame, body: red.body, light: red.light, x: 2, y: 2 })
    ],
    still: { ...ember, x: 1, y: 2 }
  }),
  asleep: (element) => ({
    moves: [
      ...hold(2, element.calm),
      ...hold(3, element.eyesClosed),
      ...hold(3, asleep),
      ...hold(4, { ...asleep, beside: [{ ...z, x: -2, y: 1 }] })
    ],
    still: { ...asleep, beside: [{ ...z, x: -2, y: 0 }] }
  }),
  red: () => ({ moves: Array.from({ length: 8 }, (_, frame) => ({ ...red, x: frame % 2 ? 0 : -1 })), still: red }),
  yellow: () => ({
    moves: [yellow, ...[0, 1, 2].flatMap((y) => hold(3, sweat(y)))],
    still: sweat(0)
  }),
  agents: (element, agents) =>
    oneByOne(element.calm, FLAMES.slice(0, agents).map((x) => ({ ...element.smallFlame, x, y: 2 }))),
  works: (element) => oneByOne(element.looksUp, [-3, -5, -7].map((x) => ({ ...element.dot, x, y: 0 }))),
  calm: (element) => ({
    moves: [
      ...hold(2, element.calmTipLeft),
      element.calm,
      ...hold(2, element.calmTipRight),
      element.calm,
      ...hold(2, element.eyesClosed)
    ],
    still: element.calm
  })
};

export const COSTLY: Scene[] = Array.from({ length: COSTLY_FRAMES }, (_, frame) => ({
  ...costlyPrompt,
  beside: [0, 1, 2, 3]
    .filter((spark) => frame >= spark * 2)
    .map((spark) => ({
      ...(spark % 2 ? dot : lowDot),
      body: spark % 2 ? costlyPrompt.light : costlyPrompt.body,
      x: spark * 2 - frame - 2,
      y: spark % 2 ? 0 : 2
    }))
}));

export function stateOf(parts: Part[], view: View, isWorking: boolean, now: number): WispState {
  const reds = parts.filter((part) => part.tone === "alert");
  if (isReached(view.limits, now)) {
    return "reached";
  }
  if (reds.length > 0) {
    // The cache part is red only when the cache is cold.
    return reds.every((part) => part.id === "cache") ? "asleep" : "red";
  }
  if (parts.some((part) => part.tone === "warn")) {
    return "yellow";
  }
  if (parts.some((part) => part.id === "agents")) {
    return "agents";
  }
  return isWorking ? "works" : "calm";
}

export function actOf(state: WispState, agents: number, element = elements.water): Act {
  return ACTS[state](element, agents);
}

// way is how many columns the wisp can go to the left.
export function raceScene(frame: number, way: number, element = elements.water): Scene {
  const last = RACE_FRAMES - 1;
  const half = Math.floor(last / 2);
  const x = 0 - Math.round((way * Math.min(frame, last - frame)) / half);
  const trail = TRAIL.map((body, i) => ({
    ...((frame + i) % 2 ? lowDot : dot),
    body,
    x: frame > half ? x - 2 - 2 * i : x + 8 + 2 * i,
    y: 1
  }));
  // What ends the way of the wisp must stay clear of the trail too.
  return { ...element.calm, x, beside: way > 0 ? trail.filter((spot) => spot.x >= -way) : [], coversText: true };
}

function hold(frames: number, scene: Scene): Scene[] {
  return new Array<Scene>(frames).fill(scene);
}

function sweat(y: number): Scene {
  return { ...yellow, beside: [{ ...drop, x: -1, y }] };
}

function oneByOne(wisp: Drawing, beside: Placed[]): Act {
  return {
    moves: beside.flatMap((_, count) => hold(3, { ...wisp, beside: beside.slice(0, count) })),
    still: { ...wisp, beside }
  };
}
