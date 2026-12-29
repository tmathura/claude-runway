import test from "node:test";
import assert from "node:assert/strict";

import {
  ANNOYED,
  COSTLY,
  RACE_FRAMES,
  actOf,
  clickScenes,
  jumpOf,
  raceScene,
  spinOf,
  stateOf
} from "../plugins/runway/hooks/lib/acts";
import type { Scene, WispState } from "../plugins/runway/hooks/lib/acts";
import { gridOf } from "../plugins/runway/hooks/lib/grid";
import { describe } from "../plugins/runway/hooks/lib/layout";
import { EMPTY } from "../plugins/runway/hooks/lib/view";
import type { View } from "../plugins/runway/hooks/lib/view";
import { backOf, cellsOf, drawings, elements } from "../plugins/runway/hooks/lib/wisp";
import type { Drawing } from "../plugins/runway/hooks/lib/wisp";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const NOW = Date.parse("2026-11-13T10:00:00Z");
const FRAME_MS = 150;

const at = (ms: number) => new Date(NOW + ms).toISOString();
const cache = (age: number) => ({ at: NOW - age, read: 9500, written: 300, fresh: 200, model: "model-a" });

const CALM: View = {
  ...EMPTY,
  limits: [
    { kind: "five_hour", percentUsed: 34, resetsAt: at(2.5 * HOUR) },
    { kind: "seven_day", percentUsed: 20, resetsAt: at(84 * HOUR) }
  ],
  context: { tokens: 60_000, window: 200_000 },
  cache: cache(8 * MINUTE),
  usd: 1.5
};

const look = (view: View, isWorking = false) => {
  const facts = { now: NOW, model: "model-a", isWorking, burn: null, isDim: false, drains: [], frame: 0 };
  return stateOf(describe(view, facts), view, isWorking, NOW);
};

const RED_CONTEXT = { tokens: 196_000, window: 200_000 };
const REACHED = { kind: "five_hour", percentUsed: 100, resetsAt: at(HOUR) };
// 95% one hour before the reset: near the end, and it lasts.
const NEAR_END = { kind: "seven_day", percentUsed: 95, resetsAt: at(HOUR) };

type Sign = "reached" | "cold" | "red" | "yellow" | "agents" | "works";

const SIGNS: Record<Sign, (view: View) => View> = {
  reached: (view) => ({ ...view, limits: [REACHED, ...view.limits.slice(1)] }),
  cold: (view) => ({ ...view, cache: cache(2 * HOUR) }),
  red: (view) => ({ ...view, context: RED_CONTEXT }),
  yellow: (view) => ({ ...view, limits: [...view.limits.slice(0, 1), NEAR_END] }),
  agents: (view) => ({ ...view, agents: { running: 2, total: 3 } }),
  works: (view) => view
};

const PAIRS: [Sign, Sign, WispState][] = [
  ["reached", "cold", "reached"],
  ["reached", "red", "reached"],
  ["reached", "yellow", "reached"],
  ["reached", "agents", "reached"],
  ["reached", "works", "reached"],
  ["cold", "red", "red"],
  ["cold", "yellow", "asleep"],
  ["cold", "agents", "asleep"],
  ["red", "yellow", "red"],
  ["red", "agents", "red"],
  ["red", "works", "red"],
  ["yellow", "agents", "yellow"],
  ["yellow", "works", "yellow"],
  ["agents", "works", "agents"]
];

test("each sign of the session gives its state", () => {
  assert.equal(look(CALM), "calm");
  for (const [sign, state] of [
    ["reached", "reached"],
    ["cold", "asleep"],
    ["red", "red"],
    ["yellow", "yellow"],
    ["agents", "agents"],
    ["works", "works"]
  ] as const) {
    assert.equal(look(SIGNS[sign](CALM), sign === "works"), state, sign);
  }
});

test("of two signs, the first one in the table gives the state", () => {
  for (const [one, other, state] of PAIRS) {
    const view = SIGNS[other](SIGNS[one](CALM));
    assert.equal(look(view, one === "works" || other === "works"), state, `${one} and ${other}`);
  }
});

test("a running turn never has a cold cache, so the wisp is awake", () => {
  assert.equal(look(SIGNS.cold(CALM), true), "works");
});

test("a view with no reading is calm, and a missing reading counts for no state", () => {
  assert.equal(look(EMPTY), "calm");
  assert.equal(look({ ...EMPTY, context: RED_CONTEXT }), "red");
  assert.equal(look({ ...EMPTY, limits: [{ kind: "five_hour", percentUsed: Number.NaN }], context: RED_CONTEXT }), "red");
  assert.equal(look({ ...EMPTY, cache: cache(2 * HOUR) }), "asleep");
});

test("a running turn shows also with no cache reading, and after a compaction", () => {
  assert.equal(look(EMPTY, true), "works");
  assert.equal(look({ ...CALM, cache: null, isCompacted: true }, true), "works");
});

test("a reached limit whose reset time has passed is no state", () => {
  assert.equal(look({ ...CALM, limits: [{ ...REACHED, resetsAt: at(-MINUTE) }] }), "calm");
});

const STATES: WispState[] = ["reached", "asleep", "red", "yellow", "agents", "works", "calm"];
const nameOf = (scene: Scene) =>
  Object.entries(drawings).find(([, { rows, body }]) => rows === scene.rows && body === scene.body)?.[0] ?? "other";
const besideOf = (scene: Scene) => (scene.beside ?? []).map(({ rows, x, y }) => {
  const name = Object.entries(drawings).find(([, drawing]) => drawing.rows === rows)?.[0];
  return `${name} ${x} ${y}`;
});
// The scenes with no repeats, and the still pose at the end.
const story = (state: WispState, agents = 0) => {
  const { moves, still } = actOf(state, agents);
  const told = [...moves, still].map((scene) => [nameOf(scene), scene.x ?? 0, scene.y ?? 0, ...besideOf(scene)].join(" "));
  return told.filter((line, index) => line !== told[index - 1]);
};

test("each state has the move and the still pose of the table", () => {
  assert.deepEqual(story("reached"), ["red 0 0", "other 2 2", "ember 1 2"]);
  assert.deepEqual(story("asleep"), ["calm 0 0", "eyesClosed 0 0", "asleep 0 0", "asleep 0 0 z -2 1", "asleep 0 0 z -2 0"]);
  assert.deepEqual(story("red"), ["red -1 0", "red 0 0", "red -1 0", "red 0 0", "red -1 0", "red 0 0", "red -1 0", "red 0 0"]);
  assert.deepEqual(story("yellow"), [
    "yellow 0 0",
    "yellow 0 0 drop -1 0",
    "yellow 0 0 drop -1 1",
    "yellow 0 0 drop -1 2",
    "yellow 0 0 drop -1 0"
  ]);
  assert.deepEqual(story("works"), [
    "looksUp 0 0",
    "looksUp 0 0 dot -3 0",
    "looksUp 0 0 dot -3 0 dot -5 0",
    "looksUp 0 0 dot -3 0 dot -5 0 dot -7 0"
  ]);
  assert.deepEqual(story("calm"), ["calmTipLeft 0 0", "calm 0 0", "calmTipRight 0 0", "calm 0 0", "eyesClosed 0 0", "calm 0 0"]);
});

test("the reached limit shrinks in red", () => {
  const { body, light } = drawings.red;
  assert.ok(actOf("reached", 0).moves.every((scene) => scene.body === body && scene.light === light));
});

test("each agent has a small flame, three at most, and they come one after the other", () => {
  const flames = ["smallFlame -4 2", "smallFlame -8 2", "smallFlame -12 2"];
  for (const [agents, count] of [[1, 1], [2, 2], [3, 3], [4, 3], [50, 3]] as const) {
    const expected = Array.from({ length: count + 1 }, (_, shown) => ["calm 0 0", ...flames.slice(0, shown)].join(" "));
    assert.deepEqual(story("agents", agents), expected, `${agents} agents`);
  }
});

test("a move takes 2 seconds at most, and the race 4", () => {
  for (const state of STATES) {
    const { moves } = actOf(state, 3);
    assert.ok(moves.length > 0 && moves.length * FRAME_MS <= 2000, state);
  }
  assert.ok(COSTLY.length > 0 && COSTLY.length * FRAME_MS <= 2000);
  assert.ok(RACE_FRAMES * FRAME_MS <= 4000);
});

test("a costly prompt is orange, and its sparks fly out above and below the text", () => {
  const places = COSTLY.map((scene) => (scene.beside ?? []).map(({ x = 0 }) => x));
  assert.ok(COSTLY.every((scene) => nameOf(scene) === "costlyPrompt" && (scene.x ?? 0) === 0));
  assert.deepEqual([places[0], places[1], places[2], places[11]], [[-2], [-3], [-4, -2], [-13, -11, -9, -7]]);
  assert.deepEqual([...new Set(COSTLY.flatMap((scene) => (scene.beside ?? []).map(({ y }) => y)))].sort(), [0, 2]);
});

test("the race goes to the end of its way and back, by whole columns", () => {
  const places = Array.from({ length: RACE_FRAMES }, (_, frame) => raceScene(frame, 60).x);

  assert.deepEqual(places.slice(0, 13), [0, -5, -10, -15, -20, -25, -30, -35, -40, -45, -50, -55, -60]);
  assert.deepEqual(places.slice(13), places.slice(0, 13).reverse());
  for (let way = 3; way <= 70; way += 1) {
    const all = Array.from({ length: RACE_FRAMES }, (_, frame) => raceScene(frame, way).x ?? 0);
    assert.ok(all.every(Number.isInteger));
    assert.equal(Math.min(...all), -way);
    assert.deepEqual([all.at(0), all.at(-1)], [0, 0]);
  }
});

test("only the race may cover text", () => {
  const others = [...COSTLY, ...STATES.flatMap((state) => [...actOf(state, 3).moves, actOf(state, 3).still])];
  assert.ok(others.every((scene) => !scene.coversText));
  for (let frame = 0; frame < RACE_FRAMES; frame += 1) {
    assert.equal(raceScene(frame, 60).coversText, true);
  }
});

test("the trail has four colours behind the wisp, and does not go farther than the wisp may", () => {
  const trail = (frame: number, way: number) => (raceScene(frame, way).beside ?? []).map(({ body, x, y }) => [body, x, y]);

  assert.deepEqual(trail(6, 60), [["#ff8f8a", -22, 1], ["#ffc832", -20, 1], ["#5dcaa5", -18, 1], ["#c9a0ff", -16, 1]]);
  assert.deepEqual(trail(19, 60), [["#ff8f8a", -32, 1], ["#ffc832", -34, 1], ["#5dcaa5", -36, 1], ["#c9a0ff", -38, 1]]);
  assert.deepEqual(trail(14, 60), [["#ff8f8a", -57, 1], ["#ffc832", -59, 1]]);
});

test("with no way for a race the wisp stays in its place, with no trail", () => {
  for (let frame = 0; frame < RACE_FRAMES; frame += 1) {
    const { x, beside, rows } = raceScene(frame, 0);
    assert.deepEqual([x, beside, rows], [0, [], drawings.calm.rows]);
  }
});

const { water, ...others } = elements;
const poses = Object.keys(water) as (keyof typeof water)[];
const raceOf = (element?: typeof water) =>
  Array.from({ length: RACE_FRAMES }, (_, frame) => raceScene(frame, 60, element));

for (const [name, element] of Object.entries(others)) {
  // The same drawing at the same place, but a pose of water is the one of the element.
  const change = <T extends Drawing>(drawing: T): T => {
    const same = poses.find((pose) =>
      (["rows", "body", "light"] as const).every((key) => water[pose][key] === drawing[key])
    );
    return same ? { ...drawing, ...element[same] } : drawing;
  };
  const changeAll = (scene: Scene): Scene =>
    scene.beside ? { ...change(scene), beside: scene.beside.map(change) } : change(scene);

  test(`${name} has its own poses, small flames and dots in the scenes of water`, () => {
    for (const state of ["agents", "works", "calm"] as const) {
      for (const agents of [0, 1, 2, 3, 4]) {
        const { moves, still } = actOf(state, agents);
        const expected = { moves: moves.map(changeAll), still: changeAll(still) };
        assert.deepEqual(actOf(state, agents, element), expected, state);
        assert.notDeepEqual(expected, { moves, still }, state);
      }
    }
  });

  test(`${name} has the same scenes as water for a limit that is reached, for red and for yellow`, () => {
    for (const state of ["reached", "red", "yellow"] as const) {
      assert.deepEqual(actOf(state, 3, element), actOf(state, 3), state);
    }
  });

  test(`${name} falls asleep from its own two calm poses, and is then the same as water`, () => {
    const { moves, still } = actOf("asleep", 0, element);
    const { calm, eyesClosed } = element;

    assert.deepEqual(moves.slice(0, 5), [calm, calm, eyesClosed, eyesClosed, eyesClosed]);
    assert.deepEqual(moves.slice(5), actOf("asleep", 0).moves.slice(5));
    assert.deepEqual(still, actOf("asleep", 0).still);
  });

  test(`${name} races as its own calm wisp, with the way and the trail of water`, () => {
    assert.deepEqual(raceOf(element), raceOf().map((scene) => ({ ...scene, ...element.calm })));
  });
}

test("without an element, the scenes are those of water", () => {
  for (const state of STATES) {
    assert.deepEqual(actOf(state, 3), actOf(state, 3, water), state);
  }
  assert.deepEqual(raceOf(), raceOf(water));
});

// The still drawing of each state for each element, and its two tricks.
const TRICKS = Object.values(elements).flatMap((element) =>
  STATES.map((state) => {
    const { still } = actOf(state, 3, element);
    return { state, still, jump: jumpOf(still), spin: spinOf(still) };
  })
);

test("the jump is the small flame in the colours of the state, from the bottom row to the top one and back", () => {
  for (const { state, still, jump } of TRICKS) {
    const heights = jump.map(({ y }) => y).filter((y, index, all) => y !== all[index - 1]);
    assert.deepEqual(heights, [2, 1, 0, 1, 2], state);
    for (const { rows, body, light } of jump) {
      assert.deepEqual([rows, body, light], [drawings.smallFlame.rows, still.body, still.light], state);
    }
  }
});

test("the spin shows the back and the front of the still drawing in turn, and ends with the back", () => {
  for (const { state, still, spin } of TRICKS.filter((trick) => trick.state !== "reached")) {
    const { rows, body, light } = still;
    const front = { rows, body, light };
    const back = backOf(front);
    const sides = spin.filter((scene, index) => scene !== spin[index - 1]);
    assert.notDeepEqual(back, front);
    assert.deepEqual(sides, [back, front, back, front, back], state);
  }
});

test("the annoyed wisp shakes as the red one, and then stands still", () => {
  assert.deepEqual(ANNOYED.slice(0, 8), actOf("red", 0).moves);
  assert.ok(ANNOYED.length > 8 && ANNOYED.slice(8).every((scene) => scene === drawings.red));
});

test("a trick and the annoyed wisp stay whole in the button and in the three rows, with nothing beside them", () => {
  for (const scenes of [...TRICKS.flatMap(({ jump, spin }) => [jump, spin]), ANNOYED]) {
    assert.ok(scenes.length > 0 && scenes.length <= 13);
    for (const { rows, body, light, x = 0, y = 0, beside } of scenes) {
      const cells = cellsOf(rows, body, light);
      assert.equal(beside, undefined);
      // The button has the 9 columns from -2 to 6.
      assert.ok(x >= -2 && x + (cells[0]?.length ?? 0) <= 7 && y >= 0 && y + cells.length <= 3);
    }
  }
});

test("a click plays the move of the state from its start, a trick or the annoyed wisp", () => {
  const { air } = elements;
  for (const state of ["reached", "asleep", "red", "yellow", "calm"] as const) {
    assert.deepEqual(clickScenes("move", state, 0, air), actOf(state, 0, air).moves, state);
  }
  for (const state of STATES) {
    const { still } = actOf(state, 2, air);
    // The ember has no eyes, so a spin would show nothing.
    const spin = state === "reached" ? jumpOf(still) : spinOf(still);
    assert.deepEqual(clickScenes("jump", state, 2, air), jumpOf(still), state);
    assert.deepEqual(clickScenes("spin", state, 2, air), spin, state);
    assert.deepEqual(clickScenes("annoyed", state, 2, air), ANNOYED, state);
  }
});

test("while agents run and while Claude works, a click plays the calm move beside the still flames or dots", () => {
  const { earth } = elements;
  for (const state of ["agents", "works"] as const) {
    for (const agents of [1, 3]) {
      const { beside } = actOf(state, agents, earth).still;
      const expected = actOf("calm", 0, earth).moves.map((scene) => ({ ...scene, beside }));
      assert.equal(expected.length, 8);
      assert.deepEqual(clickScenes("move", state, agents, earth), expected, state);
    }
  }
});

test("in each state each click changes a cell in the button, and takes 2 seconds at most", () => {
  const inButton = (scene: Scene) => JSON.stringify(gridOf([[], [], []], 9, scene));
  for (const state of STATES) {
    const { still } = actOf(state, 3);
    for (const does of ["move", "jump", "spin", "annoyed"] as const) {
      const scenes = clickScenes(does, state, 3, water);
      const looks = new Set([...scenes, still].map(inButton));
      // The red wisp ends as it stands, but it shakes first.
      assert.ok(looks.size > 1, `${does} in ${state}`);
      assert.ok(scenes.length * FRAME_MS <= 2000, `${does} in ${state}`);
    }
  }
});
