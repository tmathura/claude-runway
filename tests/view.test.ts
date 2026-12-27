import test from "node:test";
import assert from "node:assert/strict";

import {
  EMPTY,
  cleanLimits,
  withAgents,
  withClear,
  withCompact,
  withMeasure,
  withNewer,
  withSaved,
  withStart,
  withTurn
} from "../plugins/runway/hooks/lib/view";
import type { View } from "../plugins/runway/hooks/lib/view";

const NOW = Date.parse("2026-11-13T10:00:00Z");
const RESET = "2026-11-13T12:00:00Z";

const reading = (percentUsed: number, tokens: number, usd: number) => ({
  rateLimits: [{ kind: "five_hour", percentUsed, resetsAt: RESET }],
  context: { tokens, window: 200_000, percent: (tokens / 200_000) * 100 },
  cost: { usd }
});
const tokens = { input_tokens: 200, cache_read_input_tokens: 9500, cache_creation_input_tokens: 300 };

test("cleanLimits keeps only whole readings", () => {
  const limits = cleanLimits([
    { kind: "five_hour", percentUsed: 34, resetsAt: RESET, extra: true },
    { kind: "seven_day", percentUsed: "41" },
    { percentUsed: 5 },
    null,
    "five_hour",
    { kind: "seven_day", percentUsed: 41, resetsAt: 12 }
  ]);

  assert.deepEqual(limits, [
    { kind: "five_hour", percentUsed: 34, resetsAt: RESET },
    { kind: "seven_day", percentUsed: 41 }
  ]);
  assert.deepEqual(cleanLimits(undefined), []);
  assert.deepEqual(cleanLimits({ kind: "five_hour" }), []);
});

test("a measure takes the limits, the context and the cost", () => {
  const view = withMeasure(EMPTY, reading(34, 60_000, 1.5), NOW);

  assert.deepEqual(view.limits, [{ kind: "five_hour", percentUsed: 34, resetsAt: RESET }]);
  assert.deepEqual(view.context, { window: 200_000, tokens: 60_000, percent: 30 });
  assert.equal(view.usd, 1.5);
});

test("a measure with a bad or absent figure keeps the reading before it", () => {
  const before = withMeasure(EMPTY, reading(34, 60_000, 1.5), NOW);
  const view = withMeasure(before, { rateLimits: [], context: { window: 0 }, cost: { usd: -1 } }, NOW);

  assert.deepEqual(view, before);
  assert.deepEqual(withMeasure(before, {}, NOW), before);
  assert.deepEqual(withMeasure(before, { rateLimits: "none", context: 7, cost: null }, NOW), before);
});

test("a context with no token count yet keeps its window", () => {
  assert.deepEqual(withMeasure(EMPTY, { context: { window: 200_000 } }, NOW).context, { window: 200_000 });
});

test("a measure that says the limits left clears them", () => {
  const before = withMeasure(EMPTY, reading(34, 60_000, 1.5), NOW);

  assert.deepEqual(withMeasure(before, { rateLimits: [], changed: ["rateLimits"] }, NOW).limits, []);
  assert.deepEqual(withMeasure(before, { rateLimits: [], changed: ["cost"] }, NOW).limits, before.limits);
  assert.deepEqual(withMeasure(before, { rateLimits: [], changed: "rateLimits" }, NOW).limits, before.limits);
});

test("a reading with a negative share is dropped", () => {
  assert.deepEqual(cleanLimits([{ kind: "five_hour", percentUsed: -1 }]), []);
});

test("a saved reading fills a view that has no limits", () => {
  const saved = { limits: [{ kind: "seven_day", percentUsed: 41, resetsAt: RESET }] };

  assert.deepEqual(withSaved(EMPTY, saved, NOW).limits, saved.limits);
  assert.deepEqual(withSaved(EMPTY, null, NOW), EMPTY);
  assert.deepEqual(withSaved(EMPTY, "limits", NOW), EMPTY);
  assert.deepEqual(withSaved(EMPTY, { limits: "none" }, NOW).limits, []);
});

test("a saved reading is used only while its reset time is ahead", () => {
  const saved = {
    limits: [
      { kind: "five_hour", percentUsed: 34, resetsAt: "2026-11-13T09:59:00Z" },
      { kind: "seven_day", percentUsed: 41 },
      { kind: "seven_day", percentUsed: 41, resetsAt: "soon" }
    ]
  };

  assert.deepEqual(withSaved(EMPTY, saved, NOW).limits, []);
});

test("a saved reading does not replace the session's own", () => {
  const own = withMeasure(EMPTY, reading(34, 60_000, 1.5), NOW);

  assert.deepEqual(withSaved(own, { limits: [{ kind: "seven_day", percentUsed: 41, resetsAt: RESET }] }, NOW), own);
});

test("the start marks the cost and the 5-hour share once", () => {
  const started = withStart(EMPTY, reading(34, 60_000, 1.5));

  assert.deepEqual(started.mark, { usd: 1.5, fiveHour: 34, resetsAt: RESET });
  assert.deepEqual(withStart(started, reading(40, 70_000, 2)).mark, { usd: 1.5, fiveHour: 34, resetsAt: RESET });
});

test("the start does not take its 5-hour mark from a saved reading", () => {
  const saved = { limits: [{ kind: "five_hour", percentUsed: 10, resetsAt: RESET }] };
  const started = withStart(withSaved(EMPTY, saved, NOW), { cost: { usd: 0 } });
  const view = withTurn(started, { reading: reading(31, 60_000, 0.4), tokens, now: NOW, model: null });

  assert.deepEqual(started.mark, { usd: 0, fiveHour: null, resetsAt: null });
  assert.equal(view.last?.fiveHourPoints, null);
  assert.equal(view.last?.usd, 0.4);

  const interrupted = withTurn(started, { reading: {}, tokens: null, now: NOW, model: null });
  const answered = withTurn(interrupted, { reading: reading(31, 60_000, 0.4), tokens, now: NOW, model: null });

  assert.equal(interrupted.mark?.fiveHour, null);
  assert.equal(answered.last?.fiveHourPoints, null);
});

test("a new conversation keeps the limits, the agents and the 5-hour mark", () => {
  const first = withTurn(EMPTY, { reading: reading(34, 60_000, 1.5), tokens, now: NOW, model: "model-a" });
  const cleared = withClear(withAgents(first, [{ status: "running" }]));

  const mark = { usd: null, fiveHour: 34, resetsAt: RESET };
  const next = withTurn(cleared, { reading: reading(36, 20_000, 0.2), tokens, now: NOW, model: "model-a" });

  assert.deepEqual(cleared, {
    ...EMPTY,
    limits: first.limits,
    limitsAt: NOW,
    ownAt: NOW,
    recent: first.recent,
    agents: { running: 1, total: 1 },
    mark
  });
  assert.deepEqual(next.last, { usd: null, fiveHourPoints: 2 });
});

test("an agents reading that changes nothing gives the same view back", () => {
  const view = withAgents(EMPTY, [{ status: "running" }]);

  assert.equal(withAgents(view, [{ status: "running" }]), view);
  assert.notEqual(withAgents(view, []), view);
});

test("a turn records the context, the cache and what it added", () => {
  const started = withStart(EMPTY, reading(34, 60_000, 1.5));
  const view = withTurn(started, { reading: reading(35.5, 80_000, 2.08), tokens, now: NOW, model: "model-a" });

  assert.deepEqual(view.history, [80_000]);
  assert.deepEqual(view.cache, { at: NOW, read: 9500, written: 300, fresh: 200, model: "model-a" });
  assert.equal(view.last?.fiveHourPoints, 1.5);
  assert.ok(Math.abs((view.last?.usd ?? 0) - 0.58) < 1e-9);
  assert.deepEqual(view.mark, { usd: 2.08, fiveHour: 35.5, resetsAt: RESET });
});

test("the history keeps the last 8 turns", () => {
  let view: View = EMPTY;
  for (let turn = 1; turn <= 10; turn += 1) {
    view = withTurn(view, { reading: reading(34, turn * 1000, 1), tokens, now: NOW, model: null });
  }

  assert.deepEqual(view.history, [3000, 4000, 5000, 6000, 7000, 8000, 9000, 10_000]);
});

test("the first turn of a view with no mark shows no share", () => {
  const view = withTurn(EMPTY, { reading: reading(34, 60_000, 1.5), tokens, now: NOW, model: null });

  assert.equal(view.last, null);
});

test("a figure that went down gives no share", () => {
  const started = withStart(EMPTY, reading(90, 60_000, 5));
  const view = withTurn(started, { reading: reading(2, 80_000, 1), tokens, now: NOW, model: null });

  assert.deepEqual(view.last, { usd: null, fiveHourPoints: null });
});

test("an interrupted turn keeps the cache of the turn before", () => {
  const first = withTurn(EMPTY, { reading: reading(34, 60_000, 1.5), tokens, now: NOW, model: "model-a" });
  const second = withTurn(first, { reading: reading(34, 60_000, 1.5), tokens: null, now: NOW + 5000, model: "model-a" });
  const third = withTurn(first, { reading: {}, tokens: { input_tokens: "many" }, now: NOW + 5000, model: null });

  assert.deepEqual(second.cache, first.cache);
  assert.deepEqual(third.cache, first.cache);
});

test("a compaction clears the cache until the next turn with counts", () => {
  const first = withTurn(EMPTY, { reading: reading(34, 60_000, 1.5), tokens, now: NOW, model: null });
  const compacted = withCompact(first);

  assert.equal(compacted.cache, null);
  assert.equal(compacted.isCompacted, true);
  assert.equal(withTurn(compacted, { reading: {}, tokens: null, now: NOW, model: null }).isCompacted, true);
  assert.equal(withTurn(compacted, { reading: {}, tokens, now: NOW, model: null }).isCompacted, false);
});

const lifeAfter = (before: View, more: object | null) =>
  withTurn(before, { reading: {}, tokens: more && { ...tokens, ...more }, now: NOW, model: "model-b" }).cacheLife;
const writes = (short: unknown, long: unknown) => ({
  ephemeral_5m_input_tokens: short,
  ephemeral_1h_input_tokens: long
});
const SHORT: View = { ...EMPTY, cacheLife: 5 * 60_000 };
const LONG: View = { ...EMPTY, cacheLife: 60 * 60_000 };

test("a turn that wrote cache names its life, and the shorter one when it wrote both kinds", () => {
  assert.equal(EMPTY.cacheLife, null);
  assert.equal(lifeAfter(EMPTY, writes(300, 0)), 5 * 60_000);
  assert.equal(lifeAfter(LONG, writes(300, 0)), 5 * 60_000);
  assert.equal(lifeAfter(SHORT, writes(0, 300)), 60 * 60_000);
  assert.equal(lifeAfter(LONG, writes(1, 299)), 5 * 60_000);
});

test("a turn names the life of the cache also when its other token counts are wrong", () => {
  assert.equal(lifeAfter(LONG, { ...writes(300, 0), input_tokens: "many" }), 5 * 60_000);
  assert.equal(lifeAfter(LONG, { ...writes(300, 0), cache_read_input_tokens: undefined }), 5 * 60_000);
});

test("a turn that names no life of the cache keeps the one before", () => {
  const silent = [null, {}, writes(0, 0)];
  for (const wrong of [undefined, -1, "300", Number.NaN]) {
    silent.push(writes(wrong, 300), writes(300, wrong));
  }

  for (const more of silent) {
    assert.equal(lifeAfter(EMPTY, more), null);
    assert.equal(lifeAfter(SHORT, more), 5 * 60_000);
    assert.equal(lifeAfter(LONG, more), 60 * 60_000);
  }
});

test("a new conversation, a compaction and another model keep the life of the cache", () => {
  const first = withTurn(EMPTY, { reading: {}, tokens: { ...tokens, ...writes(300, 0) }, now: NOW, model: "model-a" });

  assert.equal(withClear(first).cacheLife, 5 * 60_000);
  assert.equal(withCompact(first).cacheLife, 5 * 60_000);
  assert.equal(lifeAfter(first, {}), 5 * 60_000);
});

test("agents are counted by their state", () => {
  const list = [{ status: "running" }, { status: "completed" }, { status: "running" }, { status: "idle" }, null];

  assert.deepEqual(withAgents(EMPTY, list).agents, { running: 2, total: 5 });
  assert.deepEqual(withAgents(EMPTY, undefined).agents, { running: 0, total: 0 });
});

test("a turn with negative token counts keeps the cache of the turn before", () => {
  const first = withTurn(EMPTY, { reading: reading(34, 60_000, 1.5), tokens, now: NOW, model: "model-a" });
  const bad = { input_tokens: 100, cache_read_input_tokens: -100, cache_creation_input_tokens: 200 };
  const second = withTurn(first, { reading: {}, tokens: bad, now: NOW + 5000, model: "model-a" });

  assert.deepEqual(second.cache, first.cache);
});

test("a context reading with no token count keeps the last count for the same window", () => {
  const first = withMeasure(EMPTY, { context: { tokens: 60_000, window: 200_000 } }, NOW);

  assert.deepEqual(withMeasure(first, { context: { window: 200_000 } }, NOW).context, first.context);
  assert.deepEqual(withMeasure(first, { context: { window: 1_000_000 } }, NOW).context, { window: 1_000_000 });
  assert.deepEqual(withMeasure(EMPTY, { context: { window: 200_000 } }, NOW).context, { window: 200_000 });
});

test("a mark from a 5-hour window that has ended gives no 5-hour share", () => {
  const started = withStart(EMPTY, reading(10, 60_000, 1));
  const later = {
    ...reading(20, 80_000, 2),
    rateLimits: [{ kind: "five_hour", percentUsed: 20, resetsAt: "2026-11-13T17:00:00Z" }]
  };
  const view = withTurn(started, { reading: later, tokens, now: Date.parse(RESET) + 60_000, model: null });

  assert.equal(view.last?.fiveHourPoints, null);
  assert.equal(view.last?.usd, 1);
});

test("a negative context percentage is left out", () => {
  const view = withMeasure(EMPTY, { context: { tokens: 184_000, window: 200_000, percent: -1 } }, NOW);

  assert.deepEqual(view.context, { tokens: 184_000, window: 200_000 });
});

test("a turn with token counts of zero keeps the cache of the turn before", () => {
  const first = withCompact(
    withTurn(EMPTY, { reading: reading(34, 60_000, 1.5), tokens, now: NOW, model: "model-a" })
  );
  const zero = { input_tokens: 0, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 };
  const second = withTurn(first, { reading: {}, tokens: zero, now: NOW + 5000, model: "model-a" });

  assert.equal(second.cache, null);
  assert.equal(second.isCompacted, true);
});

test("an answer with no limits clears the limits that another session saved", () => {
  const saved = { limits: [{ kind: "five_hour", percentUsed: 10, resetsAt: RESET }] };
  const started = withStart(withSaved(EMPTY, saved, NOW), { rateLimits: [] });
  const answered = withTurn(started, { reading: { rateLimits: [] }, tokens, now: NOW, model: null });
  const interrupted = withTurn(started, { reading: { rateLimits: [] }, tokens: null, now: NOW, model: null });

  assert.equal(started.limits.length, 1);
  assert.deepEqual(answered.limits, []);
  assert.equal(interrupted.limits.length, 1);
});

test("a compaction starts the pace again and keeps the chart's history", () => {
  let view: View = EMPTY;
  for (const count of [40_000, 60_000, 80_000]) {
    view = withTurn(view, { reading: reading(34, count, 1), tokens, now: NOW, model: null });
  }
  const after = withTurn(withCompact(view), { reading: reading(34, 90_000, 1), tokens, now: NOW, model: null });
  const measured = withMeasure(view, { context: { tokens: 30_000, window: 200_000 } }, NOW);

  assert.deepEqual(view.pace, [40_000, 60_000, 80_000]);
  assert.deepEqual(after.pace, [90_000]);
  assert.deepEqual(after.history, [40_000, 60_000, 80_000, 90_000]);
  assert.deepEqual(measured.pace, []);
});

test("a turn that brings no count of its own adds no point to the pace or the chart", () => {
  const before = withCompact(withTurn(EMPTY, { reading: reading(34, 80_000, 1), tokens, now: NOW, model: null }));
  const noReading = withTurn(before, { reading: {}, tokens, now: NOW, model: null });
  const interrupted = withTurn(before, { reading: reading(34, 80_000, 1), tokens: null, now: NOW, model: null });

  assert.deepEqual(noReading.pace, []);
  assert.deepEqual(noReading.history, [80_000]);
  assert.deepEqual(interrupted.pace, []);
  assert.deepEqual(interrupted.history, [80_000]);
});

test("an answer with an absent or wrong list of limits keeps the limits", () => {
  const saved = { limits: [{ kind: "five_hour", percentUsed: 10, resetsAt: RESET }] };
  const started = withStart(withSaved(EMPTY, saved, NOW), { rateLimits: [] });

  for (const rateLimits of [undefined, "none", [{ kind: 5 }]]) {
    const answered = withTurn(started, { reading: { rateLimits }, tokens, now: NOW, model: null });
    assert.equal(answered.limits.length, 1);
  }
});

const record = (percentUsed: number, at?: unknown) => ({
  at,
  limits: [{ kind: "five_hour", percentUsed, resetsAt: RESET }]
});
const answer = (percentUsed: number, now: number) => ({
  reading: reading(percentUsed, 60_000, 1.5),
  tokens,
  now,
  model: "model-a"
});
const times = (view: View) => [view.limitsAt, view.ownAt];
const share = (view: View) => view.limits[0]?.percentUsed;

test("a later saved reading replaces the limits and nothing else", () => {
  const before = withTurn(withStart(EMPTY, reading(34, 40_000, 1)), answer(39, NOW));
  const saved = { at: NOW + 1000, limits: [{ kind: "seven_day", percentUsed: 41, resetsAt: RESET }] };

  assert.deepEqual(withNewer(before, saved, NOW + 2000), { ...before, limits: saved.limits, limitsAt: NOW + 1000 });
});

test("a saved reading that is not later gives the same view back", () => {
  const before = withTurn(EMPTY, answer(39, NOW));

  assert.equal(withNewer(before, record(41, NOW - 1), NOW + 2000), before);
  assert.equal(withNewer(before, record(41, NOW), NOW + 2000), before);
});

test("a saved reading with no usable time gives the same view back", () => {
  const own = withTurn(EMPTY, answer(39, NOW));
  const now = NOW + 2000;

  for (const before of [EMPTY, own]) {
    for (const at of [undefined, null, "soon", Number.NaN, now + 1]) {
      assert.equal(withNewer(before, record(41, at), now), before);
    }
  }
  assert.equal(share(withNewer(own, record(41, now), now)), 41);
});

test("a stored value that is no reading gives the same view back", () => {
  const before = withTurn(EMPTY, answer(39, NOW));
  const at = NOW + 1;

  for (const saved of [undefined, null, "limits", { at }, { at, limits: "none" }, { at, limits: [] }]) {
    assert.equal(withNewer(before, saved, NOW + 2000), before);
  }
});

test("of a later saved reading, only the limits whose reset time is ahead are taken", () => {
  const before = withTurn(EMPTY, answer(39, NOW));
  const passed = { kind: "five_hour", percentUsed: 41, resetsAt: "2026-11-13T09:59:00Z" };
  const ahead = { kind: "seven_day", percentUsed: 12, resetsAt: RESET };

  assert.deepEqual(withNewer(before, { at: NOW + 1, limits: [passed, ahead] }, NOW + 2000).limits, [ahead]);
  assert.equal(withNewer(before, { at: NOW + 1, limits: [passed] }, NOW + 2000), before);
});

test("limits with no time give way to a saved reading with one", () => {
  const started = withStart(EMPTY, reading(34, 60_000, 1.5));

  assert.equal(share(withNewer(started, record(41, NOW - 1000), NOW)), 41);
});

test("a saved reading at the start brings its time, when it has a usable one", () => {
  assert.deepEqual(times(withSaved(EMPTY, record(41, NOW - 1000), NOW)), [NOW - 1000, null]);

  for (const at of [undefined, "soon", NOW + 1]) {
    const view = withSaved(EMPTY, record(41, at), NOW);
    assert.equal(share(view), 41);
    assert.deepEqual(times(view), [null, null]);
  }
});

test("a saved reading with no limit left does not stop the limits of the next measure", () => {
  const spent = { at: NOW - 1000, limits: [{ kind: "five_hour", percentUsed: 41, resetsAt: "2026-11-13T09:59:00Z" }] };
  const started = withStart(withSaved(EMPTY, spent, NOW), {});

  assert.deepEqual(times(started), [null, null]);
  assert.equal(share(withMeasure(started, reading(34, 60_000, 1.5), NOW)), 34);
});

test("the limits of the start replace a saved reading with a time, and have none", () => {
  const started = withStart(withSaved(EMPTY, record(41, NOW - 1000), NOW), reading(34, 60_000, 1.5));

  assert.equal(share(started), 34);
  assert.deepEqual(times(started), [null, null]);
});

test("a start with no limits keeps the saved reading and its time", () => {
  const started = withStart(withSaved(EMPTY, record(41, NOW - 1000), NOW), { rateLimits: [] });

  assert.equal(share(started), 41);
  assert.deepEqual(times(started), [NOW - 1000, null]);
});

test("a measure that names the limits sets both times, and another one sets none", () => {
  const named = withMeasure(EMPTY, { ...reading(34, 60_000, 1.5), changed: ["rateLimits"] }, NOW);
  const other = withMeasure(named, { ...reading(35, 60_000, 1.5), changed: ["cost"] }, NOW + 1000);

  assert.deepEqual(times(named), [NOW, NOW]);
  assert.equal(share(other), 35);
  assert.deepEqual(times(other), [NOW, NOW]);
});

test("a later reading of another session stays until this session gets limits", () => {
  const before = withNewer(withTurn(EMPTY, answer(39, NOW)), record(41, NOW + 1000), NOW + 2000);
  const later = NOW + 3000;
  const zero = { input_tokens: 0, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 };
  const kept = [
    withMeasure(before, { ...reading(39, 60_000, 2), changed: ["cost"] }, later),
    withTurn(before, { ...answer(39, later), tokens: null }),
    withTurn(before, { ...answer(39, later), tokens: zero }),
    withTurn(before, { ...answer(39, later), reading: { rateLimits: [{ kind: 5 }] } })
  ];

  for (const view of kept) {
    assert.equal(share(view), 41);
    assert.deepEqual(times(view), [NOW + 1000, NOW]);
  }

  const answered = withTurn(before, answer(40, later));
  const measured = withMeasure(before, { ...reading(40, 60_000, 2), changed: ["rateLimits"] }, later);
  for (const view of [answered, measured]) {
    assert.equal(share(view), 40);
    assert.deepEqual(times(view), [later, later]);
  }
});

test("a turn that sent nothing to the model gives the limits no new time", () => {
  const first = withTurn(EMPTY, answer(39, NOW));

  assert.deepEqual(times(withTurn(first, { ...answer(39, NOW + 1000), tokens: null })), [NOW, NOW]);
});

test("an older saved reading does not bring back limits that left the account", () => {
  const first = withTurn(EMPTY, answer(39, NOW));
  const answered = withTurn(first, { ...answer(39, NOW + 1000), reading: { rateLimits: [] } });
  const measured = withMeasure(first, { rateLimits: [], changed: ["rateLimits"] }, NOW + 1000);

  for (const view of [answered, measured]) {
    assert.deepEqual(view.limits, []);
    assert.deepEqual(times(view), [NOW + 1000, NOW + 1000]);
    assert.equal(withNewer(view, record(39, NOW), NOW + 2000), view);
  }
});

test("an older saved reading does not replace an answer's limits with no reset time", () => {
  const rateLimits = [{ kind: "five_hour", percentUsed: 39 }];
  const view = withTurn(EMPTY, { ...answer(39, NOW), reading: { rateLimits } });

  assert.deepEqual(view.limits, rateLimits);
  assert.equal(withNewer(view, record(30, NOW - 1000), NOW + 2000), view);
});

test("a new conversation keeps a later reading of another session and both times", () => {
  const before = withNewer(withTurn(EMPTY, answer(39, NOW)), record(41, NOW + 1000), NOW + 2000);
  const cleared = withClear(before);

  assert.equal(share(cleared), 41);
  assert.deepEqual(times(cleared), [NOW + 1000, NOW]);
});

test("a session whose last own list of limits was empty takes no later saved reading until it gets limits", () => {
  const first = withTurn(EMPTY, answer(39, NOW));
  const later = record(41, NOW + 2000);
  const answered = withTurn(first, { ...answer(39, NOW + 1000), reading: { rateLimits: [] } });
  const measured = withMeasure(first, { rateLimits: [], changed: ["rateLimits"] }, NOW + 1000);

  for (const view of [answered, measured]) {
    assert.equal(withNewer(view, later, NOW + 3000), view);

    const next = withTurn(view, answer(40, NOW + 1500));
    assert.equal(share(next), 40);
    assert.equal(share(withNewer(next, later, NOW + 3000)), 41);
  }
  assert.equal(share(withNewer(EMPTY, later, NOW + 3000)), 41);
});

test("a session whose last own list of limits was empty takes no saved reading when it starts again", () => {
  const view = withTurn(EMPTY, { ...answer(39, NOW), reading: { rateLimits: [] } });
  const started = withSaved(view, record(41, NOW + 1000), NOW + 2000);

  assert.equal(started, view);
  assert.equal(withNewer(started, record(42, NOW + 3000), NOW + 4000), view);
});

test("a measure that does not name the limits brings none back after an empty own list", () => {
  const first = withTurn(EMPTY, answer(39, NOW));
  const emptied = withTurn(first, { ...answer(39, NOW + 1000), reading: { rateLimits: [] } });
  const view = withMeasure(emptied, { ...reading(39, 60_000, 1.5), changed: ["cost"] }, NOW + 2000);

  assert.deepEqual(view.limits, []);
  assert.deepEqual(times(view), [NOW + 1000, NOW + 1000]);
  assert.equal(withNewer(view, record(41, NOW + 3000), NOW + 4000), view);
});

test("a measure that names the limits with an absent or wrong list keeps the limits and both times", () => {
  const before = withTurn(EMPTY, answer(39, NOW));

  for (const rateLimits of [undefined, "none", [{ kind: 5 }]]) {
    const view = withMeasure(before, { rateLimits, changed: ["rateLimits"] }, NOW + 1000);
    assert.equal(share(view), 39);
    assert.deepEqual(times(view), [NOW, NOW]);
    assert.equal(share(withNewer(view, record(41, NOW + 2000), NOW + 3000)), 41);
  }
});

test("shown limits with a time in the future give way to a saved reading with a usable time", () => {
  const before = withTurn(EMPTY, answer(39, NOW + 5000));

  assert.deepEqual(times(withNewer(before, record(41, NOW - 1000), NOW)), [NOW - 1000, NOW + 5000]);
  assert.equal(withNewer(before, record(41, NOW - 1000), NOW + 5000), before);
});

const MINUTE = 60_000;
const kept = (percentUsed: number, at: number, resetsAt = RESET) => ({ at, percentUsed, resetsAt });
const answered = (view: View, percentUsed: number, now: number, resetsAt = RESET) =>
  withTurn(view, { ...answer(percentUsed, now), reading: { rateLimits: [{ kind: "five_hour", percentUsed, resetsAt }] } });

test("each event that brings limits with a time keeps a 5-hour reading", () => {
  const named = { ...reading(37, 60_000, 1.5), changed: ["rateLimits"] };
  const started = withSaved(EMPTY, record(34, NOW - MINUTE), NOW);
  const first = withTurn(started, answer(35, NOW));
  const second = withMeasure(first, named, NOW + MINUTE);
  const third = withNewer(second, record(39, NOW + 2 * MINUTE), NOW + 3 * MINUTE);

  assert.deepEqual(third.recent, [
    kept(34, NOW - MINUTE),
    kept(35, NOW),
    kept(37, NOW + MINUTE),
    kept(39, NOW + 2 * MINUTE)
  ]);
});

test("limits with no time of their own keep no reading", () => {
  const first = withTurn(EMPTY, answer(35, NOW));
  const later = NOW + MINUTE;

  assert.deepEqual(withStart(EMPTY, reading(34, 60_000, 1.5)).recent, []);
  for (const at of [undefined, "soon", NOW + 1]) {
    assert.deepEqual(withSaved(EMPTY, record(41, at), NOW).recent, []);
  }

  const measured = withMeasure(first, { ...reading(37, 60_000, 1.5), changed: ["cost"] }, later);
  assert.equal(share(measured), 37);
  assert.deepEqual(measured.recent, first.recent);
  assert.deepEqual(withTurn(first, { ...answer(37, later), tokens: null }).recent, first.recent);
});

test("a limit with no date as reset time, and a list with no 5-hour limit, leave the kept readings", () => {
  const first = withTurn(EMPTY, answer(35, NOW));
  const lists = [
    [{ kind: "five_hour", percentUsed: 37 }],
    [{ kind: "five_hour", percentUsed: 37, resetsAt: "soon" }],
    [{ kind: "seven_day", percentUsed: 37, resetsAt: RESET }],
    []
  ];

  for (const rateLimits of lists) {
    const view = withTurn(first, { ...answer(37, NOW + MINUTE), reading: { rateLimits } });
    assert.deepEqual(view.limits, rateLimits);
    assert.deepEqual(view.recent, [kept(35, NOW)]);
  }
});

test("a new reading drops the ones that are more than 15 minutes older", () => {
  const first = answered(answered(EMPTY, 34, NOW), 35, NOW + 1);

  assert.deepEqual(answered(first, 41, NOW + 15 * MINUTE + 1).recent, [kept(35, NOW + 1), kept(41, NOW + 15 * MINUTE + 1)]);
});

test("a lower share in the same window is not kept, and the next one that is not lower is", () => {
  const first = answered(answered(EMPTY, 35, NOW), 41, NOW + MINUTE);
  const lower = answered(first, 40, NOW + 2 * MINUTE);
  const back = answered(lower, 41, NOW + 3 * MINUTE);

  assert.equal(share(lower), 40);
  assert.deepEqual(lower.recent, first.recent);
  assert.deepEqual(back.recent, [...first.recent, kept(41, NOW + 3 * MINUTE)]);
});

test("a reading of another window starts the kept ones again", () => {
  const next = "2026-11-13T17:00:00Z";
  const first = answered(answered(EMPTY, 35, NOW), 41, NOW + MINUTE);

  for (const percentUsed of [1, 50]) {
    assert.deepEqual(answered(first, percentUsed, NOW + 2 * MINUTE, next).recent, [
      kept(percentUsed, NOW + 2 * MINUTE, next)
    ]);
  }
});

test("reset times less than a minute apart are the same window", () => {
  const near = "2026-11-13T12:00:59.999Z";
  const apart = "2026-11-13T12:01:00Z";
  const first = answered(EMPTY, 35, NOW);
  const later = NOW + MINUTE;

  assert.deepEqual(answered(first, 41, later, near).recent, [kept(35, NOW), kept(41, later, near)]);
  assert.deepEqual(answered(first, 41, later, apart).recent, [kept(41, later, apart)]);
});

test("after the clock was set back, a new reading replaces the ones that are not earlier", () => {
  let view: View = EMPTY;
  for (const minute of [0, 1, 2]) {
    view = answered(view, 35 + minute, NOW + minute * MINUTE);
  }

  assert.deepEqual(answered(view, 35.5, NOW + MINUTE).recent, [kept(35, NOW), kept(35.5, NOW + MINUTE)]);
});

test("a new conversation and a compaction keep the 5-hour readings", () => {
  const first = answered(answered(EMPTY, 35, NOW), 41, NOW + MINUTE);

  assert.equal(first.recent.length, 2);
  assert.deepEqual(withClear(first).recent, first.recent);
  assert.deepEqual(withCompact(first).recent, first.recent);
});

test("a late reading of a window that is over leaves the kept ones of the new window", () => {
  const over = Date.parse(RESET);
  const next = "2026-11-13T17:00:00Z";
  const first = answered(answered(EMPTY, 2, over + MINUTE, next), 4, over + 2 * MINUTE, next);
  const late = answered(first, 90, over + 3 * MINUTE);

  assert.equal(share(late), 90);
  assert.deepEqual(late.recent, first.recent);
  assert.deepEqual(answered(late, 6, over + 4 * MINUTE, next).recent, [...first.recent, kept(6, over + 4 * MINUTE, next)]);
  assert.deepEqual(answered(EMPTY, 90, over).recent, []);
  assert.deepEqual(answered(EMPTY, 90, over - 1).recent, [kept(90, over - 1)]);
});

test("a reading of another window that is still open starts the kept ones again, also when it resets earlier", () => {
  const first = answered(answered(EMPTY, 2, NOW, "2026-11-13T14:00:00Z"), 4, NOW + MINUTE, "2026-11-13T14:00:00Z");

  assert.deepEqual(answered(first, 35, NOW + 2 * MINUTE).recent, [kept(35, NOW + 2 * MINUTE)]);
});
