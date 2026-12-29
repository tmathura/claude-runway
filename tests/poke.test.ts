import test from "node:test";
import assert from "node:assert/strict";

import { stateOf } from "../plugins/runway/hooks/lib/acts";
import { describe } from "../plugins/runway/hooks/lib/layout";
import { KINDS, NO_CLICKS, keptKind, nextKind, poked, reasonOf } from "../plugins/runway/hooks/lib/poke";
import { EMPTY } from "../plugins/runway/hooks/lib/view";
import type { View } from "../plugins/runway/hooks/lib/view";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const NOW = Date.parse("2026-11-13T10:00:00Z");

// What each click does, for clicks at these times.
const play = (times: number[]) => {
  let clicks = NO_CLICKS;
  return times.map((time) => {
    const click = poked(clicks, NOW + time);
    clicks = click.clicks;
    return click.does;
  });
};

test("each third slow click gives a trick, the jump and the spin in turn", () => {
  const slow = Array.from({ length: 12 }, (_, index) => index * MINUTE);
  const [move, jump, spin] = ["move", "jump", "spin"];
  assert.deepEqual(play(slow), [move, move, jump, move, move, spin, move, move, jump, move, move, spin]);
});

test("four fast clicks do not annoy the wisp", () => {
  assert.deepEqual(play([0, 600, 1200, 1800]), ["move", "move", "jump", "move"]);
});

test("the fifth click annoys the wisp when the first one is 5 seconds older at most", () => {
  for (const [last, does] of [[4999, "annoyed"], [5000, "annoyed"], [5001, "move"]] as const) {
    assert.equal(play([0, 1000, 2000, 3000, last]).at(-1), does, String(last));
  }
});

test("fast clicks give the table of the spec", () => {
  for (const gap of [600, 900]) {
    // The sixth click comes after the end of the annoyed wisp.
    const times = Array.from({ length: 10 }, (_, index) => index * gap + (index > 4 ? 2000 : 0));
    assert.deepEqual(play(times), [
      "move", "move", "jump", "move", "annoyed", "move", "move", "spin", "move", "annoyed"
    ]);
  }
});

test("the annoyed wisp goes before a trick, and the next trick is the one that it replaced", () => {
  // The sixth click would be the spin.
  const times = [0, 18_500, 20_000, 21_000, 22_000, 23_000, 40_000, 50_000, 60_000];
  assert.deepEqual(play(times), ["move", "move", "jump", "move", "move", "annoyed", "move", "move", "spin"]);
});

test("the next kind goes through the four in their order, and starts again", () => {
  assert.deepEqual(KINDS, ["water", "fire", "earth", "air"]);
  assert.deepEqual([0, 1, 2, 3].map(nextKind), [1, 2, 3, 0]);
});

test("a saved kind counts only with the option that it was picked with", () => {
  for (const option of [0, 1, 2, 3]) {
    for (const kind of [0, 1, 2, 3]) {
      assert.equal(keptKind({ kind, option }, option), kind);
      assert.equal(keptKind({ kind, option }, (option + 1) % 4), null);
      assert.equal(keptKind({ kind, option }, -1), null);
    }
  }
  assert.equal(keptKind({ kind: 1, option: -1 }, -1), null);
});

test("a wrong saved value is no kind", () => {
  const wrong = [undefined, null, "1", "fire", -1, 4, 1.5, Number.NaN, Infinity, true, [1], {}];
  const kinds = wrong.map((kind) => ({ kind, option: 0 }));
  for (const saved of [undefined, null, 1, "fire", true, [], {}, { kind: 1 }, { kind: 1, option: "0" }, ...kinds]) {
    assert.equal(keptKind(saved, 0), null, JSON.stringify(saved));
  }
});

const at = (ms: number) => new Date(NOW + ms).toISOString();
const limit = (kind: string, percentUsed: number, left?: number) => ({
  kind,
  percentUsed,
  ...(left === undefined ? {} : { resetsAt: at(left) })
});
const cache = (age: number) => ({ at: NOW - age, read: 9500, written: 300, fresh: 200, model: "model-a" });
const context = (tokens: number) => ({ tokens, window: 200_000 });

type More = { isWorking?: boolean; model?: string; workdays?: boolean };
const factsOf = ({ isWorking = false, model = "model-a", workdays = false }: More = {}) => ({
  now: NOW,
  model,
  isWorking,
  burn: null,
  isDim: false,
  drains: [],
  frame: 0,
  workdays
});
const reason = (view: Partial<View>, more?: More) => {
  const facts = factsOf(more);
  const full = { ...EMPTY, ...view };
  const parts = describe(full, facts);
  return reasonOf(stateOf(parts, full, facts.isWorking, NOW), full, parts, facts);
};

// 88% after 66 hours: 9 hours more at this pace.
const RED_WEEK = limit("seven_day", 88, 102 * HOUR);
// At its pace it lasts until the reset.
const YELLOW_FIVE = limit("five_hour", 91, 10 * MINUTE);
const RED_CONTEXT = context(196_000);
const FEW_LEFT = { context: context(170_000), pace: [150_000, 160_000, 170_000] };

const REASONS: [string, string, Partial<View>, More?][] = [
  ["a reached limit", "Used up: 7d", { limits: [limit("five_hour", 20, HOUR), limit("seven_day", 100, HOUR)] }],
  ["both limits reached", "Used up: 5h, 7d", { limits: [limit("seven_day", 100, HOUR), limit("five_hour", 120)] }],
  ["a cold cache", "Asleep: the cache is cold", { cache: cache(2 * HOUR) }],
  ["a red limit with its end", "Red: 7d is at 88%, ends in 9h", { limits: [RED_WEEK] }],
  ["two red parts", "Red: 7d is at 88%, ends in 9h", { limits: [RED_WEEK], context: RED_CONTEXT }],
  ["a red part after a yellow one", "Red: ctx is at 98%", { limits: [YELLOW_FIVE], context: RED_CONTEXT }],
  ["a red context and a cold cache", "Red: ctx is at 98%", { context: RED_CONTEXT, cache: cache(2 * HOUR) }],
  ["a context with few prompts left", "Red: ctx is at 85%, ~3 left", FEW_LEFT],
  ["a context with an old pace", "Red: ctx is at 90%", { context: context(180_000), pace: [150_000, 160_000, 190_000] }],
  ["a yellow limit with no end", "Yellow: 5h is at 91%", { limits: [YELLOW_FIVE] }],
  ["a yellow limit with no reset time", "Yellow: 5h is at 99%", { limits: [limit("five_hour", 99.7)] }],
  // 70% after 90 of the 168 hours.
  ["a yellow limit with its end", "Yellow: 7d is at 70%, ends in 1d14h", { limits: [limit("seven_day", 70, 78 * HOUR)] }],
  ["a yellow context", "Yellow: ctx is at 80%", { context: context(160_000) }],
  [
    "a cache that goes cold soon",
    "Yellow: the cache goes cold in 9m",
    { limits: [limit("five_hour", 20, HOUR)], cache: cache(51 * MINUTE) }
  ],
  ["a cache with a short life", "Yellow: the cache goes cold in <1m", { cache: cache(4.5 * MINUTE) }],
  ["another model", "Yellow: the model changed", { cache: cache(MINUTE) }, { model: "model-b" }],
  [
    "a yellow context before a yellow cache",
    "Yellow: ctx is at 80%",
    { context: context(160_000), cache: cache(MINUTE) },
    { model: "model-b" }
  ],
  ["three agents", "3 agents are running", { agents: { running: 3, total: 5 } }],
  ["one agent", "1 agent is running", { agents: { running: 1, total: 1 } }],
  ["a running turn", "Claude is working", {}, { isWorking: true }],
  ["nothing special", "All is calm", { context: context(60_000) }]
];

for (const [name, expected, view, more] of REASONS) {
  test(`the card gives the reason for ${name}`, () => assert.equal(reason(view, more), expected));
}

test("the card has the end of the band, also with the recent pace and with workdays only", () => {
  const resetsAt = at(2.5 * HOUR);
  const recent = [
    { at: NOW - 10 * MINUTE, percentUsed: 70, resetsAt },
    { at: NOW, percentUsed: 80, resetsAt }
  ];
  assert.equal(reason({ limits: [limit("five_hour", 80, 2.5 * HOUR)], recent }), "Red: 5h is at 80%, ends in 20m");

  const view = { ...EMPTY, limits: [limit("seven_day", 70, 78 * HOUR)] };
  const ends = [true, false].map((workdays) => {
    const band = describe(view, factsOf({ workdays }))[0]?.runs.map((run) => run.text).join("");
    const end = band?.match(/ends in .*/)?.[0];
    assert.equal(reason(view, { workdays }).split(", ")[1], end);
    return end;
  });
  assert.notEqual(ends[0], ends[1]);
});

test("a colour with no reading behind it is named alone", () => {
  assert.equal(reasonOf("red", EMPTY, [], factsOf()), "Red");
  for (const id of ["5h", "7d", "context", "cache"] as const) {
    assert.equal(reasonOf("yellow", EMPTY, [{ id, tone: "warn", runs: [] }], factsOf()), "Yellow", id);
  }
});
