import { expect, mock, test } from "claude-code/testing";
import type { On } from "claude-code";
import type { Engine } from "claude-code/testing";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const NOW = Date.parse("2026-11-13T10:00:00Z");
const RESET = new Date(NOW + 2.5 * HOUR).toISOString();

const SURFACES = ["terminal", "desktop", "vscode"] as const;

const usage = (percentUsed: number, tokens: number, usd: number) => ({
  startedAt: NOW,
  context: { tokens, window: 200_000, percent: (tokens / 200_000) * 100 },
  rateLimits: [{ kind: "five_hour", percentUsed, resetsAt: RESET }],
  cost: { usd }
});
const NOTHING = { startedAt: NOW, context: { window: 200_000 }, rateLimits: [] };

const TURN = {
  turnId: "t1",
  answer: "done",
  durationMs: 1000,
  isAborted: false,
  reason: "answer",
  usage: { model: "api-model-a", input_tokens: 200, output_tokens: 50, cache_read_input_tokens: 9500, cache_creation_input_tokens: 300 }
};

const band = (bodyColumns: number, isWorking = false, props: Record<string, unknown> = {}) => ({
  plugin: "runway",
  component: "AbovePrompt",
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking,
    maxRows: 10,
    bodyColumns,
    scroll: { offset: 0, bodyRows: 10 },
    ...props
  }
});

// Each hook here stands for Claude Code: it answers what the mod asks and ends each event.
// The store is a Map of the test's own, so that a test can read what the mod left in it.
function world(on: On, readings: unknown[], saved: Record<string, unknown> = {}) {
  // An event can have one hook only in a test, so the hold goes around the hook of the clock.
  const held = (name: string, ...rest: unknown[]) => {
    const answer = rest.pop() as (...args: unknown[]) => unknown;
    const hook = async (...args: unknown[]) => {
      const first = it.beforeNow;
      it.beforeNow = null;
      await first?.();
      return answer(...args);
    };
    return (on as unknown as (...args: unknown[]) => void)(name, ...rest, name === "clock.now" ? hook : answer);
  };
  const clock = mock.clock(held as unknown as On, { now: NOW });
  const store = new Map(Object.entries(saved));
  // beforeRead gets the number of the read, so a test can change the store between two reads.
  const it = {
    clock,
    store,
    isReadOnly: false,
    isFull: false,
    reads: 0,
    writes: 0,
    deletes: 0,
    sets: 0,
    beforeRead: (_read: number, _key: string): void | Promise<void> => {},
    beforeKeys: (): void | Promise<void> => {},
    beforeUsage: (): void | Promise<void> => {},
    // Runs once, before the next look at the clock.
    beforeNow: null as (() => Promise<void>) | null,
    // Runs once, just before the next write of the view: another write in it comes first.
    beforeWrite: null as (() => Promise<void>) | null,
    // Runs once, between the next write of the view and what its writer does after it.
    afterWrite: null as (() => Promise<void>) | null,
    agents: [] as { status: string }[]
  };
  on("state.set", async (_, e, next) => {
    it.sets += 1;
    const first = it.beforeWrite;
    it.beforeWrite = null;
    await first?.();
    const result = await next(e);
    const run = it.afterWrite;
    it.afterWrite = null;
    await run?.();
    return result;
  });
  on("store.get", async (_, e) => {
    await it.beforeRead(++it.reads, e.key);
    return { value: store.get(e.key) } as never;
  });
  on("store.set", (_, e) => {
    it.writes += 1;
    if (it.isFull) {
      throw new Error("the store is full");
    }
    return { value: void store.set(e.key, e.value) } as never;
  });
  on("store.delete", (_, e) => {
    it.deletes += 1;
    if (it.isReadOnly) {
      throw new Error("the store is read-only");
    }
    return { value: void store.delete(e.key) } as never;
  });
  on("store.keys", async () => {
    await it.beforeKeys();
    return { value: [...store.keys()] } as never;
  });
  let asked = 0;
  on("session.usage", async () => {
    await it.beforeUsage();
    return { value: readings[Math.min(asked++, readings.length - 1)] } as never;
  });
  on("session.model", () => ({ value: "model-a" }) as never);
  on("agent.list", () => ({ value: it.agents }) as never);
  on("session.start", (_, e) => ({ cwd: e.cwd }) as never);
  on("session.measure", (_, e) => ({ changed: e.changed }));
  on("turn.complete", () => ({ text: "done" }) as never);
  on("session.end", (_, e) => ({ sessionId: e.sessionId }) as never);

  return it;
}

const END = { sessionId: "s1", resume: {} };

const START = { cwd: "/", surface: "terminal", isInteractive: true } as never;

type Drawing = Awaited<ReturnType<Engine["ui"]["mount"]>>;
type Drawn = { type: string; props?: Record<string, unknown>; hover?: unknown; children?: unknown[] };

// The texts of the row, without those of the hidden cards.
async function rowTexts(ui: Drawing) {
  const flow = (element: Drawn): { text: string; props: Record<string, unknown> }[] => {
    const { type, props = {}, children = [] } = element;
    if (type === "Text") {
      return [{ text: children.join(""), props }];
    }
    return props.display === "none" ? [] : (children as Drawn[]).flatMap(flow);
  };
  return flow((await ui.drawn()) as Drawn);
}

async function shown($: Engine, surface: (typeof SURFACES)[number], bodyColumns = 120, props = {}) {
  const ui = await $.ui.mount({ ...band(bodyColumns, false, props), surface } as never);
  const texts = await rowTexts(ui);
  await ui.unmount();

  return texts.map((text) => text.text).join("");
}

test("the band shows every part with a reading, on every surface", async ($, on) => {
  const { clock } = world(on, [usage(34, 60_000, 1.5), usage(35.5, 80_000, 2.08)]);
  await $.session.start(START);
  await $.turn.complete(TURN as never);
  await clock.advance(1000);

  for (const surface of SURFACES) {
    expect(await shown($, surface)).toBe(
      "5h ▰▰▰▱▱▱▱▱ 36% 2h29m │ ctx 80k 40% │ cache 59m │ ≈ $2.08 (+$0.58 · +1.5% 5h)"
    );
  }
});

test("with no reading the mod draws nothing of its own", async ($, on) => {
  const it = world(on, [NOTHING]);
  await $.session.start(START);

  for (const surface of SURFACES) {
    expect(await shown($, surface)).toBe("");
  }
  expect(it.store.size).toBe(0);
  expect(it.deletes).toBe(0);
});

test("a narrow band drops whole parts", async ($, on) => {
  const { clock } = world(on, [usage(34, 60_000, 1.5), usage(35.5, 80_000, 2.08)]);
  await $.session.start(START);
  await $.turn.complete(TURN as never);
  await clock.advance(1000);

  expect(await shown($, "terminal", 30)).toBe("5h ▰▰▰▱▱▱▱▱ 36% 2h29m");
  expect(await shown($, "terminal", 10)).toBe("");
});

test("the times move with the clock", async ($, on) => {
  const { clock } = world(on, [usage(34, 60_000, 1.5), usage(35.5, 80_000, 2.08)]);
  await $.session.start(START);
  await $.turn.complete(TURN as never);
  await clock.advance(55 * MINUTE);

  const row = await shown($, "terminal");
  expect(row).toContain("cache 5m");
  expect(row).toContain("1h35m");
});

test("an answer that wrote 5-minute cache sets the countdown, and one that only reads keeps it", async ($, on) => {
  const { clock } = world(on, [usage(34, 60_000, 1.5), usage(35.5, 80_000, 2.08)]);
  const answer = (short: number) => ({
    ...TURN,
    usage: { ...TURN.usage, cache_creation_input_tokens: short, ephemeral_5m_input_tokens: short, ephemeral_1h_input_tokens: 0 }
  });
  await $.session.start(START);
  await $.turn.complete(answer(300) as never);
  expect(await shown($, "terminal")).toContain("cache 5m");

  await clock.advance(2 * MINUTE);
  expect(await shown($, "terminal")).toContain("cache 3m");
  await $.turn.complete(answer(0) as never);
  expect(await shown($, "terminal")).toContain("cache 5m");
});

test("a measure updates the band and is passed on unchanged", async ($, on) => {
  world(on, [NOTHING]);
  await $.session.start(START);

  const result = await $.session.measure({
    context: { tokens: 150_000, window: 200_000, percent: 75 },
    rateLimits: [{ kind: "seven_day", percentUsed: 12, resetsAt: new Date(NOW + 100 * HOUR).toISOString() }],
    changed: ["context", "rateLimits"]
  } as never);

  expect(result).toEqual({ changed: ["context", "rateLimits"] });
  expect(await shown($, "terminal")).toBe("ctx 150k 75% │ 7d ▰▱▱▱▱▱▱▱ 12% 4d4h");
});

test("a turn is passed on unchanged, and a subagent's turn is not a prompt", async ($, on) => {
  world(on, [NOTHING, usage(35.5, 80_000, 2.08)]);
  await $.session.start(START);

  const result = await $.turn.complete({ ...TURN, agentId: "a1" } as never);

  expect(result).toMatchObject({ text: "done" });
  expect(await shown($, "terminal")).toBe("");
});

test("a new session shows the limits that another session saved", async ($, on) => {
  const saved = { at: NOW, limits: [{ kind: "five_hour", percentUsed: 34, resetsAt: RESET }] };
  world(on, [NOTHING], { limits: saved });
  await $.session.start(START);

  expect(await shown($, "terminal")).toBe("5h ▰▰▰▱▱▱▱▱ 34% 2h30m");
});

test("a saved reading whose reset time has passed is not shown, and is deleted", async ($, on) => {
  const old = new Date(NOW - MINUTE).toISOString();
  const { store } = world(on, [NOTHING], { limits: { limits: [{ kind: "five_hour", percentUsed: 34, resetsAt: old }] } });
  await $.session.start(START);

  expect(await shown($, "terminal")).toBe("");
  expect(store.has("limits")).toBe(false);
});

test("a saved reading whose reset time is now counts as passed", async ($, on) => {
  const { store } = world(on, [NOTHING], { limits: { limits: [{ kind: "five_hour", percentUsed: 34, resetsAt: new Date(NOW).toISOString() }] } });
  await $.session.start(START);

  expect(await shown($, "terminal")).toBe("");
  expect(store.has("limits")).toBe(false);
});

test("a saved reading with one limit still in its window stays, and that limit shows", async ($, on) => {
  const saved = {
    limits: [
      { kind: "five_hour", percentUsed: 34, resetsAt: new Date(NOW - MINUTE).toISOString() },
      { kind: "seven_day", percentUsed: 12, resetsAt: new Date(NOW + 100 * HOUR).toISOString() }
    ]
  };
  const { store } = world(on, [NOTHING], { limits: saved });
  await $.session.start(START);

  expect(await shown($, "terminal")).toBe("7d ▰▱▱▱▱▱▱▱ 12% 4d4h");
  expect(store.get("limits")).toEqual(saved);
});

test("a saved reading of a window the mod does not know, with nothing used, stays while its reset is ahead", async ($, on) => {
  const saved = { limits: [{ kind: "one_minute", percentUsed: 0, resetsAt: RESET }] };
  const { store } = world(on, [NOTHING], { limits: saved });
  await $.session.start(START);

  expect(await shown($, "terminal")).toBe("");
  expect(store.get("limits")).toEqual(saved);
});

test("a stored value that is not a reading is deleted", async ($, on) => {
  const { store } = world(on, [NOTHING], { limits: "none", other: { limits: [{ kind: "five_hour", percentUsed: 34 }] } });
  await $.session.start(START);

  expect(await shown($, "terminal")).toBe("");
  expect([...store.keys()]).toEqual(["other"]);
});

test("a saved limit with no reset time is deleted", async ($, on) => {
  const { store } = world(on, [NOTHING], { limits: { limits: [{ kind: "five_hour", percentUsed: 34 }] } });
  await $.session.start(START);

  expect(await shown($, "terminal")).toBe("");
  expect(store.size).toBe(0);
});

test("a session with its own limits deletes a saved reading whose reset time has passed", async ($, on) => {
  const old = new Date(NOW - MINUTE).toISOString();
  const { store } = world(on, [usage(34, 60_000, 1.5)], { limits: { limits: [{ kind: "seven_day", percentUsed: 80, resetsAt: old }] } });
  await $.session.start(START);

  expect(await shown($, "terminal")).toBe("5h ▰▰▰▱▱▱▱▱ 34% 2h30m │ ctx 60k 30% │ ≈ $1.50");
  expect(store.has("limits")).toBe(false);
});

test("a reading that another session saves during the start is not deleted", async ($, on) => {
  const old = new Date(NOW - MINUTE).toISOString();
  const fresh = { limits: [{ kind: "five_hour", percentUsed: 50, resetsAt: RESET }] };
  const it = world(on, [NOTHING], { limits: { limits: [{ kind: "five_hour", percentUsed: 34, resetsAt: old }] } });
  it.beforeRead = (read) => void (read === 2 && it.store.set("limits", fresh));
  await $.session.start(START);

  expect(it.reads).toBe(2);
  expect(it.store.get("limits")).toEqual(fresh);
  expect(it.deletes).toBe(0);
});

test("a reading that another session deletes during the start needs no delete", async ($, on) => {
  const old = new Date(NOW - MINUTE).toISOString();
  const it = world(on, [NOTHING], { limits: { limits: [{ kind: "five_hour", percentUsed: 34, resetsAt: old }] } });
  it.beforeRead = (read) => void (read === 2 && it.store.delete("limits"));
  await $.session.start(START);

  expect(it.reads).toBe(2);
  expect(it.deletes).toBe(0);
});

test("a reading with no limit left that another session saves during the start is deleted too", async ($, on) => {
  const old = new Date(NOW - MINUTE).toISOString();
  const it = world(on, [NOTHING], { limits: { limits: [{ kind: "five_hour", percentUsed: 34, resetsAt: old }] } });
  it.beforeRead = (read) =>
    void (read === 2 && it.store.set("limits", { limits: [{ kind: "seven_day", percentUsed: 80, resetsAt: old }] }));
  await $.session.start(START);

  expect(it.reads).toBe(2);
  expect(it.store.has("limits")).toBe(false);
  expect(it.deletes).toBe(1);
});

test("a delete that fails leaves the band and the timer, and the start still ends", async ($, on) => {
  const old = new Date(NOW - MINUTE).toISOString();
  const it = world(on, [usage(34, 60_000, 1.5)], { limits: { limits: [{ kind: "seven_day", percentUsed: 80, resetsAt: old }] } });
  const { clock, store } = it;
  it.isReadOnly = true;
  let draws = 0;
  on("ui.invalidate", () => {
    draws += 1;
    return { value: undefined } as never;
  });

  const result = await $.session.start(START);
  expect(result).toMatchObject({ cwd: "/" });
  expect(await shown($, "terminal")).toBe("5h ▰▰▰▱▱▱▱▱ 34% 2h30m │ ctx 60k 30% │ ≈ $1.50");

  await clock.advance(MINUTE);
  expect(draws).toBeGreaterThan(0);
  expect(store.has("limits")).toBe(true);
});

test("limits that left the account leave the band and the saved reading", async ($, on) => {
  const saved = { limits: [{ kind: "five_hour", percentUsed: 30, resetsAt: RESET }] };
  const { store } = world(on, [usage(34, 60_000, 1.5)], { limits: saved });
  await $.session.start(START);
  await $.session.measure({
    context: { tokens: 60_000, window: 200_000, percent: 30 },
    rateLimits: [],
    changed: ["rateLimits"]
  } as never);

  expect(await shown($, "terminal")).toBe("ctx 60k 30% │ $1.50");
  expect(store.has("limits")).toBe(false);
});

// A limit with no reset time: the band of its own session shows it, but a new session could not.
const BARE = [{ kind: "five_hour", percentUsed: 34 }];
const bare = { ...NOTHING, context: { tokens: 60_000, window: 200_000 }, rateLimits: BARE, cost: { usd: 1.5 } };

test("an answer saves its limits that have a reset time", async ($, on) => {
  const { store } = world(on, [NOTHING, usage(35.5, 80_000, 2.08)]);
  await $.session.start(START);
  await $.turn.complete(TURN as never);

  expect(store.get("limits")).toEqual({ at: NOW, limits: [{ kind: "five_hour", percentUsed: 35.5, resetsAt: RESET }] });
});

test("an answer whose limits have no reset time shows them and saves no reading", async ($, on) => {
  const it = world(on, [NOTHING, bare]);
  await $.session.start(START);
  await $.turn.complete(TURN as never);

  expect(await shown($, "terminal")).toBe("5h ▰▰▰▱▱▱▱▱ 34% │ ctx 60k 30% │ cache 1h │ ≈ $1.50");
  expect(it.store.has("limits")).toBe(false);
  expect(it.deletes).toBe(0);
});

test("an answer whose limit has a reset time that is not a date saves no reading", async ($, on) => {
  const it = world(on, [NOTHING, { ...bare, rateLimits: [{ ...BARE[0], resetsAt: "soon" }] }]);
  await $.session.start(START);
  await $.turn.complete(TURN as never);

  expect(await shown($, "terminal")).toBe("5h ▰▰▰▱▱▱▱▱ 34% │ ctx 60k 30% │ cache 1h │ ≈ $1.50");
  expect(it.store.has("limits")).toBe(false);
  expect(it.deletes).toBe(0);
});

test("a measure whose limits have no reset time saves no reading", async ($, on) => {
  const it = world(on, [NOTHING]);
  await $.session.start(START);
  await $.session.measure({ context: { tokens: 60_000, window: 200_000, percent: 30 }, rateLimits: BARE, changed: ["rateLimits"] } as never);

  expect(await shown($, "terminal")).toBe("5h ▰▰▰▱▱▱▱▱ 34% │ ctx 60k 30%");
  expect(it.store.has("limits")).toBe(false);
  expect(it.deletes).toBe(0);
});

test("of an answer's limits, only those with a reset time are saved", async ($, on) => {
  const timed = { kind: "seven_day", percentUsed: 12, resetsAt: new Date(NOW + 100 * HOUR).toISOString() };
  const { store } = world(on, [NOTHING, { ...bare, rateLimits: [...BARE, timed] }]);
  await $.session.start(START);
  await $.turn.complete(TURN as never);

  expect(await shown($, "terminal")).toBe("5h ▰▰▰▱▱▱▱▱ 34% │ 7d ▰▱▱▱▱▱▱▱ 12% 4d4h │ ctx 60k 30% │ cache 1h │ ≈ $1.50");
  expect(store.get("limits")).toEqual({ at: NOW, limits: [timed] });
});

test("an answer whose limits have no reset time keeps the reading that another session saved", async ($, on) => {
  const saved = { limits: [{ kind: "five_hour", percentUsed: 50, resetsAt: RESET }] };
  const it = world(on, [NOTHING, bare], { limits: saved });
  await $.session.start(START);
  expect(await shown($, "terminal")).toBe("5h ▰▰▰▰▱▱▱▱ 50% 2h30m");

  await $.turn.complete(TURN as never);

  expect(await shown($, "terminal")).toBe("5h ▰▰▰▱▱▱▱▱ 34% │ ctx 60k 30% │ cache 1h │ ≈ $1.50");
  expect(it.store.get("limits")).toEqual(saved);
  expect(it.deletes).toBe(0);
});

test("a session that starts with limits with no reset time keeps the reading that another session saved", async ($, on) => {
  const saved = { limits: [{ kind: "five_hour", percentUsed: 50, resetsAt: RESET }] };
  const it = world(on, [bare], { limits: saved });
  await $.session.start(START);
  await $.turn.complete(TURN as never);

  expect(await shown($, "terminal")).toBe("5h ▰▰▰▱▱▱▱▱ 34% │ ctx 60k 30% │ cache 1h │ ≈ $1.50");
  expect(it.store.get("limits")).toEqual(saved);
  expect(it.deletes).toBe(0);
});

test("a window the mod does not know draws no part", async ($, on) => {
  world(on, [NOTHING]);
  await $.session.start(START);
  await $.session.measure({
    context: { tokens: 60_000, window: 200_000, percent: 30 },
    rateLimits: [{ kind: "spend_limit", percentUsed: 140 }],
    cost: { usd: 1.5 },
    changed: ["context", "rateLimits", "cost"]
  } as never);

  expect(await shown($, "terminal")).toBe("ctx 60k 30% │ $1.50");
});

test("a survey takes the band", async ($, on) => {
  world(on, [usage(34, 60_000, 1.5)]);
  await $.session.start(START);

  const ui = await $.ui.mount({
    ...band(120),
    props: { ...band(120).props, hasSurvey: true },
    surface: "terminal"
  } as never);
  expect(await ui.find({ type: "Text" })).toBeUndefined();
  await ui.unmount();
});

test("a compaction of the main thread shows on the cache part", async ($, on) => {
  world(on, [usage(34, 60_000, 1.5), usage(35.5, 80_000, 2.08)]);
  const messages = [{ role: "user", text: "summary", toolUses: [] }];
  on("session.compact", (_, e) => (e.trigger === "auto" ? { skip: "no" } : { messages }) as never);
  await $.session.start(START);
  await $.turn.complete(TURN as never);

  const skipped = await $.session.compact({ trigger: "auto", messages } as never);
  expect(skipped).toEqual({ skip: "no" });
  await $.session.compact({ trigger: "precompute", messages } as never);
  await $.session.compact({ trigger: "manual", messages, agentId: "a1" } as never);
  expect(await shown($, "terminal")).toContain("cache 1h");

  const done = await $.session.compact({ trigger: "manual", messages } as never);
  expect(done).toMatchObject({ messages });
  expect(await shown($, "terminal")).toContain("cache compacted");
});

test("after /clear the limits stay, the conversation's figures go and the clock goes on", async ($, on) => {
  const { clock } = world(on, [usage(34, 60_000, 1.5), usage(35.5, 80_000, 2.08)]);
  let draws = 0;
  on("ui.invalidate", () => {
    draws += 1;
    return { value: undefined } as never;
  });
  await $.session.start(START);
  await $.turn.complete(TURN as never);

  const result = await $.session.end({ ...END, reason: "clear" } as never);
  expect(result).toMatchObject({ sessionId: "s1" });
  expect(await shown($, "terminal")).toBe("5h ▰▰▰▱▱▱▱▱ 36% 2h30m");

  await clock.advance(MINUTE);
  expect(draws).toBeGreaterThan(0);
});

test("a run with no person at the prompt starts no timer", async ($, on) => {
  const { clock } = world(on, [usage(34, 60_000, 1.5)]);
  let draws = 0;
  on("ui.invalidate", () => {
    draws += 1;
    return { value: undefined } as never;
  });
  await $.session.start({ cwd: "/", surface: null, isInteractive: false } as never);
  await clock.advance(5 * MINUTE);

  expect(draws).toBe(0);
});

test("a running turn shows the cache as warm", async ($, on) => {
  world(on, [usage(34, 60_000, 1.5), usage(35.5, 80_000, 2.08)]);
  await $.session.start(START);
  await $.turn.complete(TURN as never);

  const ui = await $.ui.mount({ ...band(120, true), surface: "terminal" } as never);
  const texts = await rowTexts(ui);
  expect(texts.map((text) => text.text).join("").split(" │ ")).toContain("cache warm");
  await ui.unmount();
});

test("an answer on an account with no limits drops the limits that another session saved", async ($, on) => {
  const saved = { limits: [{ kind: "five_hour", percentUsed: 34, resetsAt: RESET }] };
  const { store } = world(on, [NOTHING, { ...NOTHING, context: { tokens: 60_000, window: 200_000 }, cost: { usd: 1.5 } }], { limits: saved });
  await $.session.start(START);
  expect(await shown($, "terminal")).toBe("5h ▰▰▰▱▱▱▱▱ 34% 2h30m");

  await $.turn.complete(TURN as never);

  expect(await shown($, "terminal")).toBe("ctx 60k 30% │ cache 5m │ $1.50");
  expect(store.has("limits")).toBe(false);
});

const TICK = 30_000;
const record = (percentUsed: number, at?: unknown) => ({
  ...(at === undefined ? {} : { at }),
  limits: [{ kind: "five_hour", percentUsed, resetsAt: RESET }]
});
const measured = (percentUsed: number, changed: string[]) =>
  ({ ...usage(percentUsed, 60_000, 1.5), changed }) as never;
const IDLE_TURN = {
  ...TURN,
  usage: { ...TURN.usage, input_tokens: 0, output_tokens: 0, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 }
};

test("a later reading of another session shows after one tick, and then the band is drawn again", async ($, on) => {
  const it = world(on, [NOTHING, usage(39, 60_000, 1.5)]);
  const steps: string[] = [];
  on("ui.invalidate", () => {
    steps.push("draw");
    return { value: undefined } as never;
  });
  await $.session.start(START);
  await $.turn.complete(TURN as never);
  await it.clock.advance(TICK);
  expect(await shown($, "terminal")).toContain("39% 2h29m");

  it.beforeRead = () => void steps.push("read");
  it.store.set("limits", record(41, NOW + TICK + 1000));
  steps.length = 0;
  await it.clock.advance(TICK);

  expect(steps).toEqual(["draw", "read", "draw"]);
  expect(await shown($, "terminal")).toContain("41% 2h29m");
});

test("an earlier reading of another session does not show", async ($, on) => {
  const it = world(on, [NOTHING, usage(39, 60_000, 1.5)]);
  await $.session.start(START);
  await $.turn.complete(TURN as never);
  it.store.set("limits", record(30, NOW - 1000));
  await it.clock.advance(2 * TICK);

  expect(it.reads).toBe(3);
  expect(await shown($, "terminal")).toContain("39%");
});

test("the tick after a save reads nothing, and the next one reads", async ($, on) => {
  const it = world(on, [NOTHING, usage(39, 60_000, 1.5)]);
  await $.session.start(START);
  await $.turn.complete(TURN as never);
  it.store.set("limits", record(41, NOW + 1000));
  const reads = it.reads;

  await it.clock.advance(TICK);
  expect(it.reads).toBe(reads);
  expect(await shown($, "terminal")).toContain("39%");

  await it.clock.advance(TICK);
  expect(it.reads).toBe(reads + 1);
  expect(await shown($, "terminal")).toContain("41%");
});

test("an idle tick does one read, one draw and no write", async ($, on) => {
  const it = world(on, [NOTHING], { limits: record(34, NOW - 1000) });
  let draws = 0;
  on("ui.invalidate", () => {
    draws += 1;
    return { value: undefined } as never;
  });
  await $.session.start(START);
  const reads = it.reads;
  draws = 0;
  await it.clock.advance(TICK);

  expect(it.reads).toBe(reads + 1);
  expect(draws).toBe(1);
  expect(it.writes).toBe(0);
  expect(it.deletes).toBe(0);
});

test("a run with no person at the prompt reads the store at its start only", async ($, on) => {
  const it = world(on, [NOTHING]);
  await $.session.start({ cwd: "/", surface: null, isInteractive: false } as never);
  await it.clock.advance(5 * MINUTE);

  expect(it.reads).toBe(1);
});

test("a store that fails on a tick leaves the band, and the next tick tries again", async ($, on) => {
  const it = world(on, [usage(39, 60_000, 1.5)]);
  await $.session.start(START);
  it.store.set("limits", record(41, NOW + 1000));
  it.beforeRead = () => {
    throw new Error("the store cannot be read");
  };
  await it.clock.advance(TICK);
  expect(it.reads).toBe(2);
  expect(await shown($, "terminal")).toContain("39%");

  it.beforeRead = () => {};
  await it.clock.advance(TICK);
  expect(await shown($, "terminal")).toContain("41%");
});

test("the next answer shows its own limits again, and its share counts from the last own answer", async ($, on) => {
  const it = world(on, [usage(34, 60_000, 1), usage(39, 60_000, 1.5), usage(40, 60_000, 2)]);
  await $.session.start(START);
  await $.turn.complete(TURN as never);
  it.store.set("limits", record(60, NOW + 1000));
  await it.clock.advance(2 * TICK);
  expect(await shown($, "terminal")).toContain("60%");

  await $.turn.complete(TURN as never);
  await it.clock.advance(1000);

  const row = await shown($, "terminal");
  expect(row).toContain("40%");
  expect(row).toContain("+1.0% 5h");
  expect(it.store.get("limits")).toEqual(record(40, NOW + 2 * TICK));
});

test("a later reading stays after a measure that does not name the limits, and after /clear", async ($, on) => {
  const it = world(on, [usage(39, 60_000, 1.5)]);
  await $.session.start(START);
  const other = record(41, NOW + 1000);
  it.store.set("limits", other);
  await it.clock.advance(TICK);
  await $.session.measure(measured(39, ["cost"]));
  expect(await shown($, "terminal")).toContain("41%");

  await $.session.end({ ...END, reason: "clear" } as never);
  expect(await shown($, "terminal")).toContain("41%");
  expect(it.store.get("limits")).toEqual(other);
});

test("limits that left the account do not come back with an older reading", async ($, on) => {
  const it = world(on, [NOTHING, usage(39, 60_000, 1.5)]);
  await $.session.start(START);
  await $.turn.complete(TURN as never);
  await it.clock.advance(TICK);
  await $.session.measure({ ...usage(39, 60_000, 1.5), rateLimits: [], changed: ["rateLimits"] } as never);
  expect(it.store.has("limits")).toBe(false);

  it.store.set("limits", record(39, NOW));
  await it.clock.advance(2 * TICK);
  expect(await shown($, "terminal")).not.toContain("5h");
});

test("a measure that names the limits saves them with its time", async ($, on) => {
  const it = world(on, [NOTHING]);
  await $.session.start(START);
  await it.clock.set(NOW + 5000);
  await $.session.measure(measured(39, ["rateLimits"]));

  expect(it.store.get("limits")).toEqual(record(39, NOW + 5000));
});

test("a turn that sent nothing and a measure of something else leave the saved reading and its time", async ($, on) => {
  const it = world(on, [NOTHING, usage(39, 60_000, 1.5), usage(40, 60_000, 1.5)]);
  await $.session.start(START);
  await $.turn.complete(TURN as never);
  await it.clock.set(NOW + 5000);
  await $.turn.complete(IDLE_TURN as never);
  await $.session.measure(measured(40, ["cost"]));

  expect(it.writes).toBe(1);
  expect(it.store.get("limits")).toEqual(record(39, NOW));
});

test("a reading saved after the event stays, also when the clock has passed its time", async ($, on) => {
  const it = world(on, [NOTHING, usage(39, 60_000, 1.5)]);
  await $.session.start(START);
  const other = record(41, NOW + 1000);
  it.beforeRead = async () => {
    await it.clock.set(NOW + 2000);
    it.store.set("limits", other);
  };
  await $.turn.complete(TURN as never);

  expect(it.store.get("limits")).toEqual(other);
  expect(it.writes).toBe(0);
});

test("a saved reading with a time in the future is replaced by the next answer", async ($, on) => {
  const it = world(on, [NOTHING, usage(39, 60_000, 1.5)], { limits: record(41, NOW + HOUR) });
  await $.session.start(START);
  await $.turn.complete(TURN as never);

  expect(it.store.get("limits")).toEqual(record(39, NOW));
});

test("a second event at the same time is saved", async ($, on) => {
  const it = world(on, [NOTHING, usage(39, 60_000, 1.5)]);
  await $.session.start(START);
  await $.session.measure(measured(38, ["rateLimits"]));
  await $.turn.complete(TURN as never);

  expect(it.store.get("limits")).toEqual(record(39, NOW));
});

test("a saved reading with no time shows at the start, and the next answer replaces it", async ($, on) => {
  const it = world(on, [NOTHING, usage(39, 60_000, 1.5)], { limits: record(34) });
  await $.session.start(START);
  expect(await shown($, "terminal")).toBe("5h ▰▰▰▱▱▱▱▱ 34% 2h30m");

  await $.turn.complete(TURN as never);
  expect(it.store.get("limits")).toEqual(record(39, NOW));
});

test("a saved reading with no usable time changes nothing on a tick", async ($, on) => {
  const it = world(on, [NOTHING, usage(39, 60_000, 1.5)]);
  await $.session.start(START);
  await $.turn.complete(TURN as never);
  await it.clock.advance(TICK);

  for (const saved of [record(41), record(41, "soon"), record(41, NOW + HOUR), "none"]) {
    const reads = it.reads;
    it.store.set("limits", saved);
    await it.clock.advance(TICK);
    expect(it.reads).toBe(reads + 1);
    expect(await shown($, "terminal")).toContain("39%");
  }
});

const EMPTIED = { ...usage(39, 60_000, 1.5), rateLimits: [] };

test("a session whose answer brought no limits takes no later reading, and its next answer leaves that one", async ($, on) => {
  const it = world(on, [NOTHING, EMPTIED]);
  await $.session.start(START);
  await $.turn.complete(TURN as never);
  const other = record(41, NOW + 1000);
  it.store.set("limits", other);
  const reads = it.reads;
  await it.clock.advance(2 * TICK);
  expect(it.reads).toBeGreaterThan(reads);
  expect(await shown($, "terminal")).not.toContain("5h");

  await $.turn.complete(TURN as never);
  expect(it.store.get("limits")).toEqual(other);
  expect(it.deletes).toBe(0);
});

test("a session whose answer brought no limits takes no saved reading when it starts again", async ($, on) => {
  const it = world(on, [NOTHING, EMPTIED]);
  await $.session.start(START);
  await $.turn.complete(TURN as never);
  const other = record(41, NOW);
  it.store.set("limits", other);
  await $.session.start(START);

  expect(await shown($, "terminal")).not.toContain("5h");
  expect(it.store.get("limits")).toEqual(other);
});

test("limits that left the account leave a later reading of another session in the store", async ($, on) => {
  const it = world(on, [usage(39, 60_000, 1.5)]);
  await $.session.start(START);
  const other = record(41, NOW + 1000);
  it.beforeRead = async () => {
    await it.clock.set(NOW + 2000);
    it.store.set("limits", other);
  };
  await $.session.measure({ ...EMPTIED, changed: ["rateLimits"] } as never);

  expect(await shown($, "terminal")).not.toContain("5h");
  expect(it.store.get("limits")).toEqual(other);
  expect(it.deletes).toBe(0);
});

// Holds one event at a point, so that another one can run beside it. An event that a test starts
// inside the other one would not do: the other one can then read what it wrote.
function hold() {
  let reach = () => {};
  let release = () => {};
  const reached = new Promise<void>((resolve) => (reach = resolve));
  const released = new Promise<void>((resolve) => (release = resolve));
  const wait = () => {
    reach();
    return released;
  };
  return { reached, release, wait };
}

test("a turn that ends while a measure takes the limits away does not keep the saved reading", async ($, on) => {
  const it = world(on, [usage(39, 60_000, 1.5), EMPTIED], { limits: record(39, NOW - 1000) });
  await $.session.start(START);
  const pause = hold();
  it.afterWrite = pause.wait;
  const first = $.session.measure({ ...EMPTIED, changed: ["rateLimits"] } as never);
  await pause.reached;
  await it.clock.set(NOW + 1000);
  await $.turn.complete(TURN as never);
  pause.release();
  await first;

  expect(await shown($, "terminal")).not.toContain("5h");
  expect(it.store.has("limits")).toBe(false);
});

test("a turn that brings limits while a measure takes them away keeps its saved reading", async ($, on) => {
  const it = world(on, [usage(39, 60_000, 1.5), usage(40, 60_000, 2)], { limits: record(39, NOW - 1000) });
  await $.session.start(START);
  const pause = hold();
  it.afterWrite = pause.wait;
  const first = $.session.measure({ ...EMPTIED, changed: ["rateLimits"] } as never);
  await pause.reached;
  await it.clock.set(NOW + 1000);
  await $.turn.complete(TURN as never);
  pause.release();
  await first;
  await it.clock.advance(1000);

  expect(await shown($, "terminal")).toContain("40%");
  expect(it.store.get("limits")).toEqual(record(40, NOW + 1000));
});

test("a turn whose limits are never saved does not keep the reading that a measure takes away", async ($, on) => {
  const it = world(on, [usage(39, 60_000, 1.5), bare], { limits: record(39, NOW - 1000) });
  await $.session.start(START);
  const pause = hold();
  it.afterWrite = pause.wait;
  const first = $.session.measure({ ...EMPTIED, changed: ["rateLimits"] } as never);
  await pause.reached;
  await it.clock.set(NOW + 1000);
  await $.turn.complete(TURN as never);
  pause.release();
  await first;

  expect(await shown($, "terminal")).toContain("34%");
  expect(it.store.has("limits")).toBe(false);
});

test("a measure with the old limits does not save them again after a turn took them away", async ($, on) => {
  const it = world(on, [usage(39, 60_000, 1.5), EMPTIED], { limits: record(39, NOW - 1000) });
  await $.session.start(START);
  const pause = hold();
  it.afterWrite = pause.wait;
  const first = $.turn.complete(TURN as never);
  await pause.reached;
  await it.clock.set(NOW + 1000);
  await $.session.measure(measured(39, ["context"]));
  pause.release();
  await first;

  expect(await shown($, "terminal")).not.toContain("5h");
  expect(it.store.has("limits")).toBe(false);
  expect(it.writes).toBe(0);
});

test("a turn does not save its limits after a later measure took them away", async ($, on) => {
  const it = world(on, [NOTHING, usage(39, 60_000, 1.5)]);
  await $.session.start(START);
  const pause = hold();
  it.afterWrite = pause.wait;
  const first = $.turn.complete(TURN as never);
  await pause.reached;
  await it.clock.set(NOW + 1000);
  await $.session.measure({ ...EMPTIED, changed: ["rateLimits"] } as never);
  pause.release();
  await first;

  expect(await shown($, "terminal")).not.toContain("5h");
  expect(it.store.has("limits")).toBe(false);
  expect(it.writes).toBe(0);
});

test("a measure saves its limits when a turn with an earlier time changes the view after it", async ($, on) => {
  const it = world(on, [NOTHING, usage(39, 60_000, 1.5)]);
  await $.session.start(START);
  const usageRead = hold();
  it.beforeUsage = usageRead.wait;
  const turn = $.turn.complete(TURN as never);
  await usageRead.reached;
  await it.clock.set(NOW + 1000);
  const write = hold();
  it.afterWrite = write.wait;
  const measure = $.session.measure(measured(40, ["rateLimits"]));
  await write.reached;
  usageRead.release();
  await turn;
  write.release();
  await measure;

  expect(it.store.get("limits")).toEqual(record(40, NOW + 1000));
});

test("a reading that another session saves while the turn reads its figures stays", async ($, on) => {
  const other = record(41, NOW + 1000);
  const it = world(on, [NOTHING, usage(39, 60_000, 1.5)]);
  await $.session.start(START);
  it.beforeUsage = async () => {
    await it.clock.set(NOW + 2000);
    it.store.set("limits", other);
  };
  await $.turn.complete(TURN as never);

  expect(await shown($, "terminal")).toContain("39%");
  expect(it.store.get("limits")).toEqual(other);
  expect(it.writes).toBe(0);
});

const EARLY_RESET = new Date(NOW + 4 * HOUR + 47 * MINUTE).toISOString();
const early = (percentUsed: number) => ({
  ...usage(percentUsed, 60_000, 1.5),
  rateLimits: [{ kind: "five_hour", percentUsed, resetsAt: EARLY_RESET }]
});

test("two answers 15 minutes apart show when the limit ends at the recent pace, on every surface", async ($, on) => {
  const it = world(on, [NOTHING, early(35), early(41)]);
  await $.session.start(START);
  await $.turn.complete(TURN as never);
  expect(await shown($, "terminal")).not.toContain("ends in");

  await it.clock.advance(15 * MINUTE);
  await $.turn.complete(TURN as never);
  await it.clock.advance(1000);

  for (const surface of SURFACES) {
    expect(await shown($, surface)).toContain("41% 4h31m ends in 2h27m");
    const ui = await $.ui.mount({ ...band(80), surface } as never);
    const end = await ui.find({ type: "Text", text: /ends in/ });
    expect(end?.props).toMatchObject({ color: "warning" });
    await ui.unmount();
  }
  expect([...it.store]).toEqual([["limits", { at: NOW + 15 * MINUTE, limits: early(41).rateLimits }]]);
  expect(it.writes).toBe(2);
});

test("a reading of another session counts for the recent pace with its own time", async ($, on) => {
  const it = world(on, [NOTHING, usage(35, 60_000, 1.5)]);
  await $.session.start(START);
  await $.turn.complete(TURN as never);
  await it.clock.advance(14 * MINUTE);
  it.store.set("limits", record(47, NOW + 10 * MINUTE));
  await it.clock.advance(MINUTE);
  expect(await shown($, "terminal")).toContain("47% 2h15m ends in 1h6m");

  // The reading stops counting 15 minutes after its own time, not after the tick that took it.
  await it.clock.advance(10 * MINUTE);
  expect(await shown($, "terminal")).toContain("ends in");
  await it.clock.advance(TICK);
  expect(await shown($, "terminal")).not.toContain("ends in");
});

test("a full calm band has its colours on every surface, and none of them warns", async ($, on) => {
  const seven = { kind: "seven_day", percentUsed: 12, resetsAt: new Date(NOW + 100 * HOUR).toISOString() };
  const full = (percentUsed: number, tokens: number, usd: number) => {
    const reading = usage(percentUsed, tokens, usd);
    return { ...reading, rateLimits: [...reading.rateLimits, seven] };
  };
  const it = world(on, [full(34, 60_000, 1), full(35, 60_000, 1.5), full(35.5, 80_000, 2.08)]);
  it.agents = [{ status: "running" }, { status: "completed" }];
  await $.session.start(START);
  await $.turn.complete(TURN as never);
  await $.turn.complete(TURN as never);

  for (const surface of SURFACES) {
    const ui = await $.ui.mount({ ...band(200), surface } as never);
    const texts = await rowTexts(ui);
    await ui.unmount();

    const looks = texts.map(({ text, props }) => [text, props.color ?? (props.dimColor ? "dim" : "none")]);
    expect(looks).toEqual([
      ["5h ", "suggestion"],
      ["▰▰▰▱", "success"],
      ["▱▱▱▱", "dim"],
      [" 36%", "none"],
      [" 2h30m", "dim"],
      [" │ ", "dim"],
      ["7d ", "suggestion"],
      ["▰▱▱", "success"],
      ["▱▱▱▱▱", "dim"],
      [" 12%", "none"],
      [" 4d4h", "dim"],
      [" │ ", "dim"],
      ["ctx ", "suggestion"],
      ["80k", "none"],
      [" 40%", "dim"],
      [" ", "none"],
      ["▁", "success"],
      ["█", "success"],
      [" +20k", "dim"],
      [" │ ", "dim"],
      ["cache ", "suggestion"],
      ["1h", "none"],
      [" │ ", "dim"],
      ["≈ $2.08", "merged"],
      [" (+$0.58 · +0.5% 5h)", "dim"],
      [" │ ", "dim"],
      ["1 agent running", "none"],
      [" · 2 total", "dim"]
    ]);
  }
});

test("the share that the 7-day limit reaches at its reset is dim, on every surface", async ($, on) => {
  const seven = { kind: "seven_day", percentUsed: 30, resetsAt: new Date(NOW + 84 * HOUR).toISOString() };
  world(on, [{ ...usage(34, 60_000, 1.5), rateLimits: [seven] }]);
  await $.session.start(START);

  for (const surface of SURFACES) {
    expect(await shown($, surface)).toBe("7d ▰▰▱▱▱▱▱▱ 30% 3d12h ~60% at reset │ ctx 60k 30% │ ≈ $1.50");
    expect(await shown($, surface, 50)).toBe("7d ▰▰▱▱▱▱▱▱ 30% 3d12h │ ctx 60k 30% │ ≈ $1.50");
    const ui = await $.ui.mount({ ...band(120), surface } as never);
    const figure = await ui.find({ type: "Text", text: /at reset/ });
    await ui.unmount();
    expect(figure?.text).toBe(" ~60% at reset");
    expect(figure?.props.dimColor).toBe(true);
    expect(figure?.props.color).toBe(undefined);
  }
});

test("the hint of a cold cache is dim and the rest of its part is red, on every surface", async ($, on) => {
  const context = { tokens: 289_000, window: 1_000_000, percent: 28.9 };
  const { clock } = world(on, [{ ...usage(34, 289_000, 1.5), context, rateLimits: [] }]);
  await $.session.start(START);
  await $.turn.complete(TURN as never);
  await clock.advance(5 * MINUTE);

  for (const surface of SURFACES) {
    expect(await shown($, surface)).toBe("cache cold · 289k to rewrite · new task? /clear │ ctx 289k 29% │ $1.50");
    expect(await shown($, surface, 60)).toBe("cache cold · 289k to rewrite │ ctx 289k 29% │ $1.50");
    const ui = await $.ui.mount({ ...band(120), surface } as never);
    const cold = await ui.find({ type: "Text", text: /cache cold/ });
    const hint = await ui.find({ type: "Text", text: /new task/ });
    await ui.unmount();
    expect(cold?.text).toBe("cache cold · 289k to rewrite");
    expect(cold?.props.color).toBe("error");
    expect(hint?.text).toBe(" · new task? /clear");
    expect(hint?.props.dimColor).toBe(true);
    expect(hint?.props.color).toBe(undefined);
  }
});

const FRAME = 150;
const share = (percentUsed: number) => usage(percentUsed, 60_000, 1);
const STILL = [[" 41%", "none"]];
const BURN = [
  [[" 38%", "none"]],
  [[" 3", "none"], ["▓", "#e5341d"], ["%", "none"]],
  [[" ", "none"], ["▒▓▒", "#d75f00"]],
  [[" ", "none"], ["░▒░", "#a87b00"]],
  [[" ", "none"], ["41%", "bold"]],
  STILL
];
const EMBER = [
  [[" 4", "none"], ["▒", "#d75f00"], ["%", "none"]],
  [[" ", "none"], ["41%", "#a87b00"]]
];

// The runs of the 5-hour share: they stand between the bar and the time to the reset.
async function shareRuns($: Engine, surface: (typeof SURFACES)[number] = "terminal") {
  const ui = await $.ui.mount({ ...band(120), surface } as never);
  const texts = await rowTexts(ui);
  await ui.unmount();

  const start = texts.findLastIndex((text) => /[▰▱]/.test(text.text)) + 1;
  const end = texts.findIndex((text, index) => index >= start && text.props.dimColor);
  return texts.slice(start, end).map(({ text, props }) => [text, props.color ?? (props.bold ? "bold" : "none")]);
}

// A session whose answers bring these shares, with a count of the redraws that the mod asks for.
function burnWorld(on: On, ...shares: number[]) {
  return drawWorld(on, shares.map(share));
}

function drawWorld(on: On, readings: unknown[]) {
  const it = Object.assign(world(on, readings), { draws: 0 });
  on("ui.invalidate", () => {
    it.draws += 1;
    return { value: undefined } as never;
  });
  return it;
}

// No fast timer is left, and the slow one still draws.
async function expectQuiet(it: ReturnType<typeof burnWorld>) {
  it.draws = 0;
  await it.clock.advance(2000);
  expect(it.draws).toBe(0);
  await it.clock.advance(TICK);
  expect(it.draws).toBe(1);
}

test("a costly prompt burns the 5-hour share into its new value, on every surface", async ($, on) => {
  const it = burnWorld(on, 38, 41);
  await $.session.start(START);
  await $.turn.complete(TURN as never);
  expect(it.draws).toBe(0);

  for (const frame of BURN) {
    for (const surface of SURFACES) {
      expect(await shareRuns($, surface)).toEqual(frame);
    }
    await it.clock.advance(FRAME);
  }
  expect(it.draws).toBe(6);
  expect(await shareRuns($)).toEqual(STILL);
  await expectQuiet(it);
});

test("a share that a measure brought during the answer still burns from the old value", async ($, on) => {
  const it = burnWorld(on, 38, 41);
  await $.session.start(START);
  await $.session.measure(measured(41, ["rateLimits"]));
  expect(await shareRuns($)).toEqual(STILL);

  await $.turn.complete(TURN as never);
  for (const frame of BURN) {
    expect(await shareRuns($)).toEqual(frame);
    await it.clock.advance(FRAME);
  }
});

test("a cheap prompt shows an ember, and a rise under one point shows nothing", async ($, on) => {
  const it = burnWorld(on, 39, 41, 41.4);
  await $.session.start(START);
  await $.turn.complete(TURN as never);
  for (const frame of [...EMBER, STILL]) {
    expect(await shareRuns($)).toEqual(frame);
    await it.clock.advance(FRAME);
  }
  expect(it.draws).toBe(2);

  await $.turn.complete(TURN as never);
  expect(await shareRuns($)).toEqual(STILL);
  await expectQuiet(it);
});

test("a new answer ends the burn, and its own rise decides about a new one", async ($, on) => {
  const it = burnWorld(on, 38, 41, 41.4, 44.4);
  await $.session.start(START);
  await $.turn.complete(TURN as never);
  await it.clock.advance(FRAME);

  await $.turn.complete(TURN as never);
  expect(await shareRuns($)).toEqual(STILL);
  it.draws = 0;
  await it.clock.advance(1000);
  expect(it.draws).toBe(0);

  await $.turn.complete(TURN as never);
  expect(await shareRuns($)).toEqual([[" 41%", "none"]]);
  await it.clock.advance(FRAME);
  expect(await shareRuns($)).toEqual([[" 4", "none"], ["▓", "#e5341d"], ["%", "none"]]);
  await it.clock.advance(5 * FRAME);
  expect(await shareRuns($)).toEqual([[" 44%", "none"]]);
  expect(it.draws).toBe(6);
  await expectQuiet(it);
});

test("a burn that follows a burn leaves one timer", async ($, on) => {
  const it = burnWorld(on, 38, 41, 45);
  await $.session.start(START);
  await $.turn.complete(TURN as never);
  await it.clock.advance(2 * FRAME);
  await $.turn.complete(TURN as never);
  it.draws = 0;
  await it.clock.advance(6 * FRAME);

  expect(it.draws).toBe(6);
  expect(await shareRuns($)).toEqual([[" 45%", "none"]]);
  await expectQuiet(it);
});

test("a change of the view that runs again leaves one timer", async ($, on) => {
  const it = burnWorld(on, 38, 41);
  await $.session.start(START);
  it.sets = 0;
  it.beforeWrite = async () => void (await $.session.measure(measured(41, ["cost"])));
  await $.turn.complete(TURN as never);
  // The write of the turn, the one of the measure that beat it, and the turn's second try.
  expect(it.sets).toBe(3);

  await it.clock.advance(6 * FRAME);
  expect(it.draws).toBe(6);
  await expectQuiet(it);
});

for (const reason of ["clear", "resume"]) {
  test(`a ${reason} ends the burn at once`, async ($, on) => {
    const it = burnWorld(on, 38, 41);
    await $.session.start(START);
    await $.turn.complete(TURN as never);
    await it.clock.advance(FRAME);
    await $.session.end({ ...END, reason } as never);

    expect(await shareRuns($)).toEqual(STILL);
    await expectQuiet(it);
  });
}

test("a new start of the session ends the burn at once", async ($, on) => {
  const it = burnWorld(on, 38, 41);
  await $.session.start(START);
  await $.turn.complete(TURN as never);
  await it.clock.advance(FRAME);
  await $.session.start(START);

  expect(await shareRuns($)).toEqual(STILL);
  await expectQuiet(it);
});

test("the end of the session ends the burn, and no timer is left", async ($, on) => {
  const it = burnWorld(on, 38, 41);
  await $.session.start(START);
  await $.turn.complete(TURN as never);
  await it.clock.advance(FRAME);
  await $.session.end({ ...END, reason: "other" } as never);

  expect(await shareRuns($)).toEqual(STILL);
  it.draws = 0;
  await it.clock.advance(MINUTE);
  expect(it.draws).toBe(0);
});

test("another share during the burn shows at once, and the burn goes on for its own", async ($, on) => {
  const it = burnWorld(on, 38, 41);
  await $.session.start(START);
  await $.turn.complete(TURN as never);
  await it.clock.advance(FRAME);

  await $.session.measure(measured(42, ["rateLimits"]));
  expect(await shareRuns($)).toEqual([[" 42%", "none"]]);
  await $.session.measure(measured(41, ["rateLimits"]));
  expect(await shareRuns($)).toEqual(BURN[1]);

  await $.session.measure(measured(42, ["rateLimits"]));
  await it.clock.advance(5 * FRAME);
  expect(it.draws).toBe(6);
  await expectQuiet(it);
});

test("a run with no person at the prompt shows no burn", async ($, on) => {
  const it = burnWorld(on, 38, 41);
  await $.session.start({ cwd: "/", surface: null, isInteractive: false } as never);
  await $.turn.complete(TURN as never);

  expect(await shareRuns($)).toEqual(STILL);
  await it.clock.advance(MINUTE);
  expect(it.draws).toBe(0);
});

test("the turn of a subagent shows no burn", async ($, on) => {
  const it = burnWorld(on, 38, 41);
  await $.session.start(START);
  await $.session.measure(measured(41, ["rateLimits"]));
  await $.turn.complete({ ...TURN, agentId: "a1" } as never);

  expect(await shareRuns($)).toEqual(STILL);
  await expectQuiet(it);
});

test("a share that another session saved shows no burn", async ($, on) => {
  const it = burnWorld(on, 38);
  await $.session.start(START);
  it.store.set("limits", record(41, NOW + 1000));
  await it.clock.advance(TICK);

  expect(await shareRuns($)).toEqual(STILL);
  await expectQuiet(it);
});

test("a burn whose timer fails leaves the saved limits and the event as they are", async ($, on) => {
  const it = burnWorld(on, 38, 41);
  on("clock.every", { ms: FRAME }, () => {
    throw new Error("no timer");
  });
  await $.session.start(START);

  expect(await $.turn.complete(TURN as never)).toMatchObject({ text: "done" });
  expect(it.store.get("limits")).toEqual(record(41, NOW));
});

const LEAVE = {
  "a clear": ($: Engine) => $.session.end({ ...END, reason: "clear" } as never),
  "a resume": ($: Engine) => $.session.end({ ...END, reason: "resume" } as never),
  "a new start": ($: Engine) => $.session.start(START)
};

for (const [name, leave] of Object.entries(LEAVE)) {
  test(`an answer that still reads its figures at ${name} shows no burn`, async ($, on) => {
    const it = burnWorld(on, 38, 41);
    await $.session.start(START);
    const pause = hold();
    it.beforeUsage = pause.wait;
    const turn = $.turn.complete(TURN as never);
    await pause.reached;
    it.beforeUsage = () => {};
    await leave($);
    pause.release();
    await turn;

    expect(await shareRuns($)).toEqual(STILL);
    await expectQuiet(it);
  });

  test(`an answer whose write runs again after ${name} shows no burn`, async ($, on) => {
    const it = burnWorld(on, 38, 41);
    await $.session.start(START);
    const pause = hold();
    it.beforeWrite = pause.wait;
    const turn = $.turn.complete(TURN as never);
    await pause.reached;
    await leave($);
    pause.release();
    await turn;

    expect(await shareRuns($)).toEqual(STILL);
    await expectQuiet(it);
  });
}

test("an answer from before a clear does not end the burn of a later answer", async ($, on) => {
  const it = burnWorld(on, 38, 41);
  await $.session.start(START);
  const pause = hold();
  it.beforeUsage = pause.wait;
  const old = $.turn.complete(TURN as never);
  await pause.reached;
  it.beforeUsage = () => {};
  await $.session.end({ ...END, reason: "clear" } as never);
  await $.turn.complete(TURN as never);
  await it.clock.advance(FRAME);
  pause.release();
  await old;

  expect(await shareRuns($)).toEqual(BURN[1]);
  await it.clock.advance(5 * FRAME);
  expect(it.draws).toBe(6);
  await expectQuiet(it);
});

const STEP = 1500;

// The look of the text that says when the limit ends.
async function endLook($: Engine, surface: (typeof SURFACES)[number] = "terminal") {
  const ui = await $.ui.mount({ ...band(120), surface } as never);
  const end = await ui.find({ type: "Text", text: /ends in/ });
  await ui.unmount();
  return end && (end.props.color ?? (end.props.dimColor ? "dim" : "none"));
}

// A session with one reading from some minutes ago. Its next answer brings the second share.
async function paceWorld($: Engine, on: On, from = 70, to = 85, ago = 10 * MINUTE, start = START) {
  const it = burnWorld(on, from, to);
  await $.session.start(start);
  await $.session.measure(measured(from, ["rateLimits"]));
  // Some seconds more, so that no time in the band changes its text at the first steps.
  await it.clock.advance(ago + 5000);
  it.draws = 0;
  return it;
}

async function pulseWorld($: Engine, on: On, ago?: number) {
  const it = await paceWorld($, on, 70, 85, ago);
  await $.session.measure(measured(85, ["rateLimits"]));
  return it;
}

test("a high recent pace pulses its end between red and dim, on every surface", async ($, on) => {
  const it = await pulseWorld($, on);
  const texts = await shown($, "terminal");
  expect(texts).toContain("85% 2h19m ends in 10m");

  for (const look of ["error", "dim", "error", "dim"]) {
    for (const surface of SURFACES) {
      expect(await endLook($, surface)).toBe(look);
      expect(await shown($, surface)).toBe(texts);
    }
    await it.clock.advance(STEP);
  }
  expect(it.draws).toBe(4);
});

test("a pulse stops 2 minutes after the reading, and a new reading starts it again", async ($, on) => {
  const it = await pulseWorld($, on);
  await it.clock.advance(79 * STEP);
  expect(await endLook($)).toBe("dim");
  await it.clock.advance(STEP);
  expect(await endLook($)).toBe("error");
  // 80 steps, and 4 draws of the slow timer.
  expect(it.draws).toBe(84);
  await expectQuiet(it);

  await $.session.measure(measured(88, ["rateLimits"]));
  expect(await endLook($)).toBe("error");
  await it.clock.advance(STEP);
  expect(await endLook($)).toBe("dim");
});

test("a new reading during a pulse starts it again with red, and leaves one timer", async ($, on) => {
  const it = await pulseWorld($, on);
  await it.clock.advance(STEP);
  expect(await endLook($)).toBe("dim");

  await $.session.measure(measured(86, ["rateLimits"]));
  expect(await endLook($)).toBe("error");
  it.draws = 0;
  await it.clock.advance(80 * STEP);
  expect(it.draws).toBe(84);
  await expectQuiet(it);
});

test("an event with no new reading leaves the pulse as it is", async ($, on) => {
  const it = await pulseWorld($, on);
  await it.clock.advance(STEP);
  await $.session.measure(measured(85, ["cost"]));

  expect(await endLook($)).toBe("dim");
  await it.clock.advance(79 * STEP);
  expect(it.draws).toBe(84);
  await expectQuiet(it);
});

test("an event from before the newest reading leaves the pulse as it is", async ($, on) => {
  const it = await paceWorld($, on);
  const pause = hold();
  it.beforeUsage = pause.wait;
  const turn = $.turn.complete(IDLE_TURN as never);
  await pause.reached;
  await it.clock.advance(1000);
  await $.session.measure(measured(85, ["rateLimits"]));
  pause.release();
  await turn;

  await it.clock.advance(STEP);
  expect(await endLook($)).toBe("dim");
});

test("a pulse ends when the pace gets normal as time passes", async ($, on) => {
  const it = burnWorld(on, 54);
  await $.session.start(START);
  await $.session.measure(measured(54, ["rateLimits"]));
  await it.clock.advance(15 * MINUTE);
  await $.session.measure(measured(70, ["rateLimits"]));
  it.draws = 0;
  await it.clock.advance(39 * STEP);
  expect(await endLook($)).toBe("dim");

  await it.clock.advance(2 * STEP);
  expect(await endLook($)).toBe("warning");
  // 41 steps, and 2 draws of the slow timer.
  expect(it.draws).toBe(43);
  await expectQuiet(it);
});

test("a pulse ends with a new reading that leaves no recent pace", async ($, on) => {
  const it = await pulseWorld($, on, 14 * MINUTE);
  await it.clock.advance(41 * STEP);
  expect(await endLook($)).toBe("dim");

  // The first reading is now too old, so the end comes from the average pace.
  await $.session.measure(measured(85, ["rateLimits"]));
  expect(await endLook($)).toBe("error");
  await expectQuiet(it);
});

test("a pulse ends when the limit is reached, and with an older share", async ($, on) => {
  const it = await pulseWorld($, on);
  await it.clock.advance(STEP);
  await $.session.measure(measured(40, ["cost"]));
  expect(await endLook($)).toBeFalsy();
  await expectQuiet(it);

  await $.session.measure(measured(90, ["rateLimits"]));
  await it.clock.advance(STEP);
  expect(await endLook($)).toBe("dim");
  await $.session.measure(measured(100, ["rateLimits"]));
  expect(await shown($, "terminal")).toContain("100% reached");
  await expectQuiet(it);
});

for (const [name, leave] of Object.entries(LEAVE)) {
  test(`${name} ends the pulse at once, and the next reading starts it again`, async ($, on) => {
    const it = await pulseWorld($, on);
    await it.clock.advance(STEP);
    expect(await endLook($)).toBe("dim");
    await leave($);

    expect(await endLook($)).toBe("error");
    await expectQuiet(it);
    await $.session.measure(measured(86, ["rateLimits"]));
    await it.clock.advance(STEP);
    expect(await endLook($)).toBe("dim");
  });
}

test("the end of the session ends the pulse, and no timer is left", async ($, on) => {
  const it = await pulseWorld($, on);
  await it.clock.advance(STEP);
  await $.session.end({ ...END, reason: "other" } as never);

  expect(await endLook($)).toBe("error");
  it.draws = 0;
  await it.clock.advance(MINUTE);
  expect(it.draws).toBe(0);
});

type World = ReturnType<typeof burnWorld>;

// The three events that bring limits, each with the place of its first wait. An answer brings the
// next reading of its world.
const HIGH = usage(85, 60_000, 1.5);
const BRING = {
  "a measure": {
    run: ($: Engine, _: World, reading = HIGH) => $.session.measure({ ...reading, changed: ["rateLimits"] } as never),
    holdFirst: (it: World, wait: () => Promise<void>) => void (it.beforeNow = wait)
  },
  "an answer": {
    run: ($: Engine, _: World, _reading = HIGH) => $.turn.complete(TURN as never),
    holdFirst: (it: World, wait: () => Promise<void>) => void (it.beforeNow = wait)
  },
  "a look for a saved reading": {
    run: (_: Engine, it: World, reading = HIGH, at = NOW + 10 * MINUTE) => {
      it.store.set("limits", { at, limits: reading.rateLimits });
      // The clock is 5 seconds after a tick: this stops it at the next one.
      return it.clock.advance(TICK - 5000);
    },
    holdFirst: (it: World, wait: () => Promise<void>) => {
      it.beforeRead = () => {
        it.beforeRead = () => {};
        return wait();
      };
    }
  }
};

for (const [event, { run, holdFirst }] of Object.entries(BRING)) {
  test(`${event} that brings a high pace starts the pulse at once`, async ($, on) => {
    const it = await paceWorld($, on);
    await run($, it);

    expect(await endLook($)).toBe("error");
    await it.clock.advance(STEP);
    expect(await endLook($)).toBe("dim");
  });

  for (const [name, leave] of Object.entries(LEAVE)) {
    test(`${event} that still waits at ${name} starts no pulse`, async ($, on) => {
      const it = await paceWorld($, on);
      const pause = hold();
      holdFirst(it, pause.wait);
      const running = run($, it);
      await pause.reached;
      await leave($);
      pause.release();
      await running;

      expect(await endLook($)).toBe("error");
      await expectQuiet(it);
    });

    test(`${event} whose write runs again after ${name} starts no pulse`, async ($, on) => {
      const it = await paceWorld($, on);
      const pause = hold();
      it.beforeWrite = pause.wait;
      const running = run($, it);
      await pause.reached;
      await leave($);
      pause.release();
      await running;

      expect(await endLook($)).toBe("error");
      await expectQuiet(it);
    });
  }
}

test("an event from before a clear does not end the pulse of a later reading", async ($, on) => {
  const it = await paceWorld($, on);
  const pause = hold();
  it.beforeNow = pause.wait;
  const old = $.session.measure(measured(40, ["cost"]));
  await pause.reached;
  await $.session.end({ ...END, reason: "clear" } as never);
  await $.session.measure(measured(85, ["rateLimits"]));
  await it.clock.advance(STEP);
  pause.release();
  await old;

  // The old share hides the end, and the pulse goes on until the next event looks at it.
  it.draws = 0;
  await it.clock.advance(STEP);
  expect(it.draws).toBe(1);
});

test("a change of the view that runs again leaves one timer of the pulse", async ($, on) => {
  const it = await paceWorld($, on);
  it.sets = 0;
  it.beforeWrite = async () => void (await $.session.measure(measured(70, ["cost"])));
  await $.session.measure(measured(85, ["rateLimits"]));
  expect(it.sets).toBe(3);

  await it.clock.advance(80 * STEP);
  expect(it.draws).toBe(84);
  await expectQuiet(it);
});

test("a pace that is not high has no pulse", async ($, on) => {
  const it = await paceWorld($, on, 40, 41);
  await $.session.measure(measured(41, ["rateLimits"]));
  expect(await endLook($)).toBeFalsy();
  await expectQuiet(it);
});

test("a recent pace in the warning range has no pulse", async ($, on) => {
  const it = await paceWorld($, on, 35, 47);
  await $.session.measure(measured(47, ["rateLimits"]));
  expect(await endLook($)).toBe("warning");
  await expectQuiet(it);
});

test("an alert from the average pace has no pulse", async ($, on) => {
  const it = await paceWorld($, on, 84, 85);
  await $.session.measure(measured(85, ["rateLimits"]));
  expect(await endLook($)).toBe("error");
  await expectQuiet(it);
});

test("a run with no person at the prompt has no pulse", async ($, on) => {
  const start = { cwd: "/", surface: null, isInteractive: false } as never;
  const it = await paceWorld($, on, 70, 85, 10 * MINUTE, start);
  await $.session.measure(measured(85, ["rateLimits"]));
  await $.turn.complete(TURN as never);
  await it.clock.advance(STEP);

  expect(await endLook($)).toBe("error");
  await it.clock.advance(MINUTE);
  expect(it.draws).toBe(0);
});

test("a reading of another session pulses for what is left of its 2 minutes", async ($, on) => {
  const it = await paceWorld($, on);
  await it.clock.advance(5000);
  it.store.set("limits", record(85, NOW + 10 * MINUTE + 10_000));
  await it.clock.advance(20_000);
  expect(await endLook($)).toBe("error");

  it.draws = 0;
  await it.clock.advance(65 * STEP);
  expect(await endLook($)).toBe("dim");
  await it.clock.advance(2 * STEP);
  expect(await endLook($)).toBe("error");
  // The reading was 20 seconds old: 67 steps, and 3 draws of the slow timer.
  expect(it.draws).toBe(70);
  it.draws = 0;
  await it.clock.advance(15_000);
  expect(it.draws).toBe(0);
});

test("the burn and the pulse run at the same time, each with its own timer", async ($, on) => {
  const it = await paceWorld($, on);
  await $.turn.complete(TURN as never);
  expect(await shareRuns($)).toEqual([[" 70%", "error"]]);
  expect(await endLook($)).toBe("error");

  await it.clock.advance(6 * FRAME);
  expect(await shareRuns($)).toEqual([[" 85%", "error"]]);
  expect(it.draws).toBe(6);
  await it.clock.advance(STEP - 6 * FRAME);
  expect(await endLook($)).toBe("dim");
  expect(it.draws).toBe(7);
});

for (const [event, { run }] of Object.entries(BRING)) {
  test(`${event} whose pulse gets no timer still shows its limits, and the saved ones stay`, async ($, on) => {
    on("clock.every", { ms: STEP }, () => {
      throw new Error("no timer");
    });
    const it = await paceWorld($, on);
    await run($, it);

    expect(await endLook($)).toBe("error");
    expect(it.store.get("limits")).toMatchObject({ limits: record(85).limits });
    await it.clock.advance(1000);
    expect(await shareRuns($)).toEqual([[" 85%", "error"]]);
  });
}

// The first window ends soon, and the next one 5 hours later.
const OVER = NOW + 5 * MINUTE;
const NEXT = OVER + 5 * HOUR;
const windows = (reset: number, five: number, seven?: number) => {
  const resetsAt = new Date(reset).toISOString();
  const week = seven === undefined ? [] : [{ kind: "seven_day", percentUsed: seven, resetsAt }];
  return { ...usage(five, 60_000, 1.5), rateLimits: [{ kind: "five_hour", percentUsed: five, resetsAt }, ...week] };
};
const named = (reading: object) => ({ ...reading, changed: ["rateLimits"] }) as never;

// The number of filled cells of each bar.
async function bars($: Engine, surface: (typeof SURFACES)[number] = "terminal") {
  const found = (await shown($, surface)).match(/[▰▱]+/g) ?? [];
  expect(found.every((cells) => cells.length === 8)).toBe(true);
  return found.map((cells) => cells.replaceAll("▱", "").length);
}

// A session whose first window is over since some seconds. Its next answer brings the second reading.
async function overWorld($: Engine, on: On, first = windows(OVER, 80), second = windows(NEXT, 4), start = START) {
  const it = drawWorld(on, [first, second]);
  await $.session.start(start);
  await it.clock.advance(5 * MINUTE + 5000);
  expect(await shown($, "terminal")).not.toContain("5h");
  it.draws = 0;
  return it;
}

async function drainWorld($: Engine, on: On) {
  const it = await overWorld($, on);
  await $.session.measure(named(windows(NEXT, 4)));
  await it.clock.advance(FRAME);
  expect(await bars($)).toEqual([5]);
  return it;
}

test("a window that started again empties its bar cell by cell, on every surface", async ($, on) => {
  const it = await overWorld($, on);
  await $.session.measure(named(windows(NEXT, 4)));
  expect(it.draws).toBe(0);

  for (const cells of [6, 5, 4, 3, 2, 1]) {
    for (const surface of SURFACES) {
      expect(await bars($, surface)).toEqual([cells]);
      expect(await shown($, surface)).toContain("▱ 4% 4h59m │");
    }
    await it.clock.advance(FRAME);
  }
  expect(it.draws).toBe(5);
  expect(await bars($)).toEqual([1]);
  await expectQuiet(it);
});

test("a full bar is empty after 1.2 seconds", async ($, on) => {
  const it = await overWorld($, on, windows(OVER, 100));
  await $.session.measure(named(windows(NEXT, 0)));
  expect(await bars($)).toEqual([8]);
  await it.clock.advance(1200);

  expect(await bars($)).toEqual([0]);
  expect(it.draws).toBe(8);
  await expectQuiet(it);
});

test("two windows that started again empty on one timer", async ($, on) => {
  const it = await overWorld($, on, windows(OVER, 80, 40));
  await $.session.measure(named(windows(NEXT, 4, 1)));

  for (const cells of [[6, 3], [5, 2], [4, 1], [3, 1], [2, 1], [1, 1]]) {
    expect(await bars($)).toEqual(cells);
    await it.clock.advance(FRAME);
  }
  expect(it.draws).toBe(5);
  await expectQuiet(it);
});

test("a window that ended an hour ago still empties from its old cells", async ($, on) => {
  const it = await overWorld($, on);
  await it.clock.advance(HOUR);
  await $.session.measure(named(windows(NEXT, 4)));

  expect(await bars($)).toEqual([6]);
  await it.clock.advance(FRAME);
  expect(await bars($)).toEqual([5]);
});

for (const [name, leave] of Object.entries(LEAVE)) {
  test(`${name} ends the emptying at once`, async ($, on) => {
    const it = await drainWorld($, on);
    await leave($);

    expect(await bars($)).toEqual([1]);
    await expectQuiet(it);
  });
}

test("the end of the session ends the emptying, and no timer is left", async ($, on) => {
  const it = await drainWorld($, on);
  await $.session.end({ ...END, reason: "other" } as never);

  expect(await bars($)).toEqual([1]);
  it.draws = 0;
  await it.clock.advance(MINUTE);
  expect(it.draws).toBe(0);
});

const STOP = {
  "a slightly higher share": [windows(NEXT, 5), [1]],
  "a much higher share": [windows(NEXT, 60), [5]],
  "a reset time one minute later": [windows(NEXT + MINUTE, 4), [1]],
  "a reset time one minute earlier": [windows(NEXT - MINUTE, 4), [1]],
  "no limits": [{ ...windows(NEXT, 4), rateLimits: [] }, []],
  "the other window only": [{ ...windows(NEXT, 4), rateLimits: windows(NEXT, 4, 30).rateLimits.slice(1) }, [2]]
} as const;

for (const [name, [reading, cells]] of Object.entries(STOP)) {
  test(`a reading with ${name} ends the emptying`, async ($, on) => {
    const it = await drainWorld($, on);
    await $.session.measure(named(reading));

    expect(await bars($)).toEqual([...cells]);
    await expectQuiet(it);
  });
}

test("a reading with the same limits leaves the emptying as it is, also with a reset time some seconds away", async ($, on) => {
  const it = await drainWorld($, on);
  await $.turn.complete(TURN as never);
  expect(await bars($)).toEqual([5]);
  await $.session.measure(named(windows(NEXT + 59_000, 4)));
  expect(await bars($)).toEqual([5]);

  await it.clock.advance(4 * FRAME);
  expect(await bars($)).toEqual([1]);
  expect(it.draws).toBe(5);
  await expectQuiet(it);
});

test("a later reset replaces the emptying, and leaves one timer", async ($, on) => {
  const it = await overWorld($, on);
  await $.session.measure(named(windows(NEXT, 50)));
  await it.clock.advance(FRAME);
  expect(await bars($)).toEqual([5]);

  await $.session.measure(named(windows(NEXT + HOUR, 4)));
  it.draws = 0;
  for (const cells of [4, 3, 2, 1]) {
    expect(await bars($)).toEqual([cells]);
    await it.clock.advance(FRAME);
  }
  expect(it.draws).toBe(3);
  await expectQuiet(it);
});

test("a reset of the other window replaces the emptying, and leaves one timer", async ($, on) => {
  const it = await overWorld($, on, windows(OVER, 80, 40));
  await $.session.measure(named(windows(NEXT, 4, 40)));
  await it.clock.advance(FRAME);
  expect(await bars($)).toEqual([5, 3]);

  const week = windows(NEXT + HOUR, 4, 1).rateLimits.slice(1);
  await $.session.measure(named({ ...windows(NEXT, 4), rateLimits: [...windows(NEXT, 4).rateLimits, ...week] }));
  it.draws = 0;
  for (const cells of [[1, 3], [1, 2], [1, 1]]) {
    expect(await bars($)).toEqual(cells);
    await it.clock.advance(FRAME);
  }
  expect(it.draws).toBe(2);
  await expectQuiet(it);
});

for (const [event, { run, holdFirst }] of Object.entries(BRING)) {
  const reset = ($: Engine, it: World) => run($, it, windows(NEXT, 4), OVER);

  test(`${event} that brings a reset empties the bar at once`, async ($, on) => {
    const it = await overWorld($, on);
    await reset($, it);

    expect(await bars($)).toEqual([6]);
    await it.clock.advance(FRAME);
    expect(await bars($)).toEqual([5]);
    await it.clock.advance(4 * FRAME);
    await expectQuiet(it);
  });

  test(`${event} whose emptying gets no timer still shows its limits, and the saved ones stay`, async ($, on) => {
    on("clock.every", { ms: FRAME }, () => {
      throw new Error("no timer");
    });
    const it = await overWorld($, on);
    await reset($, it);

    expect(await shown($, "terminal")).toContain(" 4% 4h59m");
    expect(it.store.get("limits")).toMatchObject({ limits: windows(NEXT, 4).rateLimits });
  });

  for (const [name, leave] of Object.entries(LEAVE)) {
    test(`${event} that still waits at ${name} empties no bar`, async ($, on) => {
      const it = await overWorld($, on);
      const pause = hold();
      holdFirst(it, pause.wait);
      const running = reset($, it);
      await pause.reached;
      await leave($);
      pause.release();
      await running;

      expect(await bars($)).toEqual([1]);
      await expectQuiet(it);
    });

    test(`${event} whose write runs again after ${name} empties no bar`, async ($, on) => {
      const it = await overWorld($, on);
      const pause = hold();
      it.beforeWrite = pause.wait;
      const running = reset($, it);
      await pause.reached;
      await leave($);
      pause.release();
      await running;

      expect(await bars($)).toEqual([1]);
      await expectQuiet(it);
    });
  }
}

test("a change of the view that runs again leaves one timer of the emptying", async ($, on) => {
  const it = await overWorld($, on);
  it.sets = 0;
  it.beforeWrite = async () => void (await $.session.measure({ ...windows(OVER, 80), changed: ["cost"] } as never));
  await $.session.measure(named(windows(NEXT, 4)));
  expect(it.sets).toBe(3);

  await it.clock.advance(5 * FRAME);
  expect(it.draws).toBe(5);
  await expectQuiet(it);
});

test("the first reading of a session empties no bar", async ($, on) => {
  const it = drawWorld(on, [NOTHING]);
  await $.session.start(START);
  await $.session.measure(named(windows(NOW + 5 * HOUR, 4)));

  expect(await bars($)).toEqual([1]);
  await expectQuiet(it);
});

test("a lower share with the same reset time empties no bar", async ($, on) => {
  const it = burnWorld(on, 80);
  await $.session.start(START);
  await $.session.measure(measured(4, ["rateLimits"]));

  expect(await bars($)).toEqual([1]);
  await expectQuiet(it);
});

test("a reset to as many cells starts no fast timer", async ($, on) => {
  const it = await overWorld($, on, windows(OVER, 10));
  await $.session.measure(named(windows(NEXT, 4)));

  expect(await bars($)).toEqual([1]);
  await expectQuiet(it);
});

test("a run with no person at the prompt empties no bar", async ($, on) => {
  const start = { cwd: "/", surface: null, isInteractive: false } as never;
  const it = await overWorld($, on, undefined, windows(NEXT + HOUR, 4), start);
  await $.session.measure(named(windows(NEXT, 4)));
  expect(await bars($)).toEqual([1]);
  await $.session.measure(named(windows(NEXT, 80)));
  await $.turn.complete(TURN as never);

  expect(await bars($)).toEqual([1]);
  await it.clock.advance(MINUTE);
  expect(it.draws).toBe(0);
});

test("the burn, the pulse and a reset of the 7-day window run at the same time", async ($, on) => {
  const both = (five: number, seven: number, reset: number) => ({
    ...usage(five, 60_000, 1.5),
    rateLimits: [...usage(five, 0, 0).rateLimits, ...windows(reset, 0, seven).rateLimits.slice(1)]
  });
  const old = both(70, 80, OVER);
  const it = drawWorld(on, [old, both(85, 4, NEXT)]);
  await $.session.start(START);
  await $.session.measure(named(old));
  await it.clock.advance(10 * MINUTE + 5000);
  it.draws = 0;
  await $.turn.complete(TURN as never);
  expect(await bars($)).toEqual([7, 6]);
  expect(await shown($, "terminal")).toContain("▱ 70% 2h19m");

  await it.clock.advance(6 * FRAME);
  expect(await bars($)).toEqual([7, 1]);
  expect(await shown($, "terminal")).toContain("▱ 85% 2h19m");
  expect(await endLook($)).toBe("error");
  // 6 frames of the burn, and 5 of the bar.
  expect(it.draws).toBe(11);
  await it.clock.advance(STEP - 6 * FRAME);
  expect(await endLook($)).toBe("dim");
  expect(it.draws).toBe(12);
});

const LESS_MOTION = { options: { lessMotion: true } };

// A session whose next answer brings a costly prompt, a high pace and a reset of the 7-day window.
async function togetherWorld($: Engine, on: On) {
  const both = (five: number, seven: number, reset: number) => ({
    ...usage(five, 60_000, 1.5),
    rateLimits: [...record(five).limits, ...windows(reset, 0, seven).rateLimits.slice(1)]
  });
  const old = both(70, 80, OVER);
  const it = drawWorld(on, [old, both(85, 4, NEXT)]);
  await $.session.start(START);
  await $.session.measure(named(old));
  await it.clock.advance(10 * MINUTE + 5000);
  it.draws = 0;
  return it;
}

test("with less motion a costly prompt shows its new share at once, on every surface", LESS_MOTION, async ($, on) => {
  const it = burnWorld(on, 38, 41);
  await $.session.start(START);
  await $.turn.complete(TURN as never);

  for (const surface of SURFACES) {
    expect(await shareRuns($, surface)).toEqual(STILL);
  }
  await expectQuiet(it);
});

for (const [event, { run }] of Object.entries(BRING)) {
  test(`with less motion ${event} that brings a high pace has no pulse, on every surface`, LESS_MOTION, async ($, on) => {
    const it = await paceWorld($, on);
    await run($, it);

    for (const surface of SURFACES) {
      expect(await shareRuns($, surface)).toEqual([[" 85%", "error"]]);
      expect(await endLook($, surface)).toBe("error");
    }
    await expectQuiet(it);
  });

  test(`with less motion ${event} that brings a reset shows the new bar at once, on every surface`, LESS_MOTION, async ($, on) => {
    const it = await overWorld($, on);
    await run($, it, windows(NEXT, 4), OVER);

    for (const surface of SURFACES) {
      expect(await bars($, surface)).toEqual([1]);
      expect(await shown($, surface)).toContain("▱ 4% 4h59m");
    }
    await expectQuiet(it);
  });
}

test("with less motion a costly prompt, a high pace and a reset together show the last state at once, on every surface", LESS_MOTION, async ($, on) => {
  const it = await togetherWorld($, on);
  await $.turn.complete(TURN as never);

  for (const surface of SURFACES) {
    expect(await bars($, surface)).toEqual([7, 1]);
    expect(await shown($, surface)).toContain("▱ 85% 2h19m");
    expect(await endLook($, surface)).toBe("error");
  }
  await expectQuiet(it);
});

test("with less motion the times and the colour of the end still change with the slow timer, on every surface", LESS_MOTION, async ($, on) => {
  const it = burnWorld(on, 54);
  await $.session.start(START);
  await $.session.measure(measured(54, ["rateLimits"]));
  await it.clock.advance(15 * MINUTE);
  await $.session.measure(measured(70, ["rateLimits"]));
  it.draws = 0;

  for (const [draws, time, look] of [[0, "2h15m", "error"], [1, "2h14m", "error"], [3, "2h13m", "warning"]] as const) {
    await it.clock.advance((draws - it.draws) * TICK);
    expect(it.draws).toBe(draws);
    for (const surface of SURFACES) {
      expect(await shown($, surface)).toContain(` 70% ${time} ends in`);
      expect(await endLook($, surface)).toBe(look);
    }
  }
});

for (const [name, options] of [
  ["no option for less motion", {}],
  ["the option for less motion off", { lessMotion: false }],
  ["an empty option for less motion", { lessMotion: "" }]
] as const) {
  test(`with ${name} the burn, the pulse and the emptying all start`, { options }, async ($, on) => {
    const it = await togetherWorld($, on);
    await $.turn.complete(TURN as never);
    expect(await bars($)).toEqual([7, 6]);
    expect(await shown($, "terminal")).toContain("▱ 70% 2h19m");

    await it.clock.advance(STEP);
    expect(await bars($)).toEqual([7, 1]);
    expect(await shown($, "terminal")).toContain("▱ 85% 2h19m");
    expect(await endLook($)).toBe("dim");
    // 6 frames of the burn, 5 of the bar and 1 step of the pulse.
    expect(it.draws).toBe(12);
  });
}

// Every message that the mod shows, as Claude Code gets it.
function messages(on: On, fail = false) {
  const said: { text: string }[] = [];
  on("ui.toast", (_, e) => {
    said.push({ ...e });
    if (fail) {
      throw new Error("no message");
    }
    return { value: undefined } as never;
  });
  return said;
}

const textsOf = (said: { text: string }[]) => said.map((message) => message.text);
const filled = (tokens: number, percentUsed = 34) => ({ ...usage(percentUsed, tokens, 1.5), changed: ["context", "rateLimits"] }) as never;
const TOLD = [{ kind: "five_hour", resetsAt: RESET }];
const RED_LIMIT = "5-hour limit: 85% used, ends in 26m";
const FULL = "Context: 92% full";

// The mod looks beside the event, so a test lets the look end before it reads the messages.
async function after(it: ReturnType<typeof world>, event: Promise<unknown>) {
  const result = await event;
  await it.clock.settle();
  return result;
}

// Holds the next read of the told windows, which comes after the read of the saved limits.
function holdLook(it: ReturnType<typeof world>, readsBefore = 1) {
  const pause = hold();
  const target = it.reads + readsBefore + 1;
  it.beforeRead = (read) => (read === target ? pause.wait() : undefined);
  return pause;
}

function failTold(it: ReturnType<typeof world>, call: "get" | "set") {
  const real = it.store[call].bind(it.store) as (key: string, value?: unknown) => never;
  const value = (key: string, entry?: unknown) => {
    if (key === "alerts") {
      throw new Error("the store fails");
    }
    return real(key, entry);
  };
  Object.defineProperty(it.store, call, { value });
}

test("a limit that turns red gives one message for 8 seconds", async ($, on) => {
  const it = world(on, [usage(34, 60_000, 1.5)]);
  const said = messages(on);
  await after(it, $.session.start(START));
  await after(it, $.session.measure(measured(70, ["rateLimits"])));
  expect(said).toEqual([]);
  expect(it.store.has("alerts")).toBe(false);

  await after(it, $.session.measure(measured(85, ["rateLimits"])));
  expect(said).toEqual([{ text: RED_LIMIT, timeoutMs: 8000 }]);
  expect(it.store.get("alerts")).toEqual(TOLD);
});

test("an answer that brings a reached limit gives its message", async ($, on) => {
  const it = world(on, [NOTHING, usage(100, 60_000, 1.5)]);
  const said = messages(on);
  await after(it, $.session.start(START));
  await after(it, $.turn.complete(TURN as never));

  expect(textsOf(said)).toEqual(["5-hour limit reached, resets in 2h30m"]);
});

test("ten readings of one red window in two sessions give one message", async ($, on) => {
  const it = world(on, [NOTHING]);
  const said = messages(on);
  for (let session = 0; session < 2; session += 1) {
    await after(it, $.session.start(START));
    for (let reading = 0; reading < 5; reading += 1) {
      await after(it, $.session.measure(measured(85 + reading, ["rateLimits"])));
      await it.clock.advance(TICK);
    }
  }

  expect(textsOf(said)).toEqual([RED_LIMIT]);
});

test("a limit that turns yellow and red again in one window gives no second message", async ($, on) => {
  const it = world(on, [NOTHING]);
  const said = messages(on);
  await after(it, $.session.start(START));
  await after(it, $.session.measure(measured(85, ["rateLimits"])));
  await it.clock.advance(25 * MINUTE);
  expect(await endLook($)).toBe("warning");
  await after(it, $.session.measure(measured(90, ["rateLimits"])));

  expect(await endLook($)).toBe("error");
  expect(said.length).toBe(1);
});

test("a saved red reading at the start gives a message only when its window had none", async ($, on) => {
  const it = world(on, [NOTHING], { limits: record(85, NOW), alerts: TOLD });
  const said = messages(on);
  await after(it, $.session.start(START));
  await it.clock.advance(TICK);
  expect(await endLook($)).toBe("error");
  expect(said).toEqual([]);

  it.store.delete("alerts");
  await after(it, $.session.start(START));
  expect(textsOf(said)).toEqual([RED_LIMIT]);
});

test("a new window gives a message again, and the old window leaves the list", async ($, on) => {
  const it = world(on, [NOTHING]);
  const said = messages(on);
  await after(it, $.session.start(START));
  await after(it, $.session.measure(measured(85, ["rateLimits"])));
  await it.clock.advance(3.5 * HOUR);
  const resetsAt = new Date(NOW + 7.5 * HOUR).toISOString();
  const reading = { ...usage(80, 60_000, 1.5), rateLimits: [{ kind: "five_hour", percentUsed: 80, resetsAt }] };
  await after(it, $.session.measure(named(reading)));

  expect(textsOf(said)).toEqual([RED_LIMIT, "5-hour limit: 80% used, ends in 15m"]);
  expect(it.store.get("alerts")).toEqual([{ kind: "five_hour", resetsAt }]);
});

// The forecast starts 15 seconds from now, when a tenth of the window has passed.
const SOON = [{ kind: "five_hour", percentUsed: 80, resetsAt: new Date(NOW + 4.5 * HOUR + 15_000).toISOString() }];

test("a limit that turns red as time passes gives its message at the next tick", async ($, on) => {
  const it = world(on, [NOTHING], { limits: { at: NOW, limits: SOON } });
  const said = messages(on);
  await after(it, $.session.start(START));
  expect(said).toEqual([]);

  await it.clock.advance(TICK);
  expect(textsOf(said)).toEqual(["5-hour limit: 80% used, ends in 7m"]);
  await it.clock.advance(TICK);
  expect(said.length).toBe(1);
});

test("the first tick after this session saved a reading looks too", async ($, on) => {
  const it = world(on, [NOTHING]);
  const said = messages(on);
  await after(it, $.session.start(START));
  await after(it, $.session.measure(named({ ...usage(80, 60_000, 1.5), rateLimits: SOON })));
  expect(said).toEqual([]);

  await it.clock.advance(TICK);
  expect(textsOf(said)).toEqual(["5-hour limit: 80% used, ends in 7m"]);
});

test("a red reading of another session gives its message at the tick that takes it", async ($, on) => {
  const it = world(on, [NOTHING]);
  const said = messages(on);
  await after(it, $.session.start(START));
  it.store.set("limits", record(85, NOW + 1000));
  await it.clock.advance(TICK);

  expect(textsOf(said)).toEqual([RED_LIMIT]);
});

test("of parts that turn red together only the most urgent one gives a message, also later", async ($, on) => {
  const it = world(on, [NOTHING]);
  const said = messages(on);
  const resetsAt = new Date(NOW + 100 * HOUR).toISOString();
  const reading = usage(85, 184_000, 1.5);
  const rateLimits = [...reading.rateLimits, { kind: "seven_day", percentUsed: 100, resetsAt }];
  await after(it, $.session.start(START));
  await after(it, $.session.measure(named({ ...reading, rateLimits })));
  await it.clock.advance(2 * TICK);

  expect(textsOf(said)).toEqual(["7-day limit reached, resets in 4d4h"]);
  expect(it.store.get("alerts")).toEqual([{ kind: "seven_day", resetsAt }, ...TOLD]);
});

test("two events at once give one message", async ($, on) => {
  const it = world(on, [NOTHING]);
  const said = messages(on);
  await after(it, $.session.start(START));
  const pause = holdLook(it);
  const first = $.session.measure(measured(85, ["rateLimits"]));
  await pause.reached;
  await after(it, $.session.measure(measured(86, ["rateLimits"])));
  pause.release();
  await after(it, first);
  await it.clock.advance(TICK);

  expect(textsOf(said)).toEqual([RED_LIMIT]);
});

test("a red part that has no room in the band gives its message", async ($, on) => {
  const it = world(on, [NOTHING]);
  const said = messages(on);
  await after(it, $.session.start(START));
  await after(it, $.session.measure(measured(85, ["rateLimits"])));

  expect(await shown($, "terminal", 10)).toBe("");
  expect(textsOf(said)).toEqual([RED_LIMIT]);
});

test("a run with no person at the prompt gives no message", async ($, on) => {
  const it = world(on, [usage(85, 184_000, 1.5)]);
  const said = messages(on);
  await after(it, $.session.start({ cwd: "/", surface: null, isInteractive: false } as never));
  await after(it, $.session.measure(filled(184_000, 85)));
  await after(it, $.turn.complete(TURN as never));
  await it.clock.advance(TICK);

  expect(said).toEqual([]);
  expect(it.store.has("alerts")).toBe(false);
});

for (const [part, reading, text] of [
  ["limit", filled(60_000, 85), RED_LIMIT],
  ["context", filled(184_000), FULL]
] as const) {
  test(`a message of the ${part} that fails is not tried again, and the event goes on`, async ($, on) => {
    const it = world(on, [NOTHING]);
    const said = messages(on, true);
    await after(it, $.session.start(START));

    expect(await after(it, $.session.measure(reading))).toEqual({ changed: ["context", "rateLimits"] });
    await it.clock.advance(2 * TICK);
    expect(textsOf(said)).toEqual([text]);
    expect(it.store.has("limits")).toBe(true);
  });
}

for (const call of ["get", "set"] as const) {
  test(`a ${call} of the told windows that fails gives no message of a limit, and the event goes on`, async ($, on) => {
    const it = world(on, [NOTHING]);
    const said = messages(on);
    failTold(it, call);
    await after(it, $.session.start(START));

    expect(await after(it, $.session.measure(filled(60_000, 85)))).toEqual({ changed: ["context", "rateLimits"] });
    await it.clock.advance(TICK);
    expect(said).toEqual([]);
    expect(it.store.get("limits")).toEqual(record(85, NOW));

    await after(it, $.session.measure(filled(184_000, 85)));
    await it.clock.advance(TICK);
    expect(textsOf(said)).toEqual([FULL]);
  });
}

test("a store that does not answer the look does not hold the event", async ($, on) => {
  const it = world(on, [NOTHING]);
  const said = messages(on);
  await after(it, $.session.start(START));
  const pause = holdLook(it);

  expect(await $.session.measure(filled(60_000, 85))).toEqual({ changed: ["context", "rateLimits"] });
  expect(it.store.get("limits")).toEqual(record(85, NOW));
  await pause.reached;
  expect(said).toEqual([]);
  pause.release();
  await it.clock.settle();
  expect(textsOf(said)).toEqual([RED_LIMIT]);
});

// A world whose calls on the told windows can wait. A read takes its value before the wait, and a
// write lands after it.
function slowWorld(on: On) {
  const calls = { open: 0, most: 0, wait: {} as Record<string, (() => Promise<void>) | undefined> };
  const slow = (name: string, ...rest: unknown[]) => {
    const answer = rest.pop() as (...args: unknown[]) => unknown;
    const hook = async (...args: unknown[]) => {
      if ((args[1] as { key: string }).key !== "alerts") {
        return answer(...args);
      }
      calls.open += 1;
      calls.most = Math.max(calls.most, calls.open);
      const early = name === "store.get" ? await answer(...args) : null;
      await calls.wait[name]?.();
      calls.open -= 1;
      return early ?? answer(...args);
    };
    const isSlow = name === "store.get" || name === "store.set";
    return (on as unknown as (...args: unknown[]) => void)(name, ...rest, isSlow ? hook : answer);
  };
  return Object.assign(world(slow as unknown as On, [NOTHING]), { calls });
}

for (const call of ["store.get", "store.set"]) {
  test(`a ${call} that never answers leaves the message of the context`, async ($, on) => {
    const it = slowWorld(on);
    const said = messages(on);
    await after(it, $.session.start(START));
    it.calls.wait[call] = () => new Promise(() => {});
    await after(it, $.session.measure(filled(60_000, 85)));
    await it.clock.advance(TICK - 1000);
    await after(it, $.session.measure(filled(184_000, 85)));
    expect(said).toEqual([]);

    await it.clock.advance(1000);
    expect(textsOf(said)).toEqual([FULL]);
    await it.clock.advance(3 * TICK);
    expect(await endLook($)).toBe("error");
    expect(textsOf(said)).toEqual([FULL]);
    expect(it.calls.most).toBe(1);
  });
}

test("a write that answers after a tick undoes nothing, and no window gives a second message", async ($, on) => {
  const it = slowWorld(on);
  const said = messages(on);
  await after(it, $.session.start(START));
  const pause = hold();
  it.calls.wait["store.set"] = pause.wait;
  await $.session.measure(measured(85, ["rateLimits"]));
  await pause.reached;
  it.calls.wait = {};
  const resetsAt = new Date(NOW + 100 * HOUR).toISOString();
  const seven = { kind: "seven_day", percentUsed: 100, resetsAt };
  await it.clock.advance(TICK);
  await after(it, $.session.measure(named({ ...usage(85, 60_000, 1.5), rateLimits: [...usage(85, 0, 0).rateLimits, seven] })));
  pause.release();
  await it.clock.settle();
  expect(said).toEqual([]);

  await it.clock.advance(3 * TICK);
  // The late write told the 5-hour window, so only the other one speaks.
  expect(textsOf(said)).toEqual(["7-day limit reached, resets in 4d3h"]);
  expect(it.store.get("alerts")).toEqual([...TOLD, { kind: "seven_day", resetsAt }]);
  expect(it.calls.most).toBe(1);
});

test("a read that answers after a tick shows, marks and saves nothing, and a later look tells the limit", async ($, on) => {
  const it = slowWorld(on);
  const said = messages(on);
  await after(it, $.session.start(START));
  const pause = hold();
  it.calls.wait["store.get"] = pause.wait;
  await $.session.measure(filled(184_000, 85));
  await pause.reached;
  it.calls.wait = {};
  await after(it, $.session.measure(filled(150_000, 85)));
  await it.clock.advance(TICK);
  pause.release();
  await it.clock.settle();
  expect(said).toEqual([]);
  expect(it.store.has("alerts")).toBe(false);

  await it.clock.advance(TICK);
  expect(textsOf(said)).toEqual([RED_LIMIT]);
  await after(it, $.session.measure(filled(184_000, 85)));
  expect(textsOf(said)).toEqual([RED_LIMIT, FULL]);
  expect(it.calls.most).toBe(1);
});

test("a context that turns red gives one message, also when it turns red again", async ($, on) => {
  const it = world(on, [NOTHING]);
  const said = messages(on);
  await after(it, $.session.start(START));
  await after(it, $.session.measure(filled(150_000)));
  expect(said).toEqual([]);

  for (const tokens of [184_000, 185_000, 150_000, 186_000]) {
    await after(it, $.session.measure(filled(tokens)));
    await it.clock.advance(TICK);
  }
  expect(said).toEqual([{ text: FULL, timeoutMs: 8000 }]);
  expect(it.store.has("alerts")).toBe(false);
});

test("a context with few prompts left says how many", async ($, on) => {
  const it = world(on, [NOTHING, ...[116_000, 136_000, 156_000].map((tokens) => usage(34, tokens, 1.5))]);
  const said = messages(on);
  await after(it, $.session.start(START));
  for (let turn = 0; turn < 3; turn += 1) {
    await after(it, $.turn.complete(TURN as never));
  }

  expect(textsOf(said)).toEqual(["Context: 78% full, about 2 prompts left"]);
});

const SUMMARY = [{ role: "user", text: "summary", toolUses: [] }];
const compact = ($: Engine, more: object = {}) =>
  $.session.compact({ trigger: "manual", messages: SUMMARY, ...more } as never);

// A session whose answers all bring a red context.
function fullWorld(on: On, saved?: Record<string, unknown>) {
  on("session.compact", (_, e) => (e.trigger === "auto" ? { skip: "no" } : { messages: SUMMARY }) as never);
  return world(on, [NOTHING, usage(85, 184_000, 1.5)], saved);
}

test("a compaction that was not applied, or a subagent's, gives no second message", async ($, on) => {
  const it = fullWorld(on, { alerts: TOLD });
  const said = messages(on);
  await after(it, $.session.start(START));
  await after(it, $.turn.complete(TURN as never));
  expect(textsOf(said)).toEqual([FULL]);

  for (const more of [{ trigger: "auto" }, { trigger: "precompute" }, { agentId: "a1" }]) {
    await after(it, compact($, more));
    await after(it, $.turn.complete(TURN as never));
    await it.clock.advance(TICK);
  }
  expect(said.length).toBe(1);
});

test("after a compaction the old count gives no message, and the next answer gives one", async ($, on) => {
  const it = fullWorld(on, { alerts: TOLD });
  const said = messages(on);
  await after(it, $.session.start(START));
  await after(it, $.turn.complete(TURN as never));
  await after(it, compact($));
  await after(it, $.session.measure(filled(184_000)));
  await it.clock.advance(TICK);
  expect(said.length).toBe(1);

  await after(it, $.turn.complete(TURN as never));
  await it.clock.advance(TICK);
  expect(textsOf(said)).toEqual([FULL, FULL]);
});

for (const [name, leave] of Object.entries(LEAVE)) {
  test(`after ${name} a red context gives a message again`, async ($, on) => {
    const it = fullWorld(on, { alerts: TOLD });
    const said = messages(on);
    await after(it, $.session.start(START));
    await after(it, $.turn.complete(TURN as never));
    await after(it, leave($));
    await after(it, $.turn.complete(TURN as never));
    await it.clock.advance(TICK);

    expect(textsOf(said)).toEqual([FULL, FULL]);
  });
}

// The window of the red limit is told, so the look waits for the store and only the context can speak.
const RESTART = { "a clear": LEAVE["a clear"], "a compaction": ($: Engine) => compact($) };

for (const [name, restart] of Object.entries(RESTART)) {
  test(`${name} while the mod looks stops the message of the old context only`, async ($, on) => {
    const it = fullWorld(on, { alerts: TOLD });
    const said = messages(on);
    await after(it, $.session.start(START));
    const pause = holdLook(it);
    const old = $.session.measure(filled(184_000, 85));
    await pause.reached;
    await restart($);
    pause.release();
    await after(it, old);
    expect(said).toEqual([]);

    await after(it, $.turn.complete(TURN as never));
    await it.clock.advance(TICK);
    expect(textsOf(said)).toEqual([FULL]);
  });

  test(`${name} between an answer and its look stops the message of the old context only`, async ($, on) => {
    const it = fullWorld(on, { alerts: TOLD });
    const said = messages(on);
    await after(it, $.session.start(START));
    const pause = hold();
    it.afterWrite = pause.wait;
    const old = $.turn.complete(TURN as never);
    await pause.reached;
    await restart($);
    pause.release();
    await after(it, old);
    expect(said).toEqual([]);

    await after(it, $.turn.complete(TURN as never));
    await it.clock.advance(TICK);
    expect(textsOf(said)).toEqual([FULL]);
  });

  test(`a look that starts while ${name} writes the view gives no message of the old context`, async ($, on) => {
    const it = fullWorld(on, { alerts: TOLD });
    const said = messages(on);
    await after(it, $.session.start(START));
    const write = hold();
    it.beforeWrite = write.wait;
    const restarted = restart($);
    await write.reached;
    const look = holdLook(it);
    const old = $.session.measure(filled(184_000, 85));
    await look.reached;
    write.release();
    await restarted;
    look.release();
    await after(it, old);
    expect(said).toEqual([]);

    await after(it, $.turn.complete(TURN as never));
    await it.clock.advance(TICK);
    expect(textsOf(said)).toEqual([FULL]);
  });
}

const STEPS = [
  "5h ▰▰▰▱▱▱▱▱ 34% 2h30m │ ctx 60k 30% │ ≈ $1.50",
  "5h ▰▰▰▰▰▰▰▱ 85% 2h30m ends in 26m │ ctx 184k 92% │ ≈ $1.50",
  "5h ▰▰▰▰▰▰▰▱ 85% 2h29m ends in 26m │ ctx 184k 92% │ ≈ $1.50"
];

for (const alerts of [true, false]) {
  test(`with the option ${alerts ? "on" : "off"} the band is the same`, { options: { alerts } }, async ($, on) => {
    const it = world(on, [usage(34, 60_000, 1.5)]);
    const said = messages(on);
    await after(it, $.session.start(START));
    const rows = [await shown($, "terminal")];
    await after(it, $.session.measure(filled(184_000, 85)));
    rows.push(await shown($, "terminal"));
    await it.clock.advance(TICK);
    rows.push(await shown($, "terminal"));

    expect(rows).toEqual(STEPS);
    expect(textsOf(said)).toEqual(alerts ? [RED_LIMIT] : []);
    expect(it.store.has("alerts")).toBe(alerts);
  });
}

const WARNS = { row: "7d ▰▰▰▰▰▰▱▱ 75% 2d12h ends in 1d12h", said: [] };
const ALERTS = { row: "7d ▰▰▰▰▰▰▱▱ 75% 2d12h ends in 20h", said: ["7-day limit: 75% used, ends in 20h"] };

for (const [name, options, expected] of [
  ["no option", {}, WARNS],
  ["the option workdays off", { workdays: false }, WARNS],
  ["the option workdays on", { workdays: true }, ALERTS]
] as const) {
  test(`with ${name} the band and the message of the 7-day limit agree`, { options }, async ($, on) => {
    const resetsAt = new Date(2026, 10, 20).toISOString();
    const it = world(on, [{ ...NOTHING, rateLimits: [{ kind: "seven_day", percentUsed: 75, resetsAt }] }]);
    const said = messages(on);
    // Tuesday noon, in a window that started on Friday 00:00.
    await it.clock.advance(new Date(2026, 10, 17, 12).getTime() - NOW);
    await after(it, $.session.start(START));

    expect(await shown($, "terminal")).toBe(expected.row);
    expect(textsOf(said)).toEqual(expected.said);
  });
}

test("each part with details has a hidden card above it, on every surface", async ($, on) => {
  const seven = { kind: "seven_day", percentUsed: 30, resetsAt: new Date(NOW + 84 * HOUR).toISOString() };
  const both = (percentUsed: number, tokens: number, usd: number) => {
    const reading = usage(percentUsed, tokens, usd);
    return { ...reading, rateLimits: [...reading.rateLimits, seven] };
  };
  const it = world(on, [both(34, 60_000, 1), both(35, 60_000, 1.5), both(36.5, 80_000, 2.08)]);
  it.agents = [{ status: "running" }];
  await $.session.start(START);
  await $.turn.complete(TURN as never);
  await $.turn.complete(TURN as never);
  // The burn of the 5-hour share ends.
  await it.clock.advance(1000);

  const parts = [
    "5h ▰▰▰▱▱▱▱▱ 37% 2h29m",
    "7d ▰▰▱▱▱▱▱▱ 30% 3d11h",
    "ctx 80k 40% ▁█ +20k",
    "cache 59m",
    "≈ $2.08 (+$0.58 · +1.5% 5h)",
    "1 agent running"
  ];
  // The clock times are those of the computer.
  const cards: [string, string, RegExp[]][] = [
    ["5h", parts[0]!, [/^Resets (\w{3} )?\d\d:\d\d$/]],
    ["7d", parts[1]!, [/^Resets \w{3} \d\d:\d\d$/, /^At this pace about 60% is used at the reset$/]],
    ["cache", parts[3]!, [/^Goes cold at (\w{3} )?\d\d:\d\d$/, /^At the last count, 95% came from the cache$/]],
    ["cost", parts[4]!, [/^\+\$0\.58: what the API would charge for the last prompt$/, /^\+1\.5% 5h: how far .* other sessions$/]]
  ];
  const row = parts.join(" │ ");
  const columns = row.length;

  for (const surface of SURFACES) {
    expect(await shown($, surface, columns)).toBe(row);
    const ui = await $.ui.mount({ ...band(columns), surface } as never);
    const boxes = await ui.findAll({ type: "Box" });
    expect(boxes.filter((box) => box.props.display === "none")).toHaveLength(cards.length);
    // The separators and the parts with no details stand in the row itself.
    const root = (await ui.drawn()) as unknown as Drawn;
    const loose = (root.children as Drawn[]).filter((child) => child.type === "Text");
    expect(loose.map((child) => child.children?.join("")).join("")).toBe(` │  │ ${parts[2]} │  │  │ ${parts[5]}`);

    for (const [id, text, details] of cards) {
      const [part, ...others] = await ui.findAll({ type: "Box", key: id });
      expect(others).toEqual([]);
      const card = part?.children.at(-1) as Drawn;
      const texts = part?.children.slice(0, -1) as Drawn[];
      expect(texts.map((child) => child.children?.join("")).join("")).toBe(text);

      const lines = (card.children as Drawn[]).map((line) => line.children?.join("") ?? "");
      expect((card.children as Drawn[]).every((line) => line.type === "Text")).toBe(true);
      expect(lines).toHaveLength(details.length);
      for (const [index, line] of lines.entries()) {
        expect(line).toMatch(details[index]!);
      }
      const width = Math.max(...lines.map((line) => line.length));
      expect(card.type).toBe("Box");
      expect(card.props).toEqual({
        position: "absolute",
        bottom: 1,
        left: Math.min(0, columns - row.indexOf(text) - width),
        width,
        flexDirection: "column",
        backgroundColor: "userMessageBackground",
        display: "none"
      });
      expect(card.hover).toEqual({ display: "flex" });
    }
    await ui.unmount();
  }
});

test("a band whose parts have no details has no card, on every surface", async ($, on) => {
  world(on, [bare]);
  await $.session.start(START);

  for (const surface of SURFACES) {
    expect(await shown($, surface)).toBe("5h ▰▰▰▱▱▱▱▱ 34% │ ctx 60k 30% │ ≈ $1.50");
    const ui = await $.ui.mount({ ...band(120), surface } as never);
    expect(await ui.findAll({ type: "Box" })).toHaveLength(1);
    await ui.unmount();
  }
});

const WISP_ON = { options: { wisp: "water" } };
const WISP = ["  ▄█▄  ", "▗▛▀█▀▜▖", "▝▜▀█▀▛▘"];
const BARE_ROW = "5h ▰▰▰▱▱▱▱▱ 34% │ ctx 60k 30% │ ≈ $1.50";
const BARE_ROWS = BARE_ROW.split(" │ ");
// The first row is the longest one.
const BARE_STAY = BARE_ROWS[0]!.length + 10;

async function drawn($: Engine, surface: (typeof SURFACES)[number], columns: number, props = {}) {
  const ui = await $.ui.mount({ ...band(columns, false, props), surface } as never);
  const root = (await ui.drawn()) as unknown as Drawn;
  await ui.unmount();
  return root;
}

const elementsOf = (element: Drawn) => (element.children ?? []) as Drawn[];

const lineOf = (element: Drawn): string => {
  if (element.type === "Text") {
    return (element.children ?? []).join("");
  }
  const inFlow = elementsOf(element).filter((child) => child.props?.display !== "none");
  return inFlow.map(lineOf).join("").padEnd(Number(element.props?.width ?? 0));
};

const isCard = (element: Drawn) => element.props?.display === "none";
// The Box over the wisp in the terminal, which shows nothing without the pointer.
const isMouseBox = (element: Drawn) => element.props?.position === "absolute" && !isCard(element);

// The three rows with the wisp, or the one row without it.
const linesOf = (root: Drawn) =>
  root.props?.mono
    ? elementsOf(root).filter((child) => !isCard(child) && !isMouseBox(child)).map(lineOf)
    : [lineOf(root)];

const withWisp = (texts: string[], columns: number) =>
  WISP.map((line, y) => `${(texts[y] ?? "").padEnd(columns - 7)}${line}`);

for (const [name, options] of [
  ["no option", {}],
  ["the option off", { wisp: "off" }],
  ["a wrong option", { wisp: "smoke" }],
  ["a word that every object has as the option", { wisp: "constructor" }],
  ["an option that is not a text", { wisp: true }]
] as const) {
  test(`with ${name} there is no wisp, on every surface`, { options }, async ($, on) => {
    world(on, [bare]);
    await $.session.start(START);

    for (const surface of SURFACES) {
      const root = await drawn($, surface, 200);
      expect(root.props ?? {}).toEqual({});
      expect(elementsOf(root).every((child) => child.type === "Text")).toBe(true);
      expect(linesOf(root)).toEqual([BARE_ROW]);
    }
  });
}

test("with the option on the band has three rows with the wisp, on every surface", WISP_ON, async ($, on) => {
  world(on, [bare]);
  await $.session.start(START);

  for (const surface of SURFACES) {
    const root = await drawn($, surface, 80);
    expect(root.props).toEqual({ mono: true, flexDirection: "column" });
    expect(linesOf(root)).toEqual(withWisp(BARE_ROWS, 80));

    // Each cell of the wisp has its own Box, and one Box holds what is between two of them.
    const rows = elementsOf(root).filter((child) => !isMouseBox(child));
    const widths = rows.map((row) => elementsOf(row).map((box) => box.props?.width));
    expect(widths).toEqual([
      [75, 1, 1, 1, 2],
      [73, 1, 1, 1, 1, 1, 1, 1],
      [73, 1, 1, 1, 1, 1, 1, 1]
    ]);
    for (const row of rows) {
      expect(row.props).toEqual({ minHeight: 1 });
      expect(elementsOf(row).every((box) => box.type === "Box" && box.props?.flexShrink === 0)).toBe(true);
    }
    const eye = elementsOf(elementsOf(rows[1]!)[3]!)[0];
    expect(eye?.props).toEqual({ color: "#8fd8ff", backgroundColor: "#1d1a2b" });
  }
});

test("the texts keep their looks beside the wisp, on every surface", WISP_ON, async ($, on) => {
  world(on, [bare]);
  await $.session.start(START);

  for (const surface of SURFACES) {
    const ui = await $.ui.mount({ ...band(80), surface } as never);
    const texts = await rowTexts(ui);
    await ui.unmount();

    const looks = texts.map(({ text, props }) => [text, props.color ?? (props.dimColor ? "dim" : "none")]);
    expect(looks.filter(([, look]) => !String(look).startsWith("#"))).toEqual([
      ["5h ", "suggestion"],
      ["▰▰▰", "success"],
      ["▱▱▱▱▱", "dim"],
      [" 34%", "none"],
      ["ctx ", "suggestion"],
      ["60k", "none"],
      [" 30%", "dim"],
      ["≈ $1.50", "merged"]
    ]);
  }
});

test("a band with no room for the wisp, or with an error in it, is one row, on every surface", WISP_ON, async ($, on) => {
  world(on, [bare]);
  await $.session.start(START);
  const cases: [string, number, Record<string, unknown>, string?][] = [
    ["two rows", 80, { maxRows: 2 }],
    ["an unknown number of rows", 80, { maxRows: undefined }],
    ["an unknown number of columns", 80, { bodyColumns: undefined }],
    // The one row then drops parts.
    ["too few columns", BARE_STAY - 1, {}, BARE_ROWS[0]],
    ["a collapsed band", 80, { isCollapsed: true }],
    ["more columns than a computer can hold", Number.MAX_SAFE_INTEGER, {}]
  ];

  for (const surface of SURFACES) {
    for (const [name, columns, props, row = BARE_ROW] of cases) {
      expect([name, linesOf(await drawn($, surface, 80)).length]).toEqual([name, 3]);
      const root = await drawn($, surface, columns, props);
      expect([name, root.props ?? {}, linesOf(root)]).toEqual([name, {}, [row]]);
      // The wisp has to come again, and that takes more room.
      expect([name, linesOf(await drawn($, surface, BARE_STAY + 3)).length]).toEqual([name, 1]);
    }
  }
});

test("a survey or a row with no part takes the wisp away, on every surface", WISP_ON, async ($, on) => {
  world(on, [bare]);
  await $.session.start(START);

  for (const surface of SURFACES) {
    for (const [columns, props] of [[80, { hasSurvey: true }], [5, {}], [0, {}]] as const) {
      expect(linesOf(await drawn($, surface, 80))).toHaveLength(3);
      expect(await shown($, surface, columns, props)).toBe("");
      expect(linesOf(await drawn($, surface, BARE_STAY))).toHaveLength(1);
    }
  }
});

test("with no reading there is no wisp, on every surface", WISP_ON, async ($, on) => {
  world(on, [NOTHING]);
  await $.session.start(START);

  for (const surface of SURFACES) {
    expect(await shown($, surface)).toBe("");
    expect(await shown($, surface, 0)).toBe("");
  }
});

test("each surface remembers if its wisp shows", WISP_ON, async ($, on) => {
  world(on, [bare]);
  await $.session.start(START);
  const stay = BARE_STAY;
  const rows = async (columns: number) => {
    const counts: number[] = [];
    for (const surface of SURFACES) {
      counts.push(linesOf(await drawn($, surface, columns)).length);
    }
    return counts;
  };

  expect(await rows(stay + 3)).toEqual([1, 1, 1]);
  await drawn($, "desktop", stay + 4);
  expect(await rows(stay)).toEqual([1, 3, 1]);
  expect(await rows(stay + 4)).toEqual([3, 3, 3]);
  await drawn($, "terminal", stay - 1);
  expect(await rows(stay + 3)).toEqual([1, 3, 3]);
});

const SEVEN = { kind: "seven_day", percentUsed: 30, resetsAt: new Date(NOW + 84 * HOUR).toISOString() };
const EXTRA = " ~60% at reset";
const CALM_PARTS = [
  "5h ▰▰▰▱▱▱▱▱ 37% 2h29m",
  "7d ▰▰▱▱▱▱▱▱ 30% 3d11h",
  "ctx 80k 40% ▁█ +20k",
  "cache 59m",
  "≈ $2.08 (+$0.58 · +1.5% 5h)",
  "1 agent running"
];

// The three rows of these parts.
const CALM_ROWS = [0, 2, 4].map((first) => CALM_PARTS.slice(first, first + 2).join(" │ "));
// The first row is as long as the last one, which needs 2 columns more for the flame of its agent.
const CALM_STAY = CALM_ROWS[2]!.length + 12;

const both = (percentUsed: number, tokens: number, usd: number) => {
  const reading = usage(percentUsed, tokens, usd);
  return { ...reading, rateLimits: [...reading.rateLimits, SEVEN] };
};

async function startFull($: Engine, on: On, agents = 1) {
  const it = world(on, [both(34, 60_000, 1), both(35, 60_000, 1.5), both(36.5, 80_000, 2.08)]);
  it.agents = Array.from({ length: agents }, () => ({ status: "running" }));
  await $.session.start(START);
  await $.turn.complete(TURN as never);
  await $.turn.complete(TURN as never);
  // The burn of the 5-hour share ends.
  await it.clock.advance(1000);
  return it;
}

// The rows of the texts with the wisp and one flame for each agent, three at most.
const withFlames = (texts: string[], columns: number, agents: number) => {
  const flames = Math.min(agents, 3);
  const rows = withWisp(texts, columns);
  rows[2] = `${texts[2]!.padEnd(columns - 7 - 4 * flames)}${"▄▀▄ ".repeat(flames)}${WISP[2]}`;
  return rows;
};

test("the card of a part stays beside the wisp, in one line when it fits, on every surface", WISP_ON, async ($, on) => {
  await startFull($, on);

  for (const surface of SURFACES) {
    for (const [columns, inOneLine] of [
      [CALM_STAY + 4, ["5h"]],
      [120, ["5h", "7d", "cache"]],
      [220, ["5h", "7d", "cache", "cost"]]
    ] as const) {
      const ui = await $.ui.mount({ ...band(columns), surface } as never);
      expect(await ui.findAll({ type: "Box", key: "context" })).toEqual([]);
      const root = (await ui.drawn()) as unknown as Drawn;
      // The cards that open downward come after the rows, so that they are on top of them.
      const own = elementsOf(root).filter((child) => !isMouseBox(child));
      expect(own.map(isCard)).toEqual([false, false, false, true, true, true]);
      const down = own.slice(3);
      const partBoxes = elementsOf(root).slice(0, 3).map((row) =>
        elementsOf(row).flatMap(elementsOf).filter((element) => element.type === "Box")
      );
      expect(partBoxes.map((boxes) => boxes.map((box) => box.hover))).toEqual([
        [{ scope: "5h" }, { scope: "7d" }],
        [{ scope: "cache" }],
        [undefined]
      ]);

      for (const [id, y, index] of [
        ["5h", 0, 0],
        ["7d", 0, 1],
        ["cache", 1, 3],
        ["cost", 2, 4]
      ] as const) {
        const [part, ...others] = await ui.findAll({ type: "Box", key: id });
        expect(others).toEqual([]);
        const isDown = y < 2;
        const inside = (part?.children as unknown as Drawn[]).filter(isCard);
        expect(inside).toHaveLength(isDown ? 0 : 1);
        const card = isDown ? down[["5h", "7d", "cache"].indexOf(id)]! : inside[0]!;

        const lines = elementsOf(card).map(lineOf);
        expect([columns, id, lines.length]).toEqual([columns, id, (inOneLine as readonly string[]).includes(id) ? 1 : 2]);
        expect(lines.join(" · ").split(" · ")).toHaveLength(id === "5h" ? 1 : 2);

        const start = CALM_ROWS[y]!.indexOf(CALM_PARTS[index]!);
        const width = Math.min(columns - 10, Math.max(...lines.map((line) => line.length)));
        const left = Math.min(0, columns - 10 - start - width);
        expect(start + left >= 0 && start + left + width <= columns - 10).toBe(true);
        expect(card.props).toEqual({
          position: "absolute",
          ...(isDown ? { top: y + 1, left: start + left } : { bottom: 1, left }),
          width,
          flexDirection: "column",
          backgroundColor: "userMessageBackground",
          display: "none"
        });
        // A card that is no child of its part shows with it through the group that both name.
        expect(card.hover).toEqual(isDown ? { display: "flex", scope: id } : { display: "flex" });
      }
      await ui.unmount();
    }
  }
});

test("a card is inside the columns beside the wisp at each width", WISP_ON, async ($, on) => {
  await startFull($, on);
  await drawn($, "terminal", 200);

  for (let columns = 200; columns >= CALM_STAY; columns -= 1) {
    const cards = elementsOf(await drawn($, "terminal", columns)).filter(isCard);
    expect(cards).toHaveLength(3);
    for (const { props } of cards) {
      const [left, width] = [Number(props?.left), Number(props?.width)];
      expect([columns, left >= 0 && left + width <= columns - 10]).toEqual([columns, true]);
    }
  }
});

test("a part with a colour goes to the front of its own row, and its card goes with it, on every surface", WISP_ON, async ($, on) => {
  const it = await startFull($, on);
  // The cache is cold.
  await it.clock.advance(61 * MINUTE);

  for (const surface of SURFACES) {
    const ui = await $.ui.mount({ ...band(100), surface } as never);
    const root = (await ui.drawn()) as unknown as Drawn;
    await ui.unmount();
    const texts = linesOf(root).map((line) => line.slice(0, 80).trimEnd());
    expect(texts[0]!.startsWith("5h ▰▰▰▱▱▱▱▱ 37% 1h28m │ 7d ▰▰▱▱▱▱▱▱ 30% 3d10h")).toBe(true);
    expect(texts[1]).toBe("cache cold · 80k to rewrite │ ctx 80k 40% ▁█ +20k");
    expect(texts[2]!.startsWith(CALM_ROWS[2]!)).toBe(true);
    const card = elementsOf(root).find((child) => (child.hover as { scope?: string } | undefined)?.scope === "cache");
    expect([card?.props?.top, card?.props?.left]).toEqual([2, 0]);
  }
});

test("a part with no reading leaves no gap, and the band keeps its three rows, on every surface", WISP_ON, async ($, on) => {
  world(on, [{ ...NOTHING, context: { tokens: 60_000, window: 200_000 } }]);
  await $.session.start(START);

  for (const surface of SURFACES) {
    expect(linesOf(await drawn($, surface, 80))).toEqual(withWisp(["", "ctx 60k 30%", ""], 80));
  }
});

test("three agents have their flames at a width at which one row has no room for the wisp, on every surface", WISP_ON, async ($, on) => {
  await startFull($, on, 3);
  const texts = [CALM_ROWS[0]!, CALM_ROWS[1]!, CALM_ROWS[2]!.replace("1 agent", "3 agents")];
  const stay = texts[2]!.length + 20;
  expect(texts.join(" │ ").length + 10 > stay + 4).toBe(true);

  for (const surface of SURFACES) {
    expect(linesOf(await drawn($, surface, stay + 3))).toHaveLength(1);
    const withExtra = [texts[0]! + EXTRA, ...texts.slice(1)];
    expect(linesOf(await drawn($, surface, stay + 4))).toEqual(withFlames(withExtra, stay + 4, 3));
    expect(linesOf(await drawn($, surface, stay))).toHaveLength(3);
    expect(linesOf(await drawn($, surface, stay - 1))).toHaveLength(1);
  }
});

test("agents that start take the wisp away when only their flames have no room, and it comes back after them", WISP_ON, async ($, on) => {
  const it = await startFull($, on, 0);
  // The first row is the longest one until an agent runs.
  const columns = CALM_STAY - 1;
  const rowsAt = async (width: number) => linesOf(await drawn($, "terminal", width)).length;
  expect(await rowsAt(WIDE)).toBe(3);
  expect(await rowsAt(columns)).toBe(3);

  await runAgents($, it, 1);
  expect(await rowsAt(columns)).toBe(1);
  await runAgents($, it, 0);
  expect(await rowsAt(columns)).toBe(1);
  expect(await rowsAt(CALM_ROWS[0]!.length + 14)).toBe(3);
});

test("the flames keep their room while a red part hides them", WISP_ON, async ($, on) => {
  await startFull($, on);
  await $.session.measure({ ...both(36.5, 196_000, 2.08), changed: ["context"] } as never);
  expect(await pose($)).toEqual(POSES.red);

  const lines = linesOf(await drawn($, "terminal", CALM_STAY));
  expect(lines).toHaveLength(3);
  expect(lines[2]).toBe(withWisp(CALM_ROWS, CALM_STAY)[2]);
  expect(linesOf(await drawn($, "terminal", CALM_STAY - 1))).toHaveLength(1);
});

// The expected parts do not depend on the option, so the band has the same ones with it on and off.
for (const wisp of ["off", "water"]) {
  test(`with the option ${wisp} the band has every part that fits, at each width`, { options: { wisp } }, async ($, on) => {
    await startFull($, on);
    const up = Array.from({ length: 200 }, (_, index) => index + 1);

    // A wisp that shows stays down to fewer columns than it needs to come.
    for (const [widths, limit] of [[up, CALM_STAY + 4], [[...up].reverse(), CALM_STAY]] as const) {
      for (const columns of widths) {
        const lines = linesOf(await drawn($, "terminal", columns));
        if (wisp === "water" && columns >= limit) {
          const hasExtra = CALM_ROWS[0]!.length + EXTRA.length <= columns - 10;
          const texts = [CALM_ROWS[0]! + (hasExtra ? EXTRA : ""), ...CALM_ROWS.slice(1)];
          expect([columns, lines]).toEqual([columns, withFlames(texts, columns, 1)]);
          continue;
        }

        const fits = CALM_PARTS.map((_, index) => CALM_PARTS.slice(0, index + 1).join(" │ "));
        const expected = fits.findLast((text) => text.length <= columns) ?? "";
        expect([columns, lines.length]).toEqual([columns, 1]);
        expect([columns, lines[0]!.replace(EXTRA, "")]).toEqual([columns, expected]);
        expect(lines[0]!.length <= columns).toBe(true);
      }
    }
  });
}

type Surface = (typeof SURFACES)[number];
const WIDE = 200;
const WORKING = { isWorking: true };

// The still pose of each state: the last 20 columns of the three rows.
const POSES = {
  calm: ["               ▄█▄  ", "             ▗▛▀█▀▜▖", "             ▝▜▀█▀▛▘"],
  works: ["      ▀ ▀ ▀    ▄█▄  ", "             ▗▌▌▌▌▜▖", "             ▝▜███▛▘"],
  agents: ["               ▄█▄  ", "             ▗▛▀█▀▜▖", "         ▄▀▄ ▝▜▀█▀▛▘"],
  yellow: ["            ▙  ▄▄█▖ ", "             ▗▛███▜▖", "             ▝▜▀█▀▛▘"],
  red: ["              ▗▗█▖▖ ", "             ▗▛███▜▖", "             ▝▜▀█▀▛▘"],
  asleep: ["           ▀█  ▄▄▄  ", "           █▄▗▛███▜▖", "             ▝▜▀█▀▛▘"],
  reached: ["                    ", "                    ", "              ▗▄█▄▖ "]
};
const poseOf = (root: Drawn) => linesOf(root).map((line) => line.slice(-20));
const coloursOf = (element: Drawn): unknown[] => [
  element.props?.color,
  ...elementsOf(element).flatMap((child) => (child.type === "Text" || child.type === "Box" ? coloursOf(child) : []))
];

const pose = async ($: Engine, surface: Surface = "terminal", props = {}) => poseOf(await drawn($, surface, WIDE, props));

const reading = (tokens: number, percentUsed = 34) => ({
  ...bare,
  context: { tokens, window: 200_000 },
  rateLimits: [{ kind: "five_hour", percentUsed }],
  changed: ["context", "rateLimits"]
});
const measure = ($: Engine, tokens: number, percentUsed?: number) =>
  $.session.measure(reading(tokens, percentUsed) as never);
// The end of a subagent's turn counts the agents, and changes nothing else.
const runAgents = async ($: Engine, it: Pick<World, "agents">, count: number) => {
  it.agents = Array.from({ length: count }, () => ({ status: "running" }));
  await $.turn.complete({ ...TURN, agentId: "a1" } as never);
};

// How each state comes, the props of its draws, and the frames of its move.
const COMES: Record<string, { run: ($: Engine, it: World) => unknown; props?: object; frames: number }> = {
  reached: { run: ($) => measure($, 60_000, 100), frames: 8 },
  asleep: { run: (_, it) => it.clock.advance(61 * MINUTE), frames: 12 },
  red: { run: ($) => measure($, 196_000), frames: 8 },
  yellow: { run: ($) => measure($, 160_000), frames: 10 },
  agents: { run: ($, it) => runAgents($, it, 1), frames: 3 },
  works: { run: () => {}, props: WORKING, frames: 9 }
};

// A calm session whose wisp shows on these surfaces.
async function calmWorld($: Engine, on: On, surfaces: readonly Surface[] = SURFACES) {
  const it = drawWorld(on, [bare]);
  await $.session.start(START);
  await $.turn.complete(TURN as never);
  for (const surface of surfaces) {
    expect(await pose($, surface)).toEqual(POSES.calm);
  }
  it.draws = 0;
  return it;
}

// Only the slow timer is left: it draws once in each of its steps.
async function expectNoTimer(it: World) {
  it.draws = 0;
  await it.clock.advance(TICK);
  expect(it.draws).toBe(1);
}

for (const [state, { run, props, frames }] of Object.entries(COMES)) {
  const still = POSES[state as keyof typeof POSES];

  test(`the start of ${state} plays once and leaves its still pose, on every surface`, WISP_ON, async ($, on) => {
    const it = await calmWorld($, on);
    await run($, it);
    it.draws = 0;

    const first = [];
    for (const surface of SURFACES) {
      first.push(await pose($, surface, props));
    }
    expect(first.every((shown) => shown.length === 3)).toBe(true);
    expect(first).not.toContainEqual(still);
    await it.clock.advance((frames - 1) * FRAME);
    expect(await pose($, "terminal", props)).toHaveLength(3);
    expect(it.draws).toBe((frames - 1) * SURFACES.length);

    await it.clock.advance(FRAME);
    expect(it.draws).toBe(frames * SURFACES.length);
    expect(frames * FRAME <= 2000).toBe(true);
    for (const surface of SURFACES) {
      expect(await pose($, surface, props)).toEqual(still);
    }
    await expectNoTimer(it);
    expect(await pose($, "terminal", props)).toEqual(still);
  });

  test(`with less motion ${state} shows its still pose at once, on every surface`, { options: { ...WISP_ON.options, lessMotion: true } }, async ($, on) => {
    const it = await calmWorld($, on);
    await run($, it);
    for (const surface of SURFACES) {
      expect(await pose($, surface, props)).toEqual(still);
    }
    await expectNoTimer(it);
  });

  test(`a wisp that comes while the session is in ${state} does not move`, WISP_ON, async ($, on) => {
    const it = await calmWorld($, on, []);
    await run($, it);
    expect(await pose($, "terminal", props)).toEqual(still);
    await expectNoTimer(it);
  });
}

test("a state that ends goes back to calm with a move", WISP_ON, async ($, on) => {
  const it = await calmWorld($, on);
  await pose($, "terminal", WORKING);
  await it.clock.advance(9 * FRAME);
  it.draws = 0;

  expect((await pose($))[0]).toBe("               ▟▙▄  ");
  await it.clock.advance(8 * FRAME);
  expect(it.draws).toBe(8);
  expect(await pose($)).toEqual(POSES.calm);
  await expectNoTimer(it);
});

test("a compaction that changes the state shows the new one with a move", WISP_ON, async ($, on) => {
  const messages = [{ role: "user", text: "summary", toolUses: [] }];
  on("session.compact", () => ({ messages }) as never);
  const it = await calmWorld($, on);
  await it.clock.advance(61 * MINUTE);
  await pose($);
  await it.clock.advance(2000);
  expect(await pose($)).toEqual(POSES.asleep);

  await $.session.compact({ trigger: "manual", messages } as never);
  expect((await pose($))[0]).toBe("               ▟▙▄  ");
  await it.clock.advance(8 * FRAME);
  expect(await pose($)).toEqual(POSES.calm);
  await expectNoTimer(it);
});

test("another number of agents changes the flames with no move, in a move and at rest", WISP_ON, async ($, on) => {
  const flames = async () => (await pose($))[2]!.match(/▄▀▄/g)?.length ?? 0;
  const it = await calmWorld($, on);
  await runAgents($, it, 2);
  expect(await flames()).toBe(0);
  await it.clock.advance(3 * FRAME);
  expect(await flames()).toBe(1);

  // One flame is the still pose of one agent, so the move of two agents ends here.
  await runAgents($, it, 1);
  expect(await pose($)).toEqual(POSES.agents);
  await it.clock.advance(3 * FRAME);
  expect(it.draws).toBe(3);
  await expectNoTimer(it);

  await runAgents($, it, 0);
  await pose($);
  await it.clock.advance(8 * FRAME);
  await runAgents($, it, 1);
  expect(await flames()).toBe(0);
  it.draws = 0;
  await it.clock.advance(2 * FRAME);
  await runAgents($, it, 3);
  expect(await flames()).toBe(0);
  await it.clock.advance(FRAME);
  expect(await pose($)).not.toEqual(POSES.calm);
  await it.clock.advance(3 * FRAME);
  expect(it.draws).toBe(3);
  for (const [agents, count] of [[3, 3], [7, 3], [1, 1], [2, 2]] as const) {
    await runAgents($, it, agents);
    // The third flame stands left of the 20 columns of a pose.
    const line = linesOf(await drawn($, "terminal", WIDE))[2]!;
    expect(line.match(/▄▀▄/g)).toHaveLength(count);
  }
  await expectNoTimer(it);
});

test("a new state during the start of another one plays from its first frame", WISP_ON, async ($, on) => {
  const it = await calmWorld($, on);
  await pose($, "terminal", WORKING);
  await it.clock.advance(4 * FRAME);
  await measure($, 196_000);
  it.draws = 0;

  const shifted = POSES.red.map((line) => `${line.slice(1)} `);
  expect(await pose($, "terminal", WORKING)).toEqual(shifted);
  await it.clock.advance(8 * FRAME);
  expect(it.draws).toBe(8);
  expect(await pose($, "terminal", WORKING)).toEqual(POSES.red);
  await expectNoTimer(it);
});

test("the pulse of the end goes on beside the move of the wisp", WISP_ON, async ($, on) => {
  const it = await paceWorld($, on);
  await pose($);
  await $.session.measure(measured(85, ["rateLimits"]));
  it.draws = 0;
  expect(await pose($)).not.toEqual(POSES.red);
  expect(await endLook($)).toBe("error");

  await it.clock.advance(STEP);
  expect(it.draws).toBe(8 + 1);
  expect(await endLook($)).toBe("dim");
  expect(await pose($)).toEqual(POSES.red);
  await it.clock.advance(STEP);
  expect(it.draws).toBe(8 + 2);
  expect(await endLook($)).toBe("error");
});

const ORANGE = "#f76707";
const TRAIL = ["#ff8f8a", "#ffc832", "#5dcaa5", "#c9a0ff"];
const acts = async ($: Engine, surface: Surface = "terminal", props = {}) => {
  const colours = coloursOf(await drawn($, surface, WIDE, props));
  return colours.includes(ORANGE) ? "costly" : TRAIL.some((colour) => colours.includes(colour)) ? "race" : "none";
};

// A session whose wisp shows on these surfaces, and whose next answer is a costly prompt.
async function costlyWorld($: Engine, on: On, surfaces: readonly Surface[] = SURFACES, ...more: number[]) {
  const it = burnWorld(on, 38, 41, ...more);
  await $.session.start(START);
  for (const surface of surfaces) {
    await pose($, surface);
  }
  it.draws = 0;
  return it;
}

// A session whose 5-hour window is over, and whose wisp shows on these surfaces.
async function raceWorld($: Engine, on: On, surfaces: readonly Surface[] = SURFACES, first = windows(OVER, 80)) {
  const it = await overWorld($, on, first);
  for (const surface of surfaces) {
    await pose($, surface);
  }
  return it;
}
const startRace = ($: Engine) => $.session.measure(named(windows(NEXT, 4)));

test("a costly prompt turns the wisp orange once, on every surface at the same time", WISP_ON, async ($, on) => {
  const it = await costlyWorld($, on);
  await $.turn.complete(TURN as never);

  for (let frame = 0; frame < 12; frame += 1) {
    for (const surface of SURFACES) {
      expect([frame, await acts($, surface)]).toEqual([frame, "costly"]);
    }
    await it.clock.advance(FRAME);
  }
  // 6 frames of the burn, and 12 of the wisp.
  expect(it.draws).toBe(18);
  for (const surface of SURFACES) {
    expect(await pose($, surface)).toEqual(POSES.calm);
  }
  await expectNoTimer(it);
});

test("a prompt that is not costly does not move the wisp", WISP_ON, async ($, on) => {
  const it = burnWorld(on, 38, 38.9);
  await $.session.start(START);
  await pose($);
  await $.turn.complete(TURN as never);

  expect(await pose($)).toEqual(POSES.calm);
  await expectNoTimer(it);
});

test("a window that starts again makes the wisp race once, and the text is whole after it, on every surface", WISP_ON, async ($, on) => {
  const it = await raceWorld($, on);
  await startRace($);

  const texts = ["4% 4h59m", "ctx 60k 30%", "≈ $1.50"];
  const covered = new Set<number>();
  const seen = new Set<string>();
  for (let frame = 0; frame < 26; frame += 1) {
    for (const surface of SURFACES) {
      const ui = await $.ui.mount({ ...band(70), surface } as never);
      const root = (await ui.drawn()) as unknown as Drawn;
      expect((await ui.findAll({ type: "Box" })).filter((box) => box.props.display === "none")).toEqual([]);
      expect(await ui.findAll({ type: "Box", key: "5h" })).toEqual([]);
      expect(await ui.findAll({ type: "Box", key: "context" })).toEqual([]);
      await ui.unmount();
      expect(linesOf(root).map((line) => line.length)).toEqual([70, 70, 70]);
      seen.add(linesOf(root)[1]!);
      linesOf(root).forEach((line, y) => line.includes(texts[y]!) || covered.add(y));
    }
    await it.clock.advance(FRAME);
  }
  expect(seen.size > 12).toBe(true);
  expect(covered.size).toBe(3);
  // 5 frames of the bar, and 26 of the wisp.
  expect(it.draws).toBe(31);

  for (const surface of SURFACES) {
    const root = await drawn($, surface, 70);
    expect(linesOf(root)).toEqual(withWisp(["5h ▰▱▱▱▱▱▱▱ 4% 4h59m", ...BARE_ROWS.slice(1)], 70));
    const ui = await $.ui.mount({ ...band(70), surface } as never);
    expect(await ui.findAll({ type: "Box", key: "5h" })).toHaveLength(1);
    // In the terminal the button of the wisp and its card are hidden too.
    const hidden = (await ui.findAll({ type: "Box" })).filter((box) => box.props.display === "none");
    expect(hidden).toHaveLength(surface === "terminal" ? 3 : 1);
    await ui.unmount();
  }
  await expectNoTimer(it);
});

test("the race turns before a red part, in all three rows", WISP_ON, async ($, on) => {
  const it = await raceWorld($, on, ["terminal"], { ...windows(OVER, 80), context: { tokens: 196_000, window: 200_000, percent: 98 } });
  await $.session.measure(named({ ...windows(NEXT, 4), context: { tokens: 196_000, window: 200_000, percent: 98 } }));

  let covered = 0;
  for (let frame = 0; frame < 26; frame += 1) {
    const [top, middle, bottom] = linesOf(await drawn($, "terminal", 60));
    // The end of the red part is the end of the way, so what is left of it stays in each row.
    expect(top).toMatch(/^5h [▰▱]{8} /);
    expect(middle!.startsWith("ctx 196k 98%")).toBe(true);
    expect(bottom!.startsWith("≈ $1.50")).toBe(true);
    covered += top!.includes("4% 4h59m") ? 0 : 1;
    await it.clock.advance(FRAME);
  }
  expect(covered > 0).toBe(true);
  expect(linesOf(await drawn($, "terminal", 60))[0]).toContain("4% 4h59m");
});

// The tip of each element, as the characters of the first row, and its two colours.
const ELEMENTS = {
  water: { tip: "  ▄█▄  ", colours: ["#2f8fe8", "#8fd8ff"] },
  fire: { tip: " ▐▙ ▟▌ ", colours: ["#8b5cf6", "#d3c4ff"] },
  earth: { tip: "   ▙▀▀ ", colours: ["#2f9e44", "#8ce99a"] },
  air: { tip: " ▐▀█▄  ", colours: ["#0f9fa8", "#b5f5ee"] }
};
const ALL_COLOURS = Object.values(ELEMENTS).flatMap(({ colours }) => colours);

for (const [wisp, { tip, colours }] of Object.entries(ELEMENTS)) {
  const options = { wisp };
  const elementColoursOf = (root: Drawn) => {
    const used = coloursOf(root);
    return ALL_COLOURS.filter((colour) => used.includes(colour));
  };

  for (const state of ["calm", "works", "agents"] as const) {
    test(`with ${wisp} the wisp has its own look in ${state}, on every surface`, { options }, async ($, on) => {
      const it = await calmWorld($, on, []);
      const { run, props } = COMES[state] ?? {};
      await run?.($, it);

      const [top, ...rest] = POSES[state];
      for (const surface of SURFACES) {
        const root = await drawn($, surface, WIDE, props);
        expect(poseOf(root)).toEqual([top!.replace(ELEMENTS.water.tip, tip), ...rest]);
        expect(elementColoursOf(root)).toEqual(colours);
      }
    });
  }

  test(`with ${wisp} the wisp races in its own shape and colours, on every surface`, { options }, async ($, on) => {
    const it = await raceWorld($, on);
    await startRace($);

    let raced = 0;
    for (let frame = 0; frame < 26; frame += 1) {
      for (const surface of SURFACES) {
        const root = await drawn($, surface, WIDE);
        // The text of the first row ends before the place where the race turns.
        expect(linesOf(root)[0]!.slice(100).trim()).toBe(tip.trim());
        expect(elementColoursOf(root)).toEqual(colours);
      }
      raced += (await acts($)) === "race" ? 1 : 0;
      await it.clock.advance(FRAME);
    }
    expect(raced > 12).toBe(true);
  });

  test(`with ${wisp} a costly prompt has no colour of an element, on every surface`, { options }, async ($, on) => {
    const it = await costlyWorld($, on);
    await $.turn.complete(TURN as never);
    await it.clock.advance(6 * FRAME);

    for (const surface of SURFACES) {
      expect(await acts($, surface)).toBe("costly");
      expect(elementColoursOf(await drawn($, surface, WIDE))).toEqual([]);
    }
  });

  test(`with ${wisp} a band with no room or collapsed is one row, on every surface`, { options }, async ($, on) => {
    world(on, [bare]);
    await $.session.start(START);

    for (const surface of SURFACES) {
      for (const [columns, props, row] of [
        [BARE_STAY - 1, {}, BARE_ROWS[0]],
        [80, { maxRows: 2 }, BARE_ROW],
        [80, { isCollapsed: true }, BARE_ROW]
      ] as const) {
        expect(linesOf(await drawn($, surface, 80))).toHaveLength(3);
        const root = await drawn($, surface, columns, props);
        expect([root.props ?? {}, linesOf(root)]).toEqual([{}, [row]]);
      }
    }
  });
}

test("a costly prompt and a reset at once give the race only", WISP_ON, async ($, on) => {
  const it = await togetherWorld($, on);
  await pose($);
  await $.turn.complete(TURN as never);

  const seen = new Set<string>();
  for (let frame = 0; frame < 26; frame += 1) {
    seen.add(await acts($));
    await it.clock.advance(FRAME);
  }
  expect(seen.has("race")).toBe(true);
  expect(seen.has("costly")).toBe(false);
  expect(await pose($)).toEqual(POSES.red);
});

test("a costly prompt does not end a race that a measure of the same answer started", WISP_ON, async ($, on) => {
  const it = await togetherWorld($, on);
  await pose($);
  const week = windows(NEXT, 0, 4).rateLimits.slice(1);
  await $.session.measure(named({ ...usage(70, 60_000, 1.5), rateLimits: [...record(70).limits, ...week] }));
  await it.clock.advance(FRAME);
  expect(await acts($)).toBe("race");
  await $.turn.complete(TURN as never);
  expect(await shown($, "terminal")).toContain("▱ 70% 2h19m");

  const seen: string[] = [];
  for (let frame = 1; frame < 26; frame += 1) {
    seen.push(await acts($));
    await it.clock.advance(FRAME);
  }
  expect(seen).not.toContain("costly");
  expect(seen.at(-1)).toBe("race");
  expect(await acts($)).toBe("none");
  expect(await shown($, "terminal")).toContain("▱ 85% 2h19m");
  expect(await pose($)).toEqual(POSES.red);

  // The pulse of the end has 20 steps in one tick, and the slow timer draws once.
  it.draws = 0;
  await it.clock.advance(TICK);
  expect(it.draws).toBe(21);
});

test("a new event ends the move that runs, and starts its own", WISP_ON, async ($, on) => {
  const it = await costlyWorld($, on, ["terminal"], 45);
  await pose($, "terminal", WORKING);
  await $.turn.complete(TURN as never);
  await it.clock.advance(6 * FRAME);
  // No frame is left of the start of the turn.
  expect(it.draws).toBe(12);
  await $.turn.complete(TURN as never);
  it.draws = 0;
  await it.clock.advance(11 * FRAME);
  expect(await acts($, "terminal", WORKING)).toBe("costly");
  await it.clock.advance(FRAME);
  expect(await acts($, "terminal", WORKING)).toBe("none");
  expect(it.draws).toBe(6 + 12);
  await expectNoTimer(it);
});

test("a new state during an event waits for its end, and then stands still", WISP_ON, async ($, on) => {
  const it = await costlyWorld($, on);
  await $.turn.complete(TURN as never);
  await it.clock.advance(3 * FRAME);
  await $.session.measure({ ...measured(41, ["context"]) as object, context: { tokens: 196_000, window: 200_000, percent: 98 } } as never);

  for (let frame = 3; frame < 12; frame += 1) {
    expect(await acts($)).toBe("costly");
    await it.clock.advance(FRAME);
  }
  expect(it.draws).toBe(18);
  expect(await pose($)).toEqual(POSES.red);
  await expectNoTimer(it);
  expect(await pose($)).toEqual(POSES.red);
});

test("a change of the view that runs again leaves one timer of the wisp", WISP_ON, async ($, on) => {
  const it = await costlyWorld($, on);
  it.beforeWrite = async () => void (await $.session.measure(measured(41, ["cost"])));
  await $.turn.complete(TURN as never);
  await it.clock.advance(12 * FRAME);

  expect(it.draws).toBe(18);
  await expectNoTimer(it);
});

test("with less motion no event moves the wisp", { options: { ...WISP_ON.options, lessMotion: true } }, async ($, on) => {
  const it = await togetherWorld($, on);
  await pose($);
  await $.turn.complete(TURN as never);

  for (const surface of SURFACES) {
    expect(await pose($, surface)).toEqual(POSES.red);
  }
  await expectNoTimer(it);
});

test("an event while no wisp shows does not play later", WISP_ON, async ($, on) => {
  const it = await costlyWorld($, on, []);
  await $.turn.complete(TURN as never);
  expect(await acts($)).toBe("none");
  await it.clock.advance(12 * FRAME);

  // Only the burn.
  expect(it.draws).toBe(6);
  await expectNoTimer(it);
});

for (const [name, leaveBand] of Object.entries(LEAVE)) {
  test(`${name} ends the move of the wisp at once`, WISP_ON, async ($, on) => {
    const it = await calmWorld($, on);
    await measure($, 196_000);
    for (const surface of SURFACES) {
      await pose($, surface);
    }
    await it.clock.advance(FRAME);
    await leaveBand($);
    for (const surface of SURFACES) {
      expect(await pose($, surface)).toEqual(POSES.calm);
    }
    await expectNoTimer(it);

    // The next state of the new conversation moves again.
    await measure($, 60_000, 100);
    expect(await pose($)).not.toEqual(POSES.reached);
    await it.clock.advance(8 * FRAME);
    expect(await pose($)).toEqual(POSES.reached);
  });

  test(`${name} ends an event of the wisp at once`, WISP_ON, async ($, on) => {
    const it = await costlyWorld($, on);
    await $.turn.complete(TURN as never);
    await it.clock.advance(2 * FRAME);
    expect(await acts($)).toBe("costly");
    await leaveBand($);

    for (const surface of SURFACES) {
      expect(await pose($, surface)).toEqual(POSES.calm);
    }
    await expectNoTimer(it);
  });

  test(`after ${name} the wisp stays with 10 free columns`, WISP_ON, async ($, on) => {
    await calmWorld($, on);
    await leaveBand($);
    const rows = linesOf(await drawn($, "terminal", WIDE)).map((line) => line.slice(0, -10).trimEnd().length);
    await leaveBand($);

    expect(linesOf(await drawn($, "terminal", Math.max(...rows) + 10))).toHaveLength(3);
  });

  test(`a draw that starts before ${name} and ends after it leaves the new state alone`, WISP_ON, async ($, on) => {
    const it = await calmWorld($, on, ["terminal"]);
    const pause = hold();
    it.beforeNow = pause.wait;
    const old = drawn($, "terminal", WIDE, WORKING);
    await pause.reached;
    await leaveBand($);
    expect(await pose($)).toEqual(POSES.calm);
    pause.release();
    await old;

    expect(await pose($)).toEqual(POSES.calm);
    await expectNoTimer(it);
  });

  for (const step of ["beforeWrite", "afterWrite"] as const) {
    test(`a draw ${step === "beforeWrite" ? "before" : "after"} the write of ${name} starts no move that stays`, WISP_ON, async ($, on) => {
      const it = await calmWorld($, on, ["terminal"]);
      it[step] = async () => void (await drawn($, "terminal", WIDE, WORKING));
      await leaveBand($);
      // The first frame of that move is drawn again.
      expect(it.draws).toBe(1);

      expect(await pose($, "terminal", WORKING)).toEqual(POSES.works);
      await expectNoTimer(it);
    });
  }
}

test("the end of the session ends the move and the event of the wisp, and no timer is left", WISP_ON, async ($, on) => {
  const it = await costlyWorld($, on);
  await $.turn.complete(TURN as never);
  await it.clock.advance(FRAME);
  await $.session.end({ ...END, reason: "other" } as never);
  expect(await pose($)).toEqual(POSES.calm);
  expect(await pose($, "terminal", WORKING)).toEqual(POSES.works);

  it.draws = 0;
  await it.clock.advance(MINUTE);
  expect(it.draws).toBe(0);
});

for (const [name, columns, props] of [
  ["a survey", WIDE, { hasSurvey: true }],
  ["too little room", 30, {}],
  ["a collapsed band", WIDE, { isCollapsed: true }],
  ["no room for a part", 5, {}],
  ["an error", Number.MAX_SAFE_INTEGER, {}]
] as const) {
  test(`${name} during a move ends it, and the wisp comes back still`, WISP_ON, async ($, on) => {
    const it = await calmWorld($, on, ["terminal"]);
    await measure($, 196_000);
    await pose($);
    await it.clock.advance(FRAME);
    await drawn($, "terminal", columns, props);
    await expectNoTimer(it);
    expect(await pose($)).toEqual(POSES.red);
    await expectNoTimer(it);
  });

  test(`${name} takes a surface out of the event, and the last one ends it`, WISP_ON, async ($, on) => {
    const it = await costlyWorld($, on, ["terminal", "desktop"]);
    await $.turn.complete(TURN as never);
    await it.clock.advance(6 * FRAME);
    await drawn($, "desktop", columns, props);
    expect(await acts($, "desktop")).toBe("none");
    expect(await acts($, "terminal")).toBe("costly");

    await drawn($, "terminal", columns, props);
    expect(await acts($, "terminal")).toBe("none");
    await expectNoTimer(it);
  });
}

test("a surface with a survey does not join the event that starts without it", WISP_ON, async ($, on) => {
  const it = await costlyWorld($, on, ["terminal", "desktop"]);
  await drawn($, "desktop", WIDE, { hasSurvey: true });
  await $.turn.complete(TURN as never);

  for (let frame = 0; frame < 12; frame += 1) {
    expect(await acts($, "terminal")).toBe("costly");
    expect(await pose($, "desktop")).toEqual(POSES.calm);
    await it.clock.advance(FRAME);
  }
  expect(it.draws).toBe(18);
  await expectNoTimer(it);
});

test("two surfaces with different states do not start the moves of each other", WISP_ON, async ($, on) => {
  const it = await calmWorld($, on, ["terminal", "desktop"]);
  for (let frame = 0; frame < 9; frame += 1) {
    await pose($, "terminal", WORKING);
    expect(await pose($, "desktop")).toEqual(POSES.calm);
    await it.clock.advance(FRAME);
  }
  expect(it.draws).toBe(9);
  expect(await pose($, "terminal", WORKING)).toEqual(POSES.works);
  expect(await pose($, "desktop")).toEqual(POSES.calm);
  await expectNoTimer(it);
});

for (const [when, wait] of [["during", 3], ["after", 10]] as const) {
  test(`a surface that sees a state ${when} the move of the other one has its own move`, WISP_ON, async ($, on) => {
    const it = await calmWorld($, on, ["terminal", "desktop"]);
    await measure($, 196_000);
    await pose($, "terminal");
    await it.clock.advance(wait * FRAME);
    expect(await pose($, "desktop")).not.toEqual(POSES.red);
    await it.clock.advance((8 - Math.min(wait, 8)) * FRAME);
    expect(await pose($, "terminal")).toEqual(POSES.red);

    await it.clock.advance(8 * FRAME);
    expect(it.draws).toBe(16);
    expect(await pose($, "desktop")).toEqual(POSES.red);
    await expectNoTimer(it);
  });
}

test("a wisp that gets no timer leaves the limits, the answer and the band as they are", WISP_ON, async ($, on) => {
  on("clock.every", { ms: FRAME }, () => {
    throw new Error("no timer");
  });
  const it = await costlyWorld($, on, ["terminal"]);

  expect(await $.turn.complete(TURN as never)).toMatchObject({ text: "done" });
  expect(it.store.get("limits")).toEqual(record(41, NOW));
  expect(linesOf(await drawn($, "terminal", WIDE))).toHaveLength(3);
});

// What the terminal shows while the pointer is on the wisp, or nothing without the Box for the pointer.
async function pointed($: Engine, columns = WIDE, props = {}) {
  const box = elementsOf(await drawn($, "terminal", columns, props)).find(isMouseBox);
  if (!box) {
    return null;
  }
  const [face, card] = elementsOf(box) as [Drawn, Drawn];
  const [button] = elementsOf(face) as [Drawn];
  const [drawing] = elementsOf(button) as [Drawn];
  const isText = (element: Drawn) => element.type === "Text";
  return {
    box,
    face,
    card,
    button,
    rows: elementsOf(drawing).map(lineOf),
    colours: coloursOf(drawing).filter((colour) => colour !== undefined),
    lines: elementsOf(card).filter(isText).map(lineOf),
    buttons: elementsOf(card).filter((element) => !isText(element))
  };
}

async function press($: Engine, key = "poke", props = {}) {
  const ui = await $.ui.mount({ ...band(WIDE, false, props), surface: "terminal" } as never);
  await ui.press({ key });
  await ui.unmount();
}

// Two seconds between two clicks: each move ends, and no five of them are fast.
async function clicks($: Engine, it: World, count: number, props = {}) {
  for (let click = 0; click < count; click += 1) {
    await press($, "poke", props);
    await it.clock.advance(2000);
  }
}

async function annoy($: Engine, it: World, props = {}) {
  for (let click = 0; click < 4; click += 1) {
    await press($, "poke", props);
    await it.clock.advance(600);
  }
  await press($, "poke", props);
}

const LESS_WISP = { options: { ...WISP_ON.options, lessMotion: true } };
const inButton = (lines: string[]) => lines.map((line) => line.slice(-9));
const SHAKE = POSES.red.map((line) => `${line.slice(1)} `);
const FIRST_MOVE = "               ▟▙▄  ";
const FLAME = "               ▄▀▄  ";
const NO_ROW = " ".repeat(20);
// The back of the wisp has the same characters as its front, but no colour of the eyes.
const EYES = "#1d1a2b";
const hasEyes = async ($: Engine, props = {}) => {
  const root = JSON.stringify(elementsOf(await drawn($, "terminal", WIDE, props)).slice(0, 3));
  return root.includes(EYES);
};

// Of each state: the reason in the card, and the frames that a click plays.
const STATES = {
  ...COMES,
  calm: { run: () => {}, props: {}, frames: 8 }
} as typeof COMES;
const CLICKED: Record<string, { reason: string; frames: number }> = {
  reached: { reason: "Used up: 5h", frames: 8 },
  asleep: { reason: "Asleep: the cache is cold", frames: 12 },
  red: { reason: "Red: ctx is at 98%", frames: 8 },
  yellow: { reason: "Yellow: ctx is at 80%", frames: 10 },
  agents: { reason: "1 agent is running", frames: 8 },
  works: { reason: "Claude is working", frames: 8 },
  calm: { reason: "All is calm", frames: 8 }
};

for (const [state, { run, props }] of Object.entries(STATES)) {
  const still = POSES[state as keyof typeof POSES];
  const { reason, frames } = CLICKED[state]!;

  // The desktop app has the tree of the version before the button.
  test(`in ${state} the terminal has the rows of the other surfaces, and then a Box that shows nothing`, WISP_ON, async ($, on) => {
    const it = await calmWorld($, on);
    await run($, it);
    for (const surface of SURFACES) {
      await drawn($, surface, WIDE, props);
    }
    await it.clock.advance(2000);

    const roots: Drawn[] = [];
    for (const surface of SURFACES) {
      const ui = await $.ui.mount({ ...band(WIDE, false, { ...props }), surface } as never);
      expect(await ui.findAll({ type: "Button" })).toHaveLength(surface === "terminal" ? 2 : 0);
      await ui.unmount();
      roots.push(await drawn($, surface, WIDE, props));
    }
    expect(poseOf(roots[0]!)).toEqual(still);
    expect(roots[2]).toEqual(roots[1]);
    expect({ ...roots[0], children: roots[0]!.children!.slice(0, -1) }).toEqual(roots[1]);
    expect(elementsOf(roots[0]!).map(isMouseBox).indexOf(true)).toBe(roots[1]!.children!.length);
  });

  test(`in ${state} the pointer shows the wisp of the state as a button, and the reason`, WISP_ON, async ($, on) => {
    const it = await calmWorld($, on, ["terminal"]);
    await run($, it);
    await drawn($, "terminal", WIDE, props);
    await it.clock.advance(2000);

    const { box, face, card, button, rows, lines, buttons } = (await pointed($, WIDE, props))!;
    const expected = inButton(still);
    if (state === "calm") {
      expected[1] = POSES.red[1]!.slice(-9);
    }
    if (state === "agents") {
      // One of the three columns of the flame would fit, so the button leaves it out.
      expected[2] = ` ${expected[2]!.slice(1)}`;
    }
    expect(rows).toEqual(expected);
    expect(lines).toEqual([reason, "Click me"]);
    expect(buttons.map(({ type, props: own }) => [type, own?.label, own?.plain])).toEqual([["Button", "change", true]]);

    const place = { position: "absolute", top: 0, width: 10, height: 3 };
    expect(box.props).toMatchObject({ ...place, left: WIDE - 10 });
    expect(box.props?.display).toBe(undefined);
    expect(face.props).toEqual({ ...place, left: 0, display: "none" });
    expect(face.hover).toEqual({ display: "flex" });
    expect([button.type, button.props?.plain]).toEqual(["Button", true]);
    const width = Math.max(reason.length, 8);
    expect(card.props).toEqual({
      position: "absolute",
      top: 0,
      left: -width,
      width,
      flexDirection: "column",
      backgroundColor: "userMessageBackground",
      display: "none"
    });
    expect(card.hover).toEqual({ display: "flex" });
  });

  test(`a click in ${state} plays its move once from the start, in the rows and in the button`, WISP_ON, async ($, on) => {
    const it = await calmWorld($, on, ["terminal"]);
    await run($, it);
    await drawn($, "terminal", WIDE, props);
    await it.clock.advance(2000);
    const rest = (await pointed($, WIDE, props))!.rows;
    it.draws = 0;
    await press($, "poke", props);
    expect(it.draws).toBe(1);

    const looks = new Set<string>();
    for (let frame = 0; frame < frames; frame += 1) {
      const { rows, lines } = (await pointed($, WIDE, props))!;
      looks.add(rows.join("\n"));
      expect(lines).toEqual([reason, "Click me"]);
      if (state === "works" || state === "agents") {
        // What is beside the wisp stands still.
        expect((await pose($, "terminal", props)).map((line) => line.slice(0, -7))).toEqual(still.map((line) => line.slice(0, -7)));
        expect(rows).toEqual(inButton(await pose($, "terminal", props)).map((line) => ` ${line.slice(1)}`));
      }
      await it.clock.advance(FRAME);
    }
    expect([...looks].some((look) => look !== rest.join("\n"))).toBe(true);
    expect(it.draws).toBe(1 + frames);
    expect(await pose($, "terminal", props)).toEqual(still);
    expect((await pointed($, WIDE, props))!.rows).toEqual(rest);
    await expectNoTimer(it);
  });
}

for (const [wisp, { tip, colours }] of Object.entries(ELEMENTS)) {
  test(`with ${wisp} the pointer gives wide eyes in its own look, only while the calm wisp stands still`, { options: { wisp } }, async ($, on) => {
    const it = await calmWorld($, on, []);
    const wide = [tip, ...POSES.red.slice(1).map((line) => line.slice(-7))].map((line) => `  ${line}`);
    const shown = (await pointed($))!;
    expect(shown.rows).toEqual(wide);
    // The upper half of the eyes is there too: two cells more than in the open ones.
    const eyesOf = (used: unknown[]) => used.filter((colour) => colour === EYES).length;
    expect(eyesOf(shown.colours)).toBe(4);
    expect([...new Set(shown.colours)].sort()).toEqual([...colours, EYES].sort());
    expect((await pose($))[1]).toBe(POSES.calm[1]);

    await press($);
    for (let frame = 0; frame < 8; frame += 1) {
      const { rows, colours: used } = (await pointed($))!;
      expect(rows).toEqual(inButton(await pose($)));
      expect(eyesOf(used)).toBe(2);
      await it.clock.advance(FRAME);
    }
    expect((await pointed($))!.rows).toEqual(wide);
  });
}

test("a click during the move of the state starts it again", WISP_ON, async ($, on) => {
  const it = await calmWorld($, on, ["terminal"]);
  await measure($, 196_000);
  await pose($);
  await it.clock.advance(5 * FRAME);
  await press($);
  it.draws = 0;
  expect(await pose($)).toEqual(SHAKE);
  await it.clock.advance(8 * FRAME);
  expect(it.draws).toBe(8);
  expect(await pose($)).toEqual(POSES.red);
  await expectNoTimer(it);
});

test("the third click is a jump and the sixth one a spin, in the rows and in the button, with all their frames", WISP_ON, async ($, on) => {
  const it = await calmWorld($, on, ["terminal", "desktop"]);
  const flameIn = (row: number) => [0, 1, 2].map((y) => (y === row ? FLAME : NO_ROW));
  const jump = [2, 1, 0, 1, 2].map((row) => ({ scene: flameIn(row), eyes: false }));
  const spin = [false, true, false, true, false].map((eyes) => ({ scene: POSES.calm, eyes }));

  for (const trick of [jump, spin, jump]) {
    await clicks($, it, 2);
    await press($);
    for (const { scene, eyes } of trick) {
      for (let frame = 0; frame < 2; frame += 1) {
        expect([await pose($), await hasEyes($)]).toEqual([scene, eyes]);
        const { rows, colours } = (await pointed($))!;
        expect([rows, colours.includes(EYES)]).toEqual([inButton(scene), eyes]);
        expect(await pose($, "desktop")).toEqual(POSES.calm);
        await it.clock.advance(FRAME);
      }
    }
    expect(await pose($)).toEqual(POSES.calm);
    await expectNoTimer(it);
  }
});

test("a reached limit jumps at the sixth click too", WISP_ON, async ($, on) => {
  const it = await calmWorld($, on, ["terminal"]);
  await measure($, 60_000, 100);
  await clicks($, it, 5);
  await press($);
  await it.clock.advance(4 * FRAME);
  expect(await pose($)).toEqual([FLAME, NO_ROW, NO_ROW]);
  await it.clock.advance(6 * FRAME);
  expect(await pose($)).toEqual(POSES.reached);
});

test("while agents run and while Claude works, a trick has nothing beside it", WISP_ON, async ($, on) => {
  const it = await calmWorld($, on, ["terminal"]);
  await clicks($, it, 2, WORKING);
  await press($, "poke", WORKING);
  expect(await pose($, "terminal", WORKING)).toEqual([NO_ROW, NO_ROW, FLAME]);
  await it.clock.advance(2000);
  await runAgents($, it, 2);
  await clicks($, it, 2);
  await press($);
  expect([await pose($), await hasEyes($)]).toEqual([POSES.calm, false]);
});

test("the fifth fast click annoys the wisp for 2 seconds at most, and a click during it does nothing", WISP_ON, async ($, on) => {
  const it = await calmWorld($, on, ["terminal"]);
  await annoy($, it);
  it.draws = 0;

  for (let frame = 0; frame < 13; frame += 1) {
    const scene = frame < 8 && frame % 2 === 0 ? SHAKE : POSES.red;
    expect(await pose($)).toEqual(scene);
    const { rows, card, lines, buttons } = (await pointed($))!;
    expect(rows).toEqual(inButton(scene));
    expect([lines, buttons, card.props?.width]).toEqual([["Stop poking me"], [], 14]);
    await press($);
    await it.clock.advance(FRAME);
  }
  expect(it.draws).toBe(13);
  expect(13 * FRAME <= 2000).toBe(true);
  expect(await pose($)).toEqual(POSES.calm);
  expect((await pointed($))!.lines).toEqual(["All is calm", "Click me"]);
  await expectNoTimer(it);

  // The count starts again, and the turn of the tricks goes on.
  for (const [top, eyes] of [[FIRST_MOVE, true], [FIRST_MOVE, true], [POSES.calm[0], false]] as const) {
    await press($);
    expect([(await pose($))[0], await hasEyes($)]).toEqual([top, eyes]);
    await it.clock.advance(2000);
  }
  expect(await pose($)).toEqual(POSES.calm);
});

test("with less motion a click moves nothing, and the fifth fast one gives a still red wisp", LESS_WISP, async ($, on) => {
  const it = await calmWorld($, on, ["terminal"]);
  await clicks($, it, 3);
  expect(it.draws).toBe(0);
  await it.clock.advance(TICK);

  await annoy($, it);
  it.draws = 0;
  for (let frame = 0; frame < 13; frame += 1) {
    expect(await pose($)).toEqual(POSES.red);
    expect((await pointed($))!.lines).toEqual(["Stop poking me"]);
    await it.clock.advance(FRAME);
  }
  expect(it.draws).toBe(1);
  expect(await pose($)).toEqual(POSES.calm);
  await expectNoTimer(it);
});

test("another number of agents ends no move of a click, no trick and no annoyed wisp", WISP_ON, async ($, on) => {
  const it = await calmWorld($, on, ["terminal"]);
  await runAgents($, it, 3);
  await pose($);
  await it.clock.advance(2000);
  const others = [1, 4, 2];
  const playsAll = async (frames: number) => {
    let last: string[] = [];
    it.draws = 0;
    for (let frame = 0; frame < frames; frame += 1) {
      await runAgents($, it, others[frame % 3]!);
      last = await pose($);
      await it.clock.advance(FRAME);
    }
    expect(it.draws).toBe(frames);
    expect(await pose($)).not.toEqual(last);
    await expectNoTimer(it);
  };

  await press($);
  await playsAll(8);
  await clicks($, it, 1);
  await press($);
  await playsAll(10);
  await annoy($, it);
  await playsAll(13);
});

test("the card is as wide as the columns beside the wisp at most, and each of its texts is cut there", WISP_ON, async ($, on) => {
  drawWorld(on, [{ ...NOTHING, context: { tokens: 160_000, window: 200_000 } }]);
  await $.session.start(START);
  const text = "Yellow: ctx is at 80%";
  await drawn($, "terminal", WIDE);

  for (const room of [text.length + 1, text.length, text.length - 1, "ctx 160k 80%".length]) {
    const { card, lines, buttons } = (await pointed($, room + 10))!;
    const width = Math.min(room, text.length);
    expect([card.props?.left, card.props?.width]).toEqual([-width, width]);
    expect(lines).toEqual([text.slice(0, width), "Click me"]);
    expect(buttons).toHaveLength(1);
  }
});

test("there is no button with no room, during a costly prompt and during a race", WISP_ON, async ($, on) => {
  const it = await togetherWorld($, on);
  expect((await pointed($))?.lines).toEqual([expect.stringMatching(/^Yellow: /), "Click me"]);
  expect(await pointed($, 30)).toBe(null);
  expect(await pointed($, WIDE, { isCollapsed: true })).toBe(null);
  await pose($);
  await $.turn.complete(TURN as never);
  for (let frame = 0; frame < 26; frame += 1) {
    expect(await pointed($)).toBe(null);
    await it.clock.advance(FRAME);
  }
  expect((await pointed($))?.lines[0]).toMatch(/^Red: 5h is at 85%, ends in 10m$/);
});

// A press on the drawing of before the change, as when the click and the change come together.
async function lateMount($: Engine, props = {}) {
  return $.ui.mount({ ...band(WIDE, false, props), surface: "terminal" } as never);
}

test("a costly prompt ends the move of a click, and there is no button and no late press until it is over", WISP_ON, async ($, on) => {
  const it = await costlyWorld($, on, ["terminal"]);
  await press($);
  await it.clock.advance(FRAME);
  const pause = hold();
  const old = await lateMount($);
  it.beforeNow = pause.wait;
  const late = old.press({ key: "poke" });
  await pause.reached;
  await $.turn.complete(TURN as never);
  it.draws = 0;

  for (let frame = 0; frame < 12; frame += 1) {
    expect(await acts($)).toBe("costly");
    expect(await pointed($)).toBe(null);
    if (frame === 3) {
      pause.release();
      await late;
    }
    await it.clock.advance(FRAME);
  }
  expect(it.draws).toBe(18);
  expect(await pose($)).toEqual(POSES.calm);
  await expectNoTimer(it);
});

test("a race ends the trick of a click", WISP_ON, async ($, on) => {
  const it = await raceWorld($, on, ["terminal"]);
  await clicks($, it, 2);
  await press($);
  await it.clock.advance(FRAME);
  await startRace($);
  it.draws = 0;
  for (let frame = 0; frame < 26; frame += 1) {
    expect(await pointed($)).toBe(null);
    await it.clock.advance(FRAME);
  }
  expect(it.draws).toBe(31);
  await expectNoTimer(it);
});

test("a new state ends the annoyed wisp, and its own move plays", WISP_ON, async ($, on) => {
  const it = await calmWorld($, on, ["terminal"]);
  await annoy($, it);
  await it.clock.advance(FRAME);
  await measure($, 160_000);
  it.draws = 0;
  expect((await pose($))[0]).toBe("               ▄▄█▖ ");
  await it.clock.advance(10 * FRAME);
  expect(it.draws).toBe(10);
  expect(await pose($)).toEqual(POSES.yellow);
  await expectNoTimer(it);
});

for (const [name, leaveBand] of Object.entries(LEAVE)) {
  test(`${name} ends the move of a click, and the next click is the first one`, WISP_ON, async ($, on) => {
    const it = await calmWorld($, on, ["terminal"]);
    await clicks($, it, 1);
    await press($);
    await it.clock.advance(FRAME);
    it.draws = 0;
    await leaveBand($);
    expect(it.draws).toBe(1);
    expect(await pose($)).toEqual(POSES.calm);
    await expectNoTimer(it);

    for (const top of [FIRST_MOVE, FIRST_MOVE, NO_ROW]) {
      await press($);
      expect((await pose($))[0]).toBe(top);
      await it.clock.advance(2000);
    }
  });

  test(`a click that waits for the clock at ${name} does nothing`, WISP_ON, async ($, on) => {
    const it = await calmWorld($, on, ["terminal"]);
    const old = await lateMount($);
    const pause = hold();
    it.beforeNow = pause.wait;
    const pressed = old.press({ key: "poke" });
    await pause.reached;
    await leaveBand($);
    expect(await pose($)).toEqual(POSES.calm);
    pause.release();
    await pressed;
    expect(await pose($)).toEqual(POSES.calm);
    await expectNoTimer(it);
  });
}

for (const [name, columns, props] of [
  ["a survey", WIDE, { hasSurvey: true }],
  ["too little room", 30, {}],
  ["a collapsed band", WIDE, { isCollapsed: true }]
] as const) {
  test(`${name} ends the move of a click, and the clicks start again`, WISP_ON, async ($, on) => {
    const it = await calmWorld($, on, ["terminal"]);
    await clicks($, it, 1);
    const old = await lateMount($);
    await press($);
    await it.clock.advance(FRAME);
    await drawn($, "terminal", columns, props);
    await expectNoTimer(it);
    await old.press({ key: "poke" });
    await old.press({ key: "change" });
    expect(await pose($)).toEqual(POSES.calm);
    // The button of a wisp that went away is not the one of the wisp that came back.
    await old.press({ key: "poke" });
    expect(await pose($)).toEqual(POSES.calm);
    await expectNoTimer(it);

    for (const top of [FIRST_MOVE, FIRST_MOVE, NO_ROW]) {
      await press($);
      expect((await pose($))[0]).toBe(top);
      await it.clock.advance(2000);
    }
  });
}

test("after the end of the session a click does nothing", WISP_ON, async ($, on) => {
  const it = await calmWorld($, on, ["terminal"]);
  await $.session.end({ ...END, reason: "other" } as never);
  await press($);
  await press($, "change");
  expect(await pose($)).toEqual(POSES.calm);
  expect(it.store.has("wisp")).toBe(false);
  it.draws = 0;
  await it.clock.advance(MINUTE);
  expect(it.draws).toBe(0);
});

test("a click that gets no timer or no time throws nothing, and leaves the band, the wisp and its button", WISP_ON, async ($, on) => {
  on("clock.every", { ms: FRAME }, () => {
    throw new Error("no timer");
  });
  const it = await calmWorld($, on, ["terminal"]);
  await press($);
  expect(await pose($)).toHaveLength(3);
  const old = await lateMount($);
  it.beforeNow = async () => {
    throw new Error("no time");
  };
  await old.press({ key: "poke" });
  expect(it.beforeNow).toBe(null);
  expect(await pose($)).toHaveLength(3);
  expect((await pointed($))!.lines).toEqual(["All is calm", "Click me"]);
});

// The name of the element whose colours the band has.
const kindIn = async ($: Engine, surface: Surface = "terminal", props = {}) => {
  const used = coloursOf(await drawn($, surface, WIDE, props));
  return Object.entries(ELEMENTS).filter(([, { colours }]) => colours.every((colour) => used.includes(colour))).map(([name]) => name).join();
};

// For a start that a test holds. Each turn draws the band, so the mod can go on in it.
async function until($: Engine, check: () => unknown) {
  for (let turn = 0; turn < 100; turn += 1) {
    await drawn($, "terminal", WIDE);
    if (await check()) {
      return;
    }
  }
  throw new Error("it did not come in time");
}

// Before the start has its timer a press does nothing, so this ends at the first one that counts.
const pressChange = ($: Engine) =>
  until($, async () => {
    await press($, "change");
    return (await kindIn($)) === "fire";
  });

async function pickedWorld($: Engine, on: On, saved?: unknown) {
  const it = drawWorld(on, [bare]);
  if (saved !== undefined) {
    it.store.set("wisp", saved);
  }
  await $.session.start(START);
  return it;
}

test("change gives the next kind at once on every surface, keeps the state and saves two numbers", { options: { wisp: "air" } }, async ($, on) => {
  const it = await pickedWorld($, on);
  for (const [kind, name] of [[0, "water"], [1, "fire"], [2, "earth"], [3, "air"], [0, "water"]] as const) {
    await press($, "change", WORKING);
    expect(it.store.get("wisp")).toEqual({ kind, option: 3 });
    const roots: Drawn[] = [];
    for (const surface of SURFACES) {
      expect(await kindIn($, surface, WORKING)).toBe(name);
      roots.push(await drawn($, surface, WIDE, WORKING));
    }
    // The tree of the other surfaces is the one of an option with this kind.
    expect(roots[1]).toEqual(roots[2]);
    expect(poseOf(roots[1]!)).toEqual([POSES.works[0]!.replace(ELEMENTS.water.tip, ELEMENTS[name].tip), ...POSES.works.slice(1)]);
    expect((await pointed($, WIDE, WORKING))!.lines[0]).toBe("Claude is working");
  }

  await $.session.start(START);
  expect(await kindIn($)).toBe("water");
  expect(it.deletes).toBe(0);
});

test("change ends the move, the trick and the move of a click, and the new kind stands still", WISP_ON, async ($, on) => {
  const it = await calmWorld($, on, ["terminal"]);
  const still = (name: keyof typeof ELEMENTS) => [POSES.calm[0]!.replace(ELEMENTS.water.tip, ELEMENTS[name].tip), ...POSES.calm.slice(1)];
  for (const [count, name] of [[0, "fire"], [2, "earth"]] as const) {
    await clicks($, it, count);
    await press($);
    await it.clock.advance(FRAME);
    await press($, "change");
    expect(await pose($)).toEqual(still(name));
    await expectNoTimer(it);
  }

  await measure($, 196_000);
  await pose($);
  await press($, "change");
  expect(await pose($)).toEqual(POSES.red);
  await expectNoTimer(it);
  await measure($, 60_000);
  await pose($);
  await it.clock.advance(2000);
  expect(await pose($)).toEqual(still("air"));
});

test("a late press of change while the wisp is annoyed does nothing", WISP_ON, async ($, on) => {
  const it = await calmWorld($, on, ["terminal"]);
  const old = await lateMount($);
  await annoy($, it);
  await old.press({ key: "change" });
  expect(await pose($)).toEqual(SHAKE);
  expect(it.store.has("wisp")).toBe(false);
  await it.clock.advance(2000);
  expect(await kindIn($)).toBe("water");
});

test("a new session has the picked kind while the option has the same value", WISP_ON, async ($, on) => {
  const it = await pickedWorld($, on, { kind: 3, option: 0 });
  for (const surface of SURFACES) {
    expect(await kindIn($, surface)).toBe("air");
  }
  expect(it.store.get("wisp")).toEqual({ kind: 3, option: 0 });
  await press($, "change");
  expect(await kindIn($)).toBe("water");
});

for (const wisp of ["fire", "off"]) {
  test(`with the option ${wisp} a kind that was picked with another one is deleted, and does not come back`, { options: { wisp } }, async ($, on) => {
    const it = await pickedWorld($, on, { kind: 3, option: 0 });
    expect(it.store.has("wisp")).toBe(false);
    expect(it.deletes).toBe(1);
    expect(linesOf(await drawn($, "terminal", WIDE))).toHaveLength(wisp === "off" ? 1 : 3);
    expect(await kindIn($)).toBe(wisp === "off" ? "" : "fire");
  });
}

test("a kind that another session saves with this option between the two reads of the start stays", WISP_ON, async ($, on) => {
  const it = drawWorld(on, [bare]);
  it.store.set("wisp", { kind: 3, option: 1 });
  let looks = 0;
  it.beforeRead = (_, key) => void (key === "wisp" && ++looks === 2 && it.store.set("wisp", { kind: 2, option: 0 }));
  await $.session.start(START);
  expect(await kindIn($)).toBe("earth");
  expect(it.store.get("wisp")).toEqual({ kind: 2, option: 0 });
  expect(it.deletes).toBe(0);
});

const fail = () => {
  throw new Error("the store fails");
};
for (const [name, saved, breakStore] of [
  ["cannot list its keys", { kind: 3, option: 0 }, (it: World) => (it.beforeKeys = fail)],
  ["cannot read the kind", { kind: 3, option: 0 }, (it: World) => (it.beforeRead = (_, key) => void (key === "wisp" && fail()))],
  ["cannot delete an old kind", { kind: 3, option: 1 }, (it: World) => (it.isReadOnly = true)],
  ["cannot be written", undefined, (it: World) => (it.isFull = true)],
  ["holds a wrong kind", { kind: 9, option: 0 }, () => {}],
  ["holds a text", "air", () => {}]
] as [string, unknown, (it: World) => unknown][]) {
  test(`with a store that ${name} the wisp has the kind of the option, and change works`, WISP_ON, async ($, on) => {
    const it = drawWorld(on, [bare]);
    if (saved !== undefined) {
      it.store.set("wisp", saved);
    }
    breakStore(it);
    await $.session.start(START);

    expect(linesOf(await drawn($, "terminal", WIDE))).toHaveLength(3);
    expect(await kindIn($)).toBe("water");
    for (const next of ["fire", "earth"]) {
      await press($, "change");
      expect(await kindIn($)).toBe(next);
      expect(await kindIn($, "desktop")).toBe(next);
    }
    if (!it.isFull) {
      expect(it.store.get("wisp")).toEqual({ kind: 2, option: 0 });
    }
  });
}

test("with a store that cannot be read at all the start fails, and the band has the kind of the option", WISP_ON, async ($, on) => {
  const it = drawWorld(on, [bare]);
  it.store.set("wisp", { kind: 3, option: 0 });
  it.beforeRead = fail;
  await $.session.start(START).catch(() => {});
  it.beforeRead = () => {};
  await measure($, 60_000);
  expect(linesOf(await drawn($, "terminal", WIDE))).toHaveLength(3);
  expect(await kindIn($)).toBe("water");
});

for (const wisp of ["water", "off"]) {
  test(`with ${wisp} the band does not wait for a store that lists its keys late, and the start does`, { options: { wisp } }, async ($, on) => {
    const it = drawWorld(on, [{ ...NOTHING, context: { tokens: 60_000, window: 200_000 } }]);
    it.store.set("limits", record(39, NOW - 1000));
    it.store.set("wisp", { kind: 3, option: 0 });
    const pause = hold();
    it.beforeKeys = pause.wait;
    let isStarted = false;
    const start = $.session.start(START).then(() => (isStarted = true));
    await pause.reached;
    const text = async () => linesOf(await drawn($, "terminal", WIDE)).join("\n");
    await until($, async () => (await text()).includes("39%"));
    expect(await text()).toContain("ctx 60k");
    expect(await kindIn($)).toBe(wisp === "off" ? "" : "water");
    if (wisp === "water") {
      await until($, async () => {
        await press($);
        return (await pose($))[0]!.endsWith(FIRST_MOVE.trimStart());
      });
    }
    expect(isStarted).toBe(false);

    pause.release();
    await start;
    expect(it.store.has("wisp")).toBe(wisp === "water");
    expect(await kindIn($)).toBe(wisp === "off" ? "" : "air");
    // The move of the click had the drawings of the old kind.
    await expectNoTimer(it);
  });
}

test("a spent reading is deleted, and the start ends, when the look for the kind fails", WISP_ON, async ($, on) => {
  const it = drawWorld(on, [bare]);
  const resetsAt = new Date(NOW - HOUR).toISOString();
  it.store.set("limits", { at: NOW - 2 * HOUR, limits: [{ kind: "five_hour", percentUsed: 39, resetsAt }] });
  it.beforeKeys = fail;
  await $.session.start(START);
  expect(it.store.has("limits")).toBe(false);
});

test("a click on change while the start waits for the store wins", WISP_ON, async ($, on) => {
  const it = drawWorld(on, [bare]);
  it.store.set("wisp", { kind: 3, option: 0 });
  const pause = hold();
  it.beforeKeys = pause.wait;
  const start = $.session.start(START);
  await pause.reached;
  // The click cannot save its kind, so the look of the start still finds the old one.
  it.isFull = true;
  await pressChange($);
  pause.release();
  await start;
  expect(await kindIn($)).toBe("fire");
});

test("the start does not delete the kind of a click that comes while it reads an old one", WISP_ON, async ($, on) => {
  const pause = hold();
  let looks = 0;
  on("store.get", { key: "wisp" }, async () => {
    looks += 1;
    if (looks === 2) {
      await pause.wait();
    }
    return { value: { kind: 3, option: 1 } } as never;
  });
  const it = drawWorld(on, [bare]);
  it.store.set("wisp", { kind: 3, option: 1 });
  const start = $.session.start(START);
  await pause.reached;
  await pressChange($);
  pause.release();
  await start;
  expect(await kindIn($)).toBe("fire");
  expect(it.store.get("wisp")).toEqual({ kind: 1, option: 0 });
  expect(it.deletes).toBe(0);
});

test("of two starts only the answer of the store for the last one counts", WISP_ON, async ($, on) => {
  const pause = hold();
  let looks = 0;
  on("store.get", { key: "wisp" }, async () => {
    looks += 1;
    if (looks > 1) {
      return { value: { kind: 2, option: 0 } } as never;
    }
    await pause.wait();
    return { value: { kind: 3, option: 0 } } as never;
  });
  const it = drawWorld(on, [bare]);
  it.store.set("wisp", { kind: 3, option: 0 });
  const first = $.session.start(START);
  await pause.reached;
  await $.session.start(START);
  expect(await kindIn($)).toBe("earth");
  pause.release();
  await first;
  expect(await kindIn($)).toBe("earth");
});

test("a new start keeps a kind that could not be saved", WISP_ON, async ($, on) => {
  const it = await pickedWorld($, on);
  it.isFull = true;
  await press($, "change");
  await $.session.start(START);
  expect(await kindIn($)).toBe("fire");
});

test("a press of change on a card from before the saved kind came does nothing", WISP_ON, async ($, on) => {
  const it = drawWorld(on, [bare]);
  it.store.set("wisp", { kind: 3, option: 0 });
  const pause = hold();
  it.beforeKeys = pause.wait;
  const start = $.session.start(START);
  await pause.reached;
  await until($, async () => (await kindIn($)) === "water");
  const old = await lateMount($);
  pause.release();
  await start;
  expect(await kindIn($)).toBe("air");
  await old.press({ key: "change" });
  expect(await kindIn($)).toBe("air");
  expect(it.store.get("wisp")).toEqual({ kind: 3, option: 0 });
});

test("a clear while the start waits for the store keeps the picked kind", WISP_ON, async ($, on) => {
  const it = drawWorld(on, [bare]);
  it.store.set("wisp", { kind: 3, option: 0 });
  const pause = hold();
  it.beforeKeys = pause.wait;
  const start = $.session.start(START);
  await pause.reached;
  await until($, async () => (await kindIn($)) === "water");
  await $.session.end({ ...END, reason: "clear" } as never);
  pause.release();
  await start;
  // The new conversation has no figures before its first answer, and no band.
  await $.turn.complete(TURN as never);
  expect(await kindIn($)).toBe("air");
});
test("a click that waits for the clock during change does nothing, and the new kind stands still", WISP_ON, async ($, on) => {
  const it = await calmWorld($, on, ["terminal"]);
  const old = await lateMount($);
  const pause = hold();
  it.beforeNow = pause.wait;
  const pressed = old.press({ key: "poke" });
  await pause.reached;
  await press($, "change");
  pause.release();
  await pressed;
  expect(await pose($)).toEqual([POSES.calm[0]!.replace(ELEMENTS.water.tip, ELEMENTS.fire.tip), ...POSES.calm.slice(1)]);
  expect(await kindIn($)).toBe("fire");
  await expectNoTimer(it);
});
