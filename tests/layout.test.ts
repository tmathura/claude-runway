import test from "node:test";
import assert from "node:assert/strict";

import { arrange, describe, placeCard, width } from "../plugins/runway/hooks/lib/layout";
import { EMPTY } from "../plugins/runway/hooks/lib/view";
import type { Part, View } from "../plugins/runway/hooks/lib/view";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const NOW = Date.parse("2026-11-13T10:00:00Z");

const at = (ms: number) => new Date(NOW + ms).toISOString();
const ids = (parts: Part[]) => parts.map((part) => part.id);
const facts = { now: NOW, model: "model-a", isWorking: false, burn: null, isDim: false, drains: [], frame: 0 };

const FULL: View = {
  limits: [
    { kind: "five_hour", percentUsed: 34, resetsAt: at(2.5 * HOUR) },
    { kind: "seven_day", percentUsed: 20, resetsAt: at(5 * DAY) }
  ],
  limitsAt: NOW,
  ownAt: NOW,
  recent: [],
  context: { tokens: 60_000, window: 200_000 },
  history: [60_000],
  pace: [60_000],
  cache: { at: NOW - 8 * MINUTE, read: 9500, written: 300, fresh: 200, model: "model-a" },
  cacheLife: null,
  isCompacted: false,
  usd: 41.07,
  mark: null,
  last: null,
  agents: { running: 2, total: 2 }
};

test("a view with no reading has no part", () => {
  assert.deepEqual(describe(EMPTY, facts), []);
  assert.deepEqual(arrange(describe(EMPTY, facts), 80), []);
});

test("a full view has every part, in the calm order", () => {
  assert.deepEqual(ids(describe(FULL, facts)), ["5h", "7d", "context", "cache", "cost", "agents"]);
});

test("an account with no limits still gets the other parts", () => {
  const view: View = { ...FULL, limits: [] };

  assert.deepEqual(ids(describe(view, facts)), ["context", "cache", "cost", "agents"]);
});

test("an unknown window does not take the place of a known one", () => {
  const view: View = { ...FULL, limits: [{ kind: "spend_limit", percentUsed: 50 }] };

  assert.deepEqual(ids(describe(view, facts)), ["context", "cache", "cost", "agents"]);
});

test("only a 5-hour or a 7-day window marks a subscription", () => {
  const text = (view: View) =>
    describe(view, facts)
      .find((part) => part.id === "cost")
      ?.runs.map((run) => run.text)
      .join("");

  assert.equal(text(FULL), "≈ $41.07");
  assert.equal(text({ ...FULL, limits: [{ kind: "spend_limit", percentUsed: 50 }] }), "$41.07");
  assert.equal(text({ ...FULL, limits: [] }), "$41.07");
});

test("the most urgent part comes first", () => {
  const view: View = {
    ...FULL,
    context: { tokens: 150_000, window: 200_000 },
    cache: { at: NOW - 61 * MINUTE, read: 9500, written: 300, fresh: 200, model: "model-a" }
  };

  assert.deepEqual(ids(arrange(describe(view, facts))), ["cache", "context", "5h", "7d", "cost", "agents"]);
});

test("a narrow row drops whole parts, the least urgent first", () => {
  const parts = describe(FULL, facts);
  const row = arrange(parts, 60);

  assert.ok(width(row) <= 60);
  assert.deepEqual(ids(row), ["5h", "7d", "context"]);
  for (const part of row) {
    assert.deepEqual(part, parts.find((whole) => whole.id === part.id));
  }
});

test("a narrow row keeps an alert and drops the calm parts", () => {
  const view: View = {
    ...FULL,
    cache: { at: NOW - 61 * MINUTE, read: 9500, written: 300, fresh: 200, model: "model-a" }
  };

  assert.deepEqual(ids(arrange(describe(view, facts), 30)), ["cache"]);
});

test("a changed model shows the whole text with the size in one row at 80 columns", () => {
  const view: View = {
    ...FULL,
    context: { tokens: 412_000, window: 1_000_000 },
    history: [412_000],
    pace: [412_000]
  };
  const row = arrange(describe(view, { ...facts, model: "model-b" }), 80);

  assert.ok(width(row) <= 80);
  assert.deepEqual(row.filter((part) => part.tone !== "calm"), [
    { id: "cache", tone: "warn", runs: [{ text: "cache: model changed · 412k to rewrite", style: "warn" }] }
  ]);
});

test("a row too narrow for any part is empty", () => {
  assert.deepEqual(arrange(describe(FULL, facts), 5), []);
});

test("a row with no width given keeps every part", () => {
  assert.equal(arrange(describe(FULL, facts)).length, 6);
  assert.equal(arrange(describe(FULL, facts), Number.NaN).length, 6);
});

const FIGURE = " ~70% at reset";
const withoutFigure = (parts: Part[]) => parts.map(({ id, tone, runs }): Part => ({ id, tone, runs }));
const hasFigure = (parts: Part[]) => parts.some((part) => part.runs.some((run) => run.text === FIGURE));

test("the share at the reset takes only room that is left, at every width", () => {
  const cold: View = {
    ...FULL,
    cache: { at: NOW - 61 * MINUTE, read: 9500, written: 300, fresh: 200, model: "model-a" }
  };

  for (const view of [FULL, cold]) {
    const parts = describe(view, facts);
    for (let columns = 1; columns <= 200; columns += 1) {
      const row = arrange(parts, columns);
      const plain = arrange(withoutFigure(parts), columns);
      const isShown = ids(plain).includes("7d") && width(plain) + FIGURE.length <= columns;

      assert.deepEqual(ids(row), ids(plain));
      assert.ok(width(row) <= columns);
      assert.equal(hasFigure(row), isShown, `${columns} columns`);
      if (!isShown) {
        assert.deepEqual(withoutFigure(row), plain);
      }
    }
  }
});

test("the share at the reset shows at the end of its part from the width where it fits", () => {
  const parts = describe(FULL, facts);
  const fits = width(parts) + FIGURE.length;

  assert.deepEqual(arrange(parts, fits)[1]?.runs.at(-1), { text: FIGURE, style: "dim" });
  assert.equal(width(arrange(parts, fits)), fits);
  assert.deepEqual(arrange(parts, fits - 1), parts);
});

test("the share at the reset shows in the room of a part that went", () => {
  const parts = describe(FULL, facts);
  const row = arrange(parts, width(parts) - 1);

  assert.deepEqual(ids(row), ["5h", "7d", "context", "cache", "cost"]);
  assert.ok(hasFigure(row));
});

test("the share at the reset shows with no width given", () => {
  assert.ok(hasFigure(arrange(describe(FULL, facts))));
  assert.ok(hasFigure(arrange(describe(FULL, facts), Number.NaN)));
});

const HINT = " · new task? /clear";
const COLD: View = {
  ...FULL,
  context: { tokens: 289_000, window: 1_000_000 },
  history: [289_000],
  pace: [289_000],
  cache: { at: NOW - 61 * MINUTE, read: 9500, written: 300, fresh: 200, model: "model-a" }
};
const hasHint = (parts: Part[]) => parts.some((part) => part.runs.some((run) => run.text === HINT));
// The row as it is when the cache part has no hint to give.
const withoutHint = (parts: Part[]) =>
  parts.map((part): Part => {
    const { id, tone, runs } = part;
    return id === "cache" ? { id, tone, runs: runs.filter((run) => run.text !== HINT) } : part;
  });

test("the hint of a cold cache takes only room that is left, at every width", () => {
  const parts = describe(COLD, facts);

  for (let columns = 1; columns <= 200; columns += 1) {
    const row = arrange(parts, columns);
    const plain = arrange(withoutHint(parts), columns);
    const isShown = ids(plain).includes("cache") && width(plain) + HINT.length <= columns;

    assert.ok(width(row) <= columns);
    assert.equal(hasHint(row), isShown, `${columns} columns`);
    assert.deepEqual(withoutHint(row), plain);
  }
});

test("the hint shows at the end of its part from the width where it fits", () => {
  const parts = describe(COLD, facts);
  const fits = width(parts) + FIGURE.length + HINT.length;
  const row = arrange(parts, fits);

  assert.equal(row[0]?.id, "cache");
  assert.deepEqual(row[0]?.runs.at(-1), { text: HINT, style: "dim" });
  assert.equal(width(row), fits);
  assert.ok(!hasHint(arrange(parts, fits - 1)));
});

test("with room for one extra text only, the share at the reset shows and the hint does not", () => {
  const parts = describe(COLD, facts);

  for (const extra of [FIGURE, HINT]) {
    const row = arrange(parts, width(parts) + extra.length);

    assert.ok(hasFigure(row));
    assert.ok(!hasHint(row));
  }
});

test("a short extra text shows when the one before it has no room", () => {
  const parts: Part[] = [
    { id: "7d", tone: "calm", runs: [{ text: "ab", style: "plain" }], extra: { text: " long", style: "dim" } },
    { id: "cache", tone: "calm", runs: [{ text: "cd", style: "plain" }], extra: { text: " s", style: "dim" } }
  ];
  const texts = (columns: number) => arrange(parts, columns).map((part) => part.runs.map((run) => run.text).join(""));

  assert.deepEqual(texts(8), ["ab", "cd"]);
  assert.deepEqual(texts(9), ["ab", "cd s"]);
  assert.deepEqual(texts(12), ["ab long", "cd"]);
  assert.deepEqual(texts(14), ["ab long", "cd s"]);
});

test("the width counts the separators between the parts", () => {
  const parts: Part[] = [
    { id: "5h", tone: "calm", runs: [{ text: "ab", style: "plain" }] },
    { id: "7d", tone: "calm", runs: [{ text: "c", style: "plain" }, { text: "≈▰", style: "dim" }] }
  ];

  assert.equal(width(parts), 8);
  assert.equal(width([]), 0);
});

test("the recent pace of the 5-hour limit shows in one row at 80 columns", () => {
  const resetsAt = at(4 * HOUR + 32 * MINUTE);
  const view: View = {
    ...FULL,
    limits: [{ kind: "five_hour", percentUsed: 41, resetsAt }, ...FULL.limits.slice(1)],
    recent: [
      { at: NOW - 15 * MINUTE, percentUsed: 35, resetsAt },
      { at: NOW, percentUsed: 41, resetsAt }
    ]
  };
  const row = arrange(describe(view, facts), 80);

  assert.ok(width(row) <= 80);
  assert.equal(row[0]?.id, "5h");
  assert.equal(row[0]?.runs.at(-1)?.text, " ends in 2h27m");
});

test("the 7-day part does not use the 5-hour readings", () => {
  // The two windows end together here, so only the kind of the limit keeps the readings out.
  const resetsAt = at(4 * HOUR);
  const limits = ["five_hour", "seven_day"].map((kind) => ({ kind, percentUsed: 41, resetsAt }));
  const recent = [
    { at: NOW - 15 * MINUTE, percentUsed: 20, resetsAt },
    { at: NOW, percentUsed: 41, resetsAt }
  ];
  const parts = (view: View) => describe(view, facts).slice(0, 2);
  const [before, after] = [parts({ ...FULL, limits }), parts({ ...FULL, limits, recent })];

  assert.notDeepEqual(after[0], before[0]);
  assert.deepEqual(after[1], before[1]);
});

test("a burn shows in the 5-hour part only, and the band stays as wide", () => {
  const limits = FULL.limits.map((limit) => ({ ...limit, percentUsed: 34 }));
  const parts = describe({ ...FULL, limits }, facts);
  const burnt = describe({ ...FULL, limits }, { ...facts, burn: { from: 9, to: 34, frames: 6, frame: 2 } });

  assert.notDeepEqual(burnt[0], parts[0]);
  assert.deepEqual(burnt.slice(1), parts.slice(1));
  assert.equal(width(burnt), width(parts));
});

test("a dim step shows in the 5-hour part only, and the band keeps its order and its width", () => {
  const resetsAt = at(2.5 * HOUR);
  const view: View = {
    ...FULL,
    limits: [
      { kind: "seven_day", percentUsed: 90, resetsAt: at(5 * DAY) },
      { kind: "five_hour", percentUsed: 85, resetsAt }
    ],
    recent: [
      { at: NOW - 15 * MINUTE, percentUsed: 70, resetsAt },
      { at: NOW, percentUsed: 85, resetsAt }
    ]
  };
  const still = arrange(describe(view, facts));
  const dim = arrange(describe(view, { ...facts, isDim: true }));

  assert.deepEqual(still.slice(0, 2).map((part) => [part.id, part.tone]), [["5h", "alert"], ["7d", "alert"]]);
  assert.match(still[1]?.runs.at(-1)?.text ?? "", /ends in/);
  assert.equal(dim[0]?.runs.at(-1)?.style, "dim");
  assert.deepEqual(dim.slice(1), still.slice(1));
  assert.deepEqual(ids(dim), ids(still));
  assert.equal(width(dim), width(still));
});

test("each bar empties by one cell for each frame, and the shorter one is still first", () => {
  const drains = [
    { kind: "five_hour", to: 34, cells: 7 },
    { kind: "seven_day", to: 20, cells: 4 }
  ];
  const still = describe(FULL, facts);
  const filled = (parts: Part[]) =>
    parts.slice(0, 2).map((part) => part.runs.map((run) => run.text).join("").replace(/[^▰]/g, "").length);
  const words = (parts: Part[]) =>
    parts.map((part) => part.runs.map((run) => run.text).join("").replace(/[▰▱]/g, "-"));

  for (const [frame, cells] of [[7, 4], [6, 3], [5, 2], [4, 2], [3, 2]].entries()) {
    const parts = describe(FULL, { ...facts, drains, frame });
    assert.deepEqual(filled(parts), cells);
    assert.deepEqual(words(parts), words(still));
    assert.deepEqual(parts.slice(2), still.slice(2));
  }
  assert.deepEqual(describe(FULL, { ...facts, drains, frame: 4 }), still);
});

test("a bar does not empty for another share than the one that shows", () => {
  const drains = [{ kind: "five_hour", to: 35, cells: 7 }];

  assert.deepEqual(describe(FULL, { ...facts, drains }), describe(FULL, facts));
});

test("the details change neither the width nor the row, at every width", () => {
  const parts = describe({ ...COLD, last: { usd: 0.58, fiveHourPoints: 1.5 } }, facts);
  const bare = (list: Part[]) => list.map(({ details, ...part }): Part => part);
  assert.deepEqual(ids(parts.filter((part) => part.details)), ["5h", "7d", "cache", "cost"]);

  for (let columns = 1; columns <= 200; columns += 1) {
    const row = arrange(parts, columns);
    assert.deepEqual(bare(row), arrange(bare(parts), columns));
    assert.equal(width(row), width(bare(row)));
  }
});

test("a card is as wide as its longest line and stays inside the band", async (t) => {
  const part = (id: Part["id"], text: string, ...details: string[]): Part => ({ id, tone: "calm", runs: [{ text, style: "plain" }], details });
  // The second part starts at column 7: four characters and the separator.
  const row = [part("5h", "≈▰▱a", "12345", "≈▰▱"), part("cost", "bc", "1", "1234567890")];
  const cases: [string, number, number | undefined, { width: number; left: number }][] = [
    ["the first part", 0, 40, { width: 5, left: 0 }],
    ["a part with room to its right", 1, 40, { width: 10, left: 0 }],
    ["a card that ends at the right edge", 1, 17, { width: 10, left: 0 }],
    ["a card that would pass the right edge", 1, 16, { width: 10, left: -1 }],
    ["a card as wide as the band", 1, 10, { width: 10, left: -7 }],
    ["a line longer than the band", 1, 9, { width: 9, left: -7 }],
    ["a line longer than the band, at the first part", 0, 4, { width: 4, left: 0 }],
    ["no width given", 1, undefined, { width: 10, left: 0 }],
    ["a width that is not a number", 1, Number.NaN, { width: 10, left: 0 }]
  ];

  for (const [name, index, columns, place] of cases) {
    await t.test(name, () => assert.deepEqual(placeCard(row, index, columns), place));
  }
});
