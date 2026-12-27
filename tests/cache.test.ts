import test from "node:test";
import assert from "node:assert/strict";

import { cachePart } from "../plugins/runway/hooks/lib/cache";
import type { CacheFacts } from "../plugins/runway/hooks/lib/cache";
import type { CacheReading, Part } from "../plugins/runway/hooks/lib/view";

const MINUTE = 60_000;
const NOW = Date.parse("2026-11-13T10:00:00Z");

const text = (part: Part | null) => part?.runs.map((run) => run.text).join("");
const read = (ago: number, more: Partial<CacheReading> = {}): CacheReading => ({
  at: NOW - ago,
  read: 9500,
  written: 300,
  fresh: 200,
  model: "model-a",
  ...more
});
const facts = (more: Partial<CacheFacts> = {}): CacheFacts => ({
  now: NOW,
  life: null,
  isSubscription: true,
  model: "model-a",
  isWorking: false,
  tokens: 289_000,
  ...more
});

test("a warm cache shows the time before it lapses", () => {
  const part = cachePart(read(8 * MINUTE), false, facts());

  assert.equal(part?.tone, "calm");
  assert.equal(text(part), "cache 52m");
});

test("a cache in its last sixth warns", () => {
  const part = cachePart(read(55 * MINUTE), false, facts());

  assert.equal(part?.tone, "warn");
  assert.equal(text(part), "cache 5m");
});

test("a lapsed cache is cold and says what the next message writes again", () => {
  const part = cachePart(read(61 * MINUTE), false, facts());

  assert.equal(part?.tone, "alert");
  assert.equal(text(part), "cache cold · 289k to rewrite");
});

const HINT = { text: " · new task? /clear", style: "dim" };

test("a cold cache with a large context gives a dim hint", () => {
  const part = cachePart(read(61 * MINUTE), false, facts());

  assert.deepEqual(part?.extra, HINT);
  assert.deepEqual(part?.runs, [{ text: "cache cold · 289k to rewrite", style: "alert" }]);
});

test("the hint starts at 100,000 tokens, before the count is rounded", () => {
  const part = (tokens: number) => cachePart(read(61 * MINUTE), false, facts({ tokens }));

  assert.equal(text(part(99_999)), "cache cold · 100k to rewrite");
  assert.equal(part(99_999)?.extra, undefined);
  assert.equal(text(part(100_000)), "cache cold · 100k to rewrite");
  assert.deepEqual(part(100_000)?.extra, HINT);
});

test("a cold cache with a context of unknown size gives no hint", () => {
  for (const tokens of [null, Number.NaN]) {
    const part = cachePart(read(61 * MINUTE), false, facts({ tokens }));

    assert.equal(part?.tone, "alert");
    assert.equal(part?.extra, undefined);
  }
});

test("a large context gives no hint in the other states of the cache", () => {
  const parts: [string, Part | null][] = [
    ["cache 52m", cachePart(read(8 * MINUTE), false, facts())],
    ["cache 5m", cachePart(read(55 * MINUTE), false, facts())],
    ["cache warm", cachePart(read(61 * MINUTE), false, facts({ isWorking: true }))],
    ["cache: model changed · 289k to rewrite", cachePart(read(61 * MINUTE), false, facts({ model: "model-b" }))],
    ["cache compacted", cachePart(read(61 * MINUTE), true, facts())]
  ];

  for (const [state, part] of parts) {
    assert.equal(text(part), state);
    assert.equal(part?.extra, undefined, state);
  }
});

test("a cold cache with no context reading says cold only", () => {
  assert.equal(text(cachePart(read(61 * MINUTE), false, facts({ tokens: null }))), "cache cold");
});

test("an account with no limits has a cache of five minutes", () => {
  assert.equal(text(cachePart(read(2 * MINUTE), false, facts({ isSubscription: false }))), "cache 3m");
  assert.equal(cachePart(read(6 * MINUTE), false, facts({ isSubscription: false }))?.tone, "alert");
});

test("a named life wins over the guess on both kinds of account", () => {
  for (const isSubscription of [true, false]) {
    assert.equal(text(cachePart(read(2 * MINUTE), false, facts({ isSubscription, life: 5 * MINUTE }))), "cache 3m");
    assert.equal(text(cachePart(read(2 * MINUTE), false, facts({ isSubscription, life: 60 * MINUTE }))), "cache 58m");
  }
});

test("with no named life the account gives the guess", () => {
  assert.equal(text(cachePart(read(2 * MINUTE), false, facts({ isSubscription: true, life: null }))), "cache 58m");
  assert.equal(text(cachePart(read(2 * MINUTE), false, facts({ isSubscription: false, life: null }))), "cache 3m");
});

test("a life of five minutes on an account with limits warns in its last 50 seconds and then is cold", () => {
  const part = (ago: number) => cachePart(read(ago), false, facts({ life: 5 * MINUTE }));

  assert.equal(text(part(0)), "cache 5m");
  assert.equal(text(part(1)), "cache 4m");
  assert.equal(part(250_000 - 1)?.tone, "calm");
  assert.equal(part(250_000)?.tone, "warn");
  assert.equal(part(5 * MINUTE - 1)?.tone, "warn");
  assert.equal(part(5 * MINUTE)?.tone, "alert");
  assert.equal(text(part(5 * MINUTE)), "cache cold · 289k to rewrite");
});

test("a running turn keeps the cache warm", () => {
  const part = cachePart(read(61 * MINUTE), false, facts({ isWorking: true }));

  assert.equal(part?.tone, "calm");
  assert.equal(text(part), "cache warm");
});

test("another model than the one that wrote the cache warns", () => {
  const part = cachePart(read(8 * MINUTE), false, facts({ model: "model-b" }));

  assert.equal(part?.tone, "warn");
  assert.equal(text(part), "cache: model changed · 289k to rewrite");
});

test("a changed model shows the tokens of the context as the size to rewrite", () => {
  const part = cachePart(read(8 * MINUTE), false, facts({ model: "model-b", tokens: 412_000 }));

  assert.equal(text(part), "cache: model changed · 412k to rewrite");
});

test("a changed model with no token count, or a count of zero, shows no size", () => {
  for (const tokens of [null, 0]) {
    const part = cachePart(read(8 * MINUTE), false, facts({ model: "model-b", tokens }));

    assert.equal(part?.tone, "warn");
    assert.equal(text(part), "cache: model changed");
  }
});

test("the model before gets its countdown back", () => {
  const cache = read(8 * MINUTE);

  assert.equal(cachePart(cache, false, facts({ model: "model-b" }))?.tone, "warn");
  assert.equal(text(cachePart(cache, false, facts({ model: "model-a" }))), "cache 52m");
});

test("a changed model wins over a cache past its life", () => {
  const part = cachePart(read(61 * MINUTE), false, facts({ model: "model-b" }));

  assert.equal(part?.tone, "warn");
  assert.deepEqual(part?.runs, [{ text: "cache: model changed · 289k to rewrite", style: "warn" }]);
});

test("an unknown model is not a changed model", () => {
  assert.equal(text(cachePart(read(8 * MINUTE), false, facts({ model: null }))), "cache 52m");
  assert.equal(text(cachePart(read(8 * MINUTE, { model: null }), false, facts())), "cache 52m");
});

test("a compacted session says so, with or without a reading", () => {
  assert.equal(text(cachePart(null, true, facts())), "cache compacted");
  assert.equal(text(cachePart(read(8 * MINUTE), true, facts())), "cache compacted");
});

test("a turn that read less than 90% from the cache shows the share", () => {
  const part = cachePart(read(8 * MINUTE, { read: 700, written: 200, fresh: 100 }), false, facts());

  assert.equal(text(part), "cache 52m · 70% read");
});

test("a turn with no input tokens shows no share", () => {
  const part = cachePart(read(8 * MINUTE, { read: 0, written: 0, fresh: 0 }), false, facts());

  assert.equal(text(part), "cache 52m");
});

test("no reading draws no part", () => {
  assert.equal(cachePart(null, false, facts()), null);
  assert.equal(cachePart(read(0, { at: Number.NaN }), false, facts()), null);
});

test("the calm states have a coloured label", () => {
  const label = { text: "cache ", style: "label" };
  const partly = read(8 * MINUTE, { read: 700, written: 200, fresh: 100 });

  assert.deepEqual(cachePart(partly, false, facts())?.runs, [
    label,
    { text: "52m", style: "plain" },
    { text: " · 70% read", style: "dim" }
  ]);
  assert.deepEqual(cachePart(partly, false, facts({ isWorking: true }))?.runs, [label, { text: "warm", style: "plain" }]);
  assert.deepEqual(cachePart(null, true, facts())?.runs, [label, { text: "compacted", style: "dim" }]);
});

test("the states that warn are one run in their colour", () => {
  assert.deepEqual(cachePart(read(55 * MINUTE), false, facts())?.runs, [{ text: "cache 5m", style: "warn" }]);
  assert.deepEqual(cachePart(read(8 * MINUTE), false, facts({ model: "model-b" }))?.runs, [
    { text: "cache: model changed · 289k to rewrite", style: "warn" }
  ]);
  assert.deepEqual(cachePart(read(61 * MINUTE), false, facts())?.runs, [
    { text: "cache cold · 289k to rewrite", style: "alert" }
  ]);
});

test("the details say when the cache goes cold and how much came from it", async (t) => {
  // 11 November 2026 is a Wednesday.
  const now = new Date(2026, 10, 11, 23, 30).getTime();
  const reading = (ago: number, more: Partial<CacheReading> = {}) => read(ago, { at: now - ago, read: 850, written: 100, fresh: 50, ...more });
  const share = "At the last count, 85% came from the cache";
  const none = { read: 0, written: 0, fresh: 0 };
  const cases: [string, CacheReading, Partial<CacheFacts>, string[]][] = [
    ["a warm cache", reading(40 * MINUTE), {}, ["Goes cold at 23:50", share]],
    ["a cache that goes cold tomorrow", reading(8 * MINUTE), {}, ["Goes cold at Thu 00:22", share]],
    ["a cache in its last sixth", reading(55 * MINUTE), {}, ["Goes cold at 23:35", share]],
    ["a cache of five minutes", reading(2 * MINUTE), { life: 5 * MINUTE }, ["Goes cold at 23:33", share]],
    ["an account with no limits", reading(2 * MINUTE), { isSubscription: false }, ["Goes cold at 23:33", share]],
    ["a share that rounds", reading(40 * MINUTE, { read: 2, written: 1, fresh: 0 }), {}, ["Goes cold at 23:50", "At the last count, 67% came from the cache"]],
    ["nothing from the cache", reading(40 * MINUTE, { read: 0 }), {}, ["Goes cold at 23:50", "At the last count, 0% came from the cache"]],
    ["no input tokens", reading(40 * MINUTE, none), {}, ["Goes cold at 23:50"]],
    ["a cold cache", reading(61 * MINUTE), {}, [share]],
    ["a cold cache with a small context", reading(61 * MINUTE), { tokens: null }, [share]],
    ["a running turn", reading(8 * MINUTE), { isWorking: true }, [share]],
    ["a running turn with an unknown model", reading(8 * MINUTE), { isWorking: true, model: null }, [share]]
  ];

  for (const [name, cache, more, details] of cases) {
    await t.test(name, () => assert.deepEqual(cachePart(cache, false, facts({ now, ...more }))?.details, details));
  }
});

test("a cache with nothing to say about it has no details", async (t) => {
  const none = read(61 * MINUTE, { read: 0, written: 0, fresh: 0 });
  const cases: [string, Part | null][] = [
    ["a changed model", cachePart(read(8 * MINUTE), false, facts({ model: "model-b" }))],
    ["a changed model while a turn runs", cachePart(read(8 * MINUTE), false, facts({ model: "model-b", isWorking: true }))],
    ["a compacted conversation", cachePart(read(8 * MINUTE), true, facts())],
    ["a cold cache with no input tokens", cachePart(none, false, facts())],
    ["a running turn with no input tokens", cachePart(none, false, facts({ isWorking: true }))]
  ];

  for (const [name, part] of cases) {
    await t.test(name, () => assert.ok(part && !("details" in part)));
  }
});
