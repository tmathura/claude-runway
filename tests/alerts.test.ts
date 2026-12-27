import test from "node:test";
import assert from "node:assert/strict";

import { alertsOf, untold, withTold } from "../plugins/runway/hooks/lib/alerts";
import { EMPTY } from "../plugins/runway/hooks/lib/view";
import type { Limit, View } from "../plugins/runway/hooks/lib/view";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const NOW = Date.parse("2026-11-13T10:00:00Z");

const at = (ms: number) => new Date(NOW + ms).toISOString();
const five = (percentUsed: number, left: number): Limit => ({ kind: "five_hour", percentUsed, resetsAt: at(left) });
const seven = (percentUsed: number, left: number): Limit => ({ kind: "seven_day", percentUsed, resetsAt: at(left) });
const texts = (view: Partial<View>) => alertsOf({ ...EMPTY, ...view }, NOW).map((alert) => alert.text);

test("a limit that ends soon says its share and its end", () => {
  assert.deepEqual(alertsOf({ ...EMPTY, limits: [five(80, 4 * HOUR)] }, NOW), [
    { kind: "five_hour", resetsAt: at(4 * HOUR), text: "5-hour limit: 80% used, ends in 15m" }
  ]);
  assert.deepEqual(texts({ limits: [seven(50, 7 * DAY - 17 * HOUR)] }), ["7-day limit: 50% used, ends in 17h"]);
});

test("a limit just under 100% is not shown as 100%", () => {
  assert.deepEqual(texts({ limits: [five(99.8, HOUR)] }), ["5-hour limit: 99% used, ends in <1m"]);
});

test("a reached limit says when it resets", () => {
  assert.deepEqual(texts({ limits: [five(100, 80 * MINUTE)] }), ["5-hour limit reached, resets in 1h20m"]);
  assert.deepEqual(texts({ limits: [seven(104, 2 * DAY)] }), ["7-day limit reached, resets in 2d"]);
});

test("the recent pace counts for the 5-hour limit, and not for a 7-day limit that resets at the same time", () => {
  const recent = [
    { at: NOW - 10 * MINUTE, percentUsed: 40, resetsAt: at(2 * HOUR) },
    { at: NOW, percentUsed: 60, resetsAt: at(2 * HOUR) }
  ];

  assert.deepEqual(texts({ limits: [five(60, 2 * HOUR)], recent }), ["5-hour limit: 60% used, ends in 20m"]);
  assert.deepEqual(texts({ limits: [seven(60, 2 * HOUR)], recent }), []);
});

test("the context says its share, and the prompts left when they are 3 or fewer", () => {
  const cases: [string, number, number[]][] = [
    ["Context: 92% full", 184_000, []],
    ["Context: 91% full", 182_000, [180_000, 181_000, 182_000]],
    ["Context: 70% full, about 3 prompts left", 140_000, [100_000, 120_000, 140_000]],
    ["Context: 78% full, about 2 prompts left", 156_000, [116_000, 136_000, 156_000]],
    ["Context: 85% full, about 1 prompt left", 170_000, [130_000, 150_000, 170_000]],
    ["Context: 95% full, no room for one more prompt", 190_000, [150_000, 170_000, 190_000]]
  ];
  for (const [text, tokens, pace] of cases) {
    assert.deepEqual(alertsOf({ ...EMPTY, context: { tokens, window: 200_000 }, pace }, NOW), [
      { kind: "context", resetsAt: null, text }
    ]);
  }
});

test("a part that is not red, that has no reading or whose window is over gives no alert", () => {
  assert.deepEqual(texts({}), []);
  assert.deepEqual(texts({ limits: [five(60, 4 * HOUR), seven(12, DAY)], context: { tokens: 150_000, window: 200_000 } }), []);
  assert.deepEqual(texts({ limits: [five(100, 0), five(0, HOUR)], context: { window: 200_000 } }), []);
  assert.deepEqual(texts({ limits: [{ kind: "one_minute", percentUsed: 100, resetsAt: at(HOUR) }] }), []);
});

test("a red limit with no reset date gives no alert", () => {
  assert.deepEqual(texts({ limits: [{ kind: "five_hour", percentUsed: 100 }] }), []);
  assert.deepEqual(texts({ limits: [{ kind: "five_hour", percentUsed: 100, resetsAt: "soon" }] }), []);
});

test("after a compaction the old count of the context gives no alert", () => {
  const context = { tokens: 184_000, window: 200_000 };

  assert.deepEqual(texts({ context, isCompacted: true }), []);
  assert.deepEqual(texts({ context, isCompacted: true, limits: [five(100, HOUR)] }), ["5-hour limit reached, resets in 1h"]);
});

test("the most urgent part comes first", () => {
  const context = { tokens: 184_000, window: 200_000 };
  const kinds = (...limits: Limit[]) => alertsOf({ ...EMPTY, limits, context }, NOW).map((alert) => alert.kind);

  // A reached limit wins over one that ends in 15 minutes.
  assert.deepEqual(kinds(five(80, 4 * HOUR), seven(100, DAY)), ["seven_day", "five_hour", "context"]);
  // The 5-hour limit ends in 15 minutes, and the 7-day limit in 17 hours, then in 2 minutes.
  assert.deepEqual(kinds(seven(50, 7 * DAY - 17 * HOUR), five(80, 4 * HOUR)), ["five_hour", "seven_day", "context"]);
  assert.deepEqual(kinds(five(80, 4 * HOUR), seven(99.9, 5 * DAY)), ["seven_day", "five_hour", "context"]);
  // Of two reached limits, the one that resets last.
  assert.deepEqual(kinds(five(100, HOUR), seven(100, DAY)), ["seven_day", "five_hour", "context"]);
  assert.deepEqual(kinds(seven(100, HOUR), five(100, 2 * HOUR)), ["five_hour", "seven_day", "context"]);
});

const red = (left: number) => untold(alertsOf({ ...EMPTY, limits: [five(100, left)] }, NOW), [], NOW);

test("a window that is in the list is told, also with a reset time some seconds away", () => {
  const saved = withTold(undefined, red(HOUR), NOW);

  assert.deepEqual(saved, [{ kind: "five_hour", resetsAt: at(HOUR) }]);
  assert.deepEqual(untold(red(HOUR), saved, NOW), []);
  assert.deepEqual(untold(red(HOUR + MINUTE - 1), saved, NOW), []);
  assert.deepEqual(untold(red(HOUR - MINUTE + 1), saved, NOW), []);
  assert.equal(untold(red(HOUR + MINUTE), saved, NOW).length, 1);
});

test("another window name with the same reset time is not told", () => {
  const saved = withTold(undefined, red(HOUR), NOW);

  assert.equal(untold(alertsOf({ ...EMPTY, limits: [seven(100, HOUR)] }, NOW), saved, NOW).length, 1);
});

test("the windows of two accounts stand side by side in the list", () => {
  const first = withTold([], red(HOUR), NOW);
  const both = withTold(first, untold(red(3 * HOUR), first, NOW), NOW);

  assert.deepEqual(both, [
    { kind: "five_hour", resetsAt: at(HOUR) },
    { kind: "five_hour", resetsAt: at(3 * HOUR) }
  ]);
  assert.deepEqual(untold(red(HOUR), both, NOW), []);
  assert.deepEqual(untold(red(3 * HOUR), both, NOW), []);
});

test("the context is never in the list", () => {
  const alerts = alertsOf({ ...EMPTY, context: { tokens: 184_000, window: 200_000 } }, NOW);

  assert.equal(alerts.length, 1);
  assert.deepEqual(untold(alerts, [], NOW), []);
});

test("a saved value of another form counts as empty", () => {
  const wrong = [undefined, null, "none", 5, {}, [null, 5, "x", {}, { kind: "five_hour" }, { kind: 5, resetsAt: at(HOUR) }],
    [{ kind: "five_hour", resetsAt: "soon" }, { kind: "five_hour", resetsAt: NOW + HOUR }]];
  for (const saved of wrong) {
    assert.equal(untold(red(HOUR), saved, NOW).length, 1);
    assert.deepEqual(withTold(saved, untold(red(HOUR), saved, NOW), NOW), [{ kind: "five_hour", resetsAt: at(HOUR) }]);
  }
});

test("an entry goes one minute after its reset time", () => {
  const entry = { kind: "seven_day", resetsAt: at(0) };

  assert.deepEqual(withTold([entry], [], NOW + MINUTE - 1), [entry]);
  assert.deepEqual(withTold([entry], [], NOW + MINUTE), []);
});

test("the 7-day limit counts only workdays when it is told to", () => {
  // Tuesday noon, in a window that started on Friday 00:00.
  const now = new Date(2026, 10, 17, 12).getTime();
  const resetsAt = new Date(2026, 10, 20).toISOString();
  const view = { ...EMPTY, limits: [{ kind: "seven_day", percentUsed: 75, resetsAt }] };

  assert.deepEqual(alertsOf(view, now), []);
  assert.deepEqual(alertsOf(view, now, true), [
    { kind: "seven_day", resetsAt, text: "7-day limit: 75% used, ends in 20h" }
  ]);
});

test("with workdays the real time until the end gives the order", () => {
  // The 7-day limit has 22 minutes of workday time, which end on Monday. The 5-hour limit ends in 25 minutes.
  const now = new Date(2026, 10, 13, 23, 45).getTime();
  const limits = [
    { kind: "seven_day", percentUsed: 98.5, resetsAt: new Date(2026, 10, 19, 23, 45).toISOString() },
    { kind: "five_hour", percentUsed: 70, resetsAt: new Date(now + 4 * HOUR).toISOString() }
  ];

  assert.deepEqual(alertsOf({ ...EMPTY, limits }, now, true).map((alert) => alert.text), [
    "5-hour limit: 70% used, ends in 25m",
    "7-day limit: 99% used, ends in 2d"
  ]);
});
