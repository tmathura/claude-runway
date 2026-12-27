import test from "node:test";
import assert from "node:assert/strict";

import { drainsOf, isReached, limitEnd, limitPart, pulseSteps } from "../plugins/runway/hooks/lib/limits";
import type { Limit, Part, ShareReading } from "../plugins/runway/hooks/lib/view";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const NOW = Date.parse("2026-11-13T10:00:00Z");

const at = (ms: number) => new Date(NOW + ms).toISOString();
const text = (part: Part | null) => part?.runs.map((run) => run.text).join("");

test("a limit under its pace is calm and has no forecast", () => {
  const part = limitPart({ kind: "five_hour", percentUsed: 34, resetsAt: at(2.5 * HOUR) }, [], NOW);

  assert.equal(part?.id, "5h");
  assert.equal(part?.tone, "calm");
  assert.equal(text(part), "5h ▰▰▰▱▱▱▱▱ 34% 2h30m");
});

test("the bar marks the time that passed unused", () => {
  const part = limitPart({ kind: "five_hour", percentUsed: 34, resetsAt: at(2.5 * HOUR) }, [], NOW);

  assert.deepEqual(part?.runs.slice(1, 3), [
    { text: "▰▰▰▱", style: "good" },
    { text: "▱▱▱▱", style: "dim" }
  ]);
});

test("a limit ahead of its pace warns and says when it ends", () => {
  const part = limitPart({ kind: "five_hour", percentUsed: 60, resetsAt: at(4 * HOUR) }, [], NOW);

  assert.equal(part?.tone, "warn");
  assert.equal(text(part), "5h ▰▰▰▰▰▱▱▱ 60% 4h ends in 40m");
  assert.deepEqual(part?.runs.slice(1, 4), [
    { text: "▰▰", style: "plain" },
    { text: "▰▰▰", style: "warn" },
    { text: "▱▱▱", style: "dim" }
  ]);
});

test("a 5-hour limit that ends within 30 minutes is an alert", () => {
  const part = limitPart({ kind: "five_hour", percentUsed: 80, resetsAt: at(4 * HOUR) }, [], NOW);

  assert.equal(part?.tone, "alert");
  assert.match(text(part) ?? "", /ends in 15m$/);
});

test("a 7-day limit ahead of its pace warns until one day is left", () => {
  const part = limitPart({ kind: "seven_day", percentUsed: 50, resetsAt: at(5 * DAY) }, [], NOW);

  assert.equal(part?.id, "7d");
  assert.equal(part?.tone, "warn");
  assert.equal(text(part), "7d ▰▰▰▰▱▱▱▱ 50% 5d ends in 2d");
});

test("the 7-day forecast waits for a full day and 15% used, unless the limit ends within 24 hours", async (t) => {
  const TENTH = 16 * HOUR + 48 * MINUTE;
  // At 43.75% used, this pace ends the limit in exactly 24 hours.
  const DAY_LEFT = 18 * HOUR + 40 * MINUTE;
  const cases: [string, number, number, string, string | null][] = [
    ["a busy first day", 17 * HOUR, 11, "calm", null],
    ["a first day that ends the limit in 24h28m", 17 * HOUR, 41, "calm", null],
    ["a first day that ends the limit in 17 hours", 17 * HOUR, 50, "alert", "17h"],
    ["30% just before a full day", DAY - 1, 30, "calm", null],
    ["30% at a full day", DAY, 30, "warn", "2d8h"],
    ["14.9% at a full day", DAY, 14.9, "calm", null],
    ["15% at a full day", DAY, 15, "warn", "5d16h"],
    ["15% after two days, with an end after the reset", 2 * DAY, 15, "calm", null],
    ["an end in 24 hours", DAY_LEFT, 43.75, "alert", "1d"],
    ["an end just after 24 hours", DAY_LEFT + 1, 43.75, "calm", null],
    ["50% just before one tenth of the window", TENTH - 1, 50, "calm", null],
    ["50% at one tenth of the window", TENTH, 50, "alert", "16h48m"],
    ["90% before one tenth of the window", 10 * HOUR, 90, "warn", null],
    ["90% on the first day", 17 * HOUR, 90, "alert", "1h53m"],
    ["100% on the first day", 17 * HOUR, 100, "alert", null]
  ];

  for (const [name, passed, percentUsed, tone, end] of cases) {
    await t.test(name, () => {
      const part = limitPart({ kind: "seven_day", percentUsed, resetsAt: at(7 * DAY - passed) }, [], NOW);

      assert.equal(part?.tone, tone);
      assert.equal(text(part)?.split(" ends in ")[1] ?? null, end);
      assert.equal(text(part)?.includes("reached"), percentUsed === 100);
    });
  }
});

test("the 7-day part says which share the average pace reaches at the reset", async (t) => {
  const cases: [string, number, number, string, string | null][] = [
    ["half of the week with 30% used", 3.5 * DAY, 30, "calm", "~60% at reset"],
    ["14.9% used", 3 * DAY, 14.9, "calm", null],
    ["15% used", 3 * DAY, 15, "calm", "~35% at reset"],
    ["15% just before a full day", DAY - 1, 15, "calm", null],
    ["15% at a full day, which ends before the reset", DAY, 15, "warn", null],
    ["a pace over 100% before the start", DAY - 1, 30, "calm", null],
    ["a pace over 100%", 3.5 * DAY, 60, "warn", null],
    ["a share just under 100%", 3.5 * DAY, 49.9, "calm", "~99% at reset"],
    ["90% used with an end after the reset", 6.5 * DAY, 90, "warn", "~97% at reset"],
    ["a limit that is reached", 6.5 * DAY, 100, "alert", null]
  ];

  for (const [name, passed, percentUsed, tone, figure] of cases) {
    await t.test(name, () => {
      const part = limitPart({ kind: "seven_day", percentUsed, resetsAt: at(7 * DAY - passed) }, [], NOW);

      assert.equal(part?.tone, tone);
      assert.deepEqual(part?.extra, figure === null ? undefined : { text: ` ${figure}`, style: "dim" });
      assert.doesNotMatch(text(part) ?? "", /at reset/);
    });
  }
});

test("a limit with no reset time and the 5-hour limit have no share at the reset", () => {
  assert.equal(limitPart({ kind: "seven_day", percentUsed: 30 }, [], NOW)?.extra, undefined);
  assert.equal(limitPart({ kind: "five_hour", percentUsed: 30, resetsAt: at(2.5 * HOUR) }, [], NOW)?.extra, undefined);
});

test("the share at the reset and the end never show together", () => {
  for (let passed = 0; passed < 7 * DAY; passed += HOUR) {
    for (let percentUsed = 0; percentUsed <= 100; percentUsed += 1) {
      const part = limitPart({ kind: "seven_day", percentUsed, resetsAt: at(7 * DAY - passed) }, [], NOW);
      assert.ok(!part?.extra || !text(part)?.includes("ends in"), `${percentUsed}% after ${passed / HOUR}h`);
    }
  }
});

test("a limit that is reached says so and when it resets", () => {
  const part = limitPart({ kind: "five_hour", percentUsed: 100, resetsAt: at(40 * MINUTE) }, [], NOW);

  assert.equal(part?.tone, "alert");
  assert.equal(text(part), "5h ▰▰▰▰▰▰▰▰ 100% reached · resets in 40m");
});

test("a share over 100 is drawn as reached", () => {
  const part = limitPart({ kind: "five_hour", percentUsed: 140, resetsAt: at(40 * MINUTE) }, [], NOW);

  assert.match(text(part) ?? "", / 100% reached/);
});

test("a share just under 100 is not drawn as 100", () => {
  const part = limitPart({ kind: "five_hour", percentUsed: 99.6, resetsAt: at(40 * MINUTE) }, [], NOW);

  assert.match(text(part) ?? "", / 99% /);
});

test("a high share early in the window warns without a forecast", () => {
  const part = limitPart({ kind: "five_hour", percentUsed: 95, resetsAt: at(4.75 * HOUR) }, [], NOW);

  assert.equal(part?.tone, "warn");
  assert.doesNotMatch(text(part) ?? "", /ends in/);
});

test("a limit with no reset time shows its share only", () => {
  const part = limitPart({ kind: "five_hour", percentUsed: 34 }, [], NOW);

  assert.equal(part?.tone, "calm");
  assert.equal(text(part), "5h ▰▰▰▱▱▱▱▱ 34%");
});

test("a share of zero draws an empty bar", () => {
  const part = limitPart({ kind: "five_hour", percentUsed: 0, resetsAt: at(2.5 * HOUR) }, [], NOW);

  assert.equal(text(part), "5h ▱▱▱▱▱▱▱▱ 0% 2h30m");
});

test("a reading with no part to draw", async (t) => {
  await t.test("its reset time has passed", () => {
    assert.equal(limitPart({ kind: "five_hour", percentUsed: 34, resetsAt: at(-MINUTE) }, [], NOW), null);
  });
  await t.test("its window is not known", () => {
    assert.equal(limitPart({ kind: "spend_limit", percentUsed: 34 }, [], NOW), null);
    assert.equal(limitPart({ kind: "constructor", percentUsed: 34 }, [], NOW), null);
  });
  await t.test("its share is not a number", () => {
    assert.equal(limitPart({ kind: "five_hour", percentUsed: Number.NaN }, [], NOW), null);
  });
  await t.test("its share is negative", () => {
    assert.equal(limitPart({ kind: "five_hour", percentUsed: -3 }, [], NOW), null);
  });
});

test("a reset time that is not a date is read as no reset time", () => {
  const part = limitPart({ kind: "five_hour", percentUsed: 34, resetsAt: "soon" }, [], NOW);

  assert.equal(text(part), "5h ▰▰▰▱▱▱▱▱ 34%");
});

const reading = (ago: number, percentUsed: number, resetsAt: string): ShareReading => ({ at: NOW - ago, percentUsed, resetsAt });
const fiveHour = (percentUsed: number, left: number): Limit => ({ kind: "five_hour", percentUsed, resetsAt: at(left) });

const EARLY = 4 * HOUR + 32 * MINUTE;
const BURST = [reading(15 * MINUTE, 35, at(EARLY)), reading(0, 41, at(EARLY))];

test("a burst early in the window warns and says when the limit ends", () => {
  const part = limitPart(fiveHour(41, EARLY), BURST, NOW);

  assert.equal(part?.tone, "warn");
  assert.equal(text(part), "5h ▰▰▰▱▱▱▱▱ 41% 4h32m ends in 2h27m");
  assert.deepEqual(part?.runs.at(-1), { text: " ends in 2h27m", style: "warn" });
  assert.deepEqual(limitEnd(fiveHour(41, EARLY), BURST, NOW), { endsIn: 147.5 * MINUTE, isRecent: true, isAlert: false });
});

test("a burst shows its end although the average pace does not reach the limit", () => {
  const limit = fiveHour(47, 2.5 * HOUR);
  const recent = [reading(15 * MINUTE, 35, at(2.5 * HOUR)), reading(0, 47, at(2.5 * HOUR))];

  assert.equal(limitEnd(limit, [], NOW), null);
  assert.match(text(limitPart(limit, recent, NOW)) ?? "", / ends in 1h6m$/);
});

test("a recent pace that ends the limit within 30 minutes is an alert", () => {
  const limit = fiveHour(70, 2 * HOUR);
  const recent = [reading(15 * MINUTE, 55, at(2 * HOUR)), reading(0, 70, at(2 * HOUR))];
  const part = limitPart(limit, recent, NOW);

  assert.equal(part?.tone, "alert");
  assert.deepEqual(part?.runs.at(-1), { text: " ends in 30m", style: "alert" });
  assert.deepEqual(limitEnd(limit, recent, NOW), { endsIn: 30 * MINUTE, isRecent: true, isAlert: true });
});

test("the shown end is the sooner one of the two paces", () => {
  // The average pace alone ends this limit in 40 minutes.
  const limit = fiveHour(60, 4 * HOUR);
  const fast = [reading(15 * MINUTE, 40, at(4 * HOUR)), reading(0, 60, at(4 * HOUR))];
  const slow = [reading(15 * MINUTE, 55, at(4 * HOUR)), reading(0, 60, at(4 * HOUR))];

  assert.deepEqual(limitEnd(limit, fast, NOW), { endsIn: 30 * MINUTE, isRecent: true, isAlert: true });
  assert.deepEqual(limitEnd(limit, slow, NOW), { endsIn: 40 * MINUTE, isRecent: false, isAlert: false });
  assert.equal(text(limitPart(limit, slow, NOW))?.match(/ends in/g)?.length, 1);
});

// The average pace gives no end here, so each end comes from the readings.
const HALF = 2.5 * HOUR;

test("the recent pace fades while no reading comes, and stops after the span", () => {
  const limit = fiveHour(47, HALF);
  const recent = [reading(15 * MINUTE, 35, at(HALF)), reading(0, 47, at(HALF))];

  assert.equal(limitEnd(limit, recent, NOW)?.endsIn, 66.25 * MINUTE);
  assert.equal(limitEnd(limit, recent, NOW + 15 * MINUTE)?.endsIn, 132.5 * MINUTE);
  assert.equal(limitEnd(limit, recent, NOW + 15 * MINUTE + 1), null);
});

test("two readings give a pace from 2 minutes apart", () => {
  const limit = fiveHour(41, HALF);
  const pair = (gap: number) => [reading(gap, 35, at(HALF)), reading(0, 41, at(HALF))];

  assert.equal(limitEnd(limit, pair(2 * MINUTE), NOW)?.isRecent, true);
  assert.equal(limitEnd(limit, pair(2 * MINUTE - 1), NOW), null);
  // The time since the newest reading does not make up for a small gap.
  assert.equal(limitEnd(limit, pair(MINUTE), NOW + 5 * MINUTE), null);
});

test("reset times less than a minute apart are one window", () => {
  assert.equal(limitEnd(fiveHour(41, EARLY + MINUTE - 1), BURST, NOW)?.isRecent, true);
  assert.equal(limitEnd(fiveHour(41, EARLY + MINUTE), BURST, NOW), null);
});

test("readings that give no recent pace", async (t) => {
  const limit = fiveHour(41, EARLY);
  const cases: [string, Limit, ShareReading[]][] = [
    ["none", limit, []],
    ["one only", limit, BURST.slice(1)],
    ["a rise too slow to reach the limit before the reset", limit, [reading(15 * MINUTE, 40, at(EARLY)), reading(0, 41, at(EARLY))]],
    ["no rise", limit, [reading(15 * MINUTE, 41, at(EARLY)), reading(0, 41, at(EARLY))]],
    ["the newest one is later than now", limit, [reading(10 * MINUTE, 35, at(EARLY)), reading(-1, 41, at(EARLY))]],
    ["the shown limit is of another window", fiveHour(41, 4.75 * HOUR), BURST],
    ["the shown limit has a lower share", fiveHour(40, EARLY), BURST],
    ["the shown limit has no reset time", { kind: "five_hour", percentUsed: 41 }, BURST]
  ];

  for (const [name, shown, recent] of cases) {
    await t.test(name, () => {
      assert.equal(limitEnd(shown, recent, NOW), null);
      assert.deepEqual(limitPart(shown, recent, NOW), limitPart(shown, [], NOW));
    });
  }
});

test("a limit that is reached has no end, also after a burst", () => {
  const limit = fiveHour(100, 40 * MINUTE);
  const recent = [reading(15 * MINUTE, 80, at(40 * MINUTE)), reading(0, 100, at(40 * MINUTE))];

  assert.equal(limitEnd(limit, recent, NOW), null);
  assert.equal(text(limitPart(limit, recent, NOW)), "5h ▰▰▰▰▰▰▰▰ 100% reached · resets in 40m");
});

test("a reading with no part has no end", () => {
  assert.equal(limitEnd(fiveHour(41, -MINUTE), BURST, NOW), null);
});

test("a calm limit has a coloured label and a green bar", () => {
  const seven = { kind: "seven_day", percentUsed: 12, resetsAt: at(5 * DAY) };

  assert.deepEqual(limitPart(fiveHour(34, HALF), [], NOW)?.runs, [
    { text: "5h ", style: "label" },
    { text: "▰▰▰▱", style: "good" },
    { text: "▱▱▱▱", style: "dim" },
    { text: " 34%", style: "plain" },
    { text: " 2h30m", style: "dim" }
  ]);
  assert.deepEqual(limitPart(seven, [], NOW)?.runs[0], { text: "7d ", style: "label" });
});

test("a calm limit ahead of the clock has no yellow cell", () => {
  const part = limitPart(fiveHour(41, 4.75 * HOUR), [], NOW);

  assert.equal(part?.tone, "calm");
  assert.deepEqual(part?.runs.slice(1, 3), [
    { text: "▰▰▰", style: "good" },
    { text: "▱▱▱▱▱", style: "dim" }
  ]);
});

test("a calm limit with no reset time has a green bar", () => {
  assert.deepEqual(limitPart({ kind: "five_hour", percentUsed: 34 }, [], NOW)?.runs[1], { text: "▰▰▰", style: "good" });
});

test("a limit that warns or alerts colours only its label anew", () => {
  assert.deepEqual(limitPart(fiveHour(60, 4 * HOUR), [], NOW)?.runs, [
    { text: "5h ", style: "label" },
    { text: "▰▰", style: "plain" },
    { text: "▰▰▰", style: "warn" },
    { text: "▱▱▱", style: "dim" },
    { text: " 60%", style: "warn" },
    { text: " 4h", style: "dim" },
    { text: " ends in 40m", style: "warn" }
  ]);
  assert.deepEqual(limitPart(fiveHour(80, 4 * HOUR), [], NOW)?.runs, [
    { text: "5h ", style: "label" },
    { text: "▰▰", style: "plain" },
    { text: "▰▰▰▰", style: "alert" },
    { text: "▱▱", style: "dim" },
    { text: " 80%", style: "alert" },
    { text: " 4h", style: "dim" },
    { text: " ends in 15m", style: "alert" }
  ]);
});

const burning = (from: number, to: number) => ({ from, to, frames: 6, frame: 2 });

test("a burn changes only the text of the 5-hour share", () => {
  const limit = fiveHour(41, HALF);
  const still = limitPart(limit, [], NOW);
  const part = limitPart(limit, [], NOW, burning(38, 41));

  assert.equal(text(still), "5h ▰▰▰▱▱▱▱▱ 41% 2h30m");
  assert.equal(text(part), "5h ▰▰▰▱▱▱▱▱ ▒▓▒ 2h30m");
  assert.equal(part?.tone, still?.tone);
  assert.deepEqual(part?.runs.slice(0, 3), still?.runs.slice(0, 3));
  assert.deepEqual(part?.runs.at(-1), still?.runs.at(-1));
});

test("a burn to a used-up limit says from its first frame that it is reached", () => {
  const part = limitPart(fiveHour(100, 40 * MINUTE), [], NOW, { ...burning(97, 100), frame: 0 });

  assert.equal(text(part), "5h ▰▰▰▰▰▰▰▰  97% reached · resets in 40m");
});

test("a burn does not show for another share or for the 7-day limit", () => {
  const week = { kind: "seven_day", percentUsed: 41, resetsAt: at(3 * DAY) };

  for (const limit of [fiveHour(42, HALF), fiveHour(41.2, HALF), week]) {
    assert.deepEqual(limitPart(limit, [], NOW, burning(38, 41)), limitPart(limit, [], NOW));
  }
});

const HIGH = [reading(15 * MINUTE, 70, at(HALF)), reading(0, 85, at(HALF))];

test("a high recent pace pulses until its newest reading is 2 minutes old", () => {
  const limits = [fiveHour(85, HALF)];

  assert.equal(pulseSteps(limits, HIGH, NOW), 80);
  assert.equal(pulseSteps(limits, HIGH, NOW + MINUTE), 40);
  assert.equal(pulseSteps(limits, HIGH, NOW + 2 * MINUTE - 1), 1);
  assert.equal(pulseSteps(limits, HIGH, NOW + 2 * MINUTE), 0);
});

test("a pace that gets normal as time passes has fewer steps", () => {
  // The end is 30 minutes away one minute from now, and further away after that.
  const recent = [reading(15 * MINUTE, 54, at(HALF)), reading(0, 70, at(HALF))];

  assert.equal(pulseSteps([fiveHour(70, HALF)], recent, NOW), 41);
});

test("a pace that is not high has no steps", async (t) => {
  const pair = (from: number, to: number, left: number) => [reading(15 * MINUTE, from, at(left)), reading(0, to, at(left))];
  const cases: [string, Limit[], ShareReading[]][] = [
    ["an end from the average pace", [fiveHour(80, 4 * HOUR)], pair(75, 80, 4 * HOUR)],
    ["an end in the warning range", [fiveHour(47, HALF)], pair(35, 47, HALF)],
    ["no end", [fiveHour(41, HALF)], pair(40, 41, HALF)],
    ["a limit that is reached", [fiveHour(100, HALF)], pair(80, 100, HALF)],
    ["an older, lower share", [fiveHour(84, HALF)], HIGH],
    ["no readings", [fiveHour(85, HALF)], []],
    ["no 5-hour limit", [{ kind: "seven_day", percentUsed: 85, resetsAt: at(HALF) }], HIGH],
    ["no limits", [], HIGH]
  ];

  for (const [name, limits, recent] of cases) {
    await t.test(name, () => assert.equal(pulseSteps(limits, recent, NOW), 0));
  }
});

test("a dim step changes only the style of the end", () => {
  const still = limitPart(fiveHour(85, HALF), HIGH, NOW);
  const part = limitPart(fiveHour(85, HALF), HIGH, NOW, null, true);

  assert.deepEqual(still?.runs.at(-1), { text: " ends in 15m", style: "alert" });
  assert.deepEqual(part?.runs.at(-1), { text: " ends in 15m", style: "dim" });
  assert.deepEqual(part?.runs.slice(0, -1), still?.runs.slice(0, -1));
  assert.equal(part?.tone, "alert");
});

test("an end that is not from a high recent pace has no dim step", () => {
  // The last one was high at its reading, and got normal before the next step.
  const faded = [reading(17 * MINUTE, 54, at(HALF)), reading(2 * MINUTE, 70, at(HALF))];
  const cases: [Limit, ShareReading[]][] = [
    [fiveHour(80, 4 * HOUR), []],
    [fiveHour(41, EARLY), BURST],
    [fiveHour(70, HALF), faded]
  ];

  for (const [limit, recent] of cases) {
    const still = limitPart(limit, recent, NOW);
    assert.match(text(still) ?? "", / ends in /);
    assert.deepEqual(limitPart(limit, recent, NOW, null, true), still);
  }
});

test("a window that started again empties from its old cells", () => {
  const week = (percentUsed: number, left: number): Limit => ({ kind: "seven_day", percentUsed, resetsAt: at(left) });
  const before = [fiveHour(80, MINUTE), week(40, HOUR)];

  assert.deepEqual(drainsOf(before, [fiveHour(4, 5 * HOUR), week(40, HOUR)]), [{ kind: "five_hour", to: 4, cells: 6 }]);
  assert.deepEqual(drainsOf(before, [fiveHour(80, MINUTE), week(1, 7 * DAY)]), [{ kind: "seven_day", to: 1, cells: 3 }]);
  assert.deepEqual(drainsOf(before, [fiveHour(4, 5 * HOUR), week(1, 7 * DAY)]), [
    { kind: "five_hour", to: 4, cells: 6 },
    { kind: "seven_day", to: 1, cells: 3 }
  ]);
  assert.deepEqual(drainsOf([fiveHour(140, MINUTE)], [fiveHour(0, 5 * HOUR)]), [{ kind: "five_hour", to: 0, cells: 8 }]);
  // The old window can be over already.
  assert.deepEqual(drainsOf([fiveHour(80, -HOUR)], [fiveHour(4, 4 * HOUR)]), [{ kind: "five_hour", to: 4, cells: 6 }]);
});

test("a reset time counts as later from one minute on", () => {
  const drains = (later: number) => drainsOf([fiveHour(80, HOUR)], [fiveHour(4, HOUR + later)]);

  assert.deepEqual(drains(0), []);
  assert.deepEqual(drains(59_000), []);
  assert.equal(drains(MINUTE).length, 1);
  assert.deepEqual(drains(-MINUTE), []);
});

test("a reading that empties no bar", async (t) => {
  const next = fiveHour(4, 5 * HOUR);
  const cases: [string, Limit[], Limit[]][] = [
    ["a higher share", [fiveHour(3, HOUR)], [fiveHour(40, 5 * HOUR)]],
    ["as many cells", [fiveHour(10, HOUR)], [next]],
    ["no reset time before", [{ kind: "five_hour", percentUsed: 80 }], [next]],
    ["no reset time after", [fiveHour(80, HOUR)], [{ kind: "five_hour", percentUsed: 4 }]],
    ["a reset time that is not a date", [fiveHour(80, HOUR)], [{ ...next, resetsAt: "soon" }]],
    ["no reading before", [], [next]],
    ["no reading after", [fiveHour(80, HOUR)], []],
    ["a window that has no part", [{ ...fiveHour(80, HOUR), kind: "spend_limit" }], [{ ...next, kind: "spend_limit" }]]
  ];

  for (const [name, before, after] of cases) {
    await t.test(name, () => assert.deepEqual(drainsOf(before, after), []));
  }
});

test("a bar that empties changes only its cells, and never has fewer than the still bar", () => {
  const limit = fiveHour(4, 5 * HOUR);
  const still = limitPart(limit, [], NOW);
  assert.equal(text(still), "5h ▰▱▱▱▱▱▱▱ 4% 5h");

  for (const [cells, bar] of [[8, "▰▰▰▰▰▰▰▰"], [6, "▰▰▰▰▰▰▱▱"], [2, "▰▰▱▱▱▱▱▱"], [1, "▰▱▱▱▱▱▱▱"], [-2, "▰▱▱▱▱▱▱▱"]] as const) {
    const part = limitPart(limit, [], NOW, null, false, cells);
    assert.equal(text(part), `5h ${bar} 4% 5h`);
    assert.deepEqual(part?.runs[1], { text: bar.replaceAll("▱", ""), style: "good" });
    assert.deepEqual(part?.runs.slice(-2), still?.runs.slice(-2));
    assert.equal(part?.tone, "calm");
  }
});

test("a bar that empties to a share that warns has the colours of the new part", () => {
  assert.deepEqual(limitPart(fiveHour(60, 4 * HOUR), [], NOW, null, false, 7)?.runs.slice(1, 5), [
    { text: "▰▰", style: "plain" },
    { text: "▰▰▰▰▰", style: "warn" },
    { text: "▱", style: "dim" },
    { text: " 60%", style: "warn" }
  ]);
});

test("the details of a limit say when it resets and what the forecast is", async (t) => {
  // 11 November 2026 is a Wednesday.
  const on = (day: number, hour: number, minute = 0) => new Date(2026, 10, day, hour, minute).getTime();
  const now = on(11, 10);
  const five = (percentUsed: number, reset: number): Limit => ({ kind: "five_hour", percentUsed, resetsAt: new Date(reset).toISOString() });
  const seven = (percentUsed: number, reset: number): Limit => ({ ...five(percentUsed, reset), kind: "seven_day" });
  const rise = (from: number, to: number, reset: number): ShareReading[] => [
    { at: now - 15 * MINUTE, percentUsed: from, resetsAt: new Date(reset).toISOString() },
    { at: now, percentUsed: to, resetsAt: new Date(reset).toISOString() }
  ];
  const cases: [string, Limit, ShareReading[], string[]][] = [
    ["no forecast", five(34, on(11, 12, 30)), [], ["Resets 12:30"]],
    ["a reset on another day", seven(12, on(16, 14, 5)), [], ["Resets Mon 14:05"]],
    ["an end at the average pace", five(60, on(11, 14)), [], ["Resets 14:00", "At this pace it ends at 10:40, before the reset"]],
    ["an end at the recent pace", five(47, on(11, 12, 30)), rise(35, 47, on(11, 12, 30)), ["Resets 12:30", "At this pace it ends at 11:06, before the reset"]],
    ["an end on another day", seven(50, on(16, 10)), [], ["Resets Mon 10:00", "At this pace it ends at Fri 10:00, before the reset"]],
    ["a share at the reset", seven(30, on(14, 22)), [], ["Resets Sat 22:00", "At this pace about 60% is used at the reset"]],
    ["a share just under 100%", seven(49.9, on(14, 22)), [], ["Resets Sat 22:00", "At this pace about 99% is used at the reset"]],
    ["a limit that is reached", five(100, on(11, 10, 40)), rise(80, 100, on(11, 10, 40)), ["Resets 10:40"]]
  ];

  for (const [name, limit, recent, details] of cases) {
    await t.test(name, () => assert.deepEqual(limitPart(limit, recent, now)?.details, details));
  }
});

test("the end in the details counts workdays when the option is on", () => {
  // Tuesday noon, in a window that started on Friday 00:00.
  const now = new Date(2026, 10, 17, 12).getTime();
  const limit = { kind: "seven_day", percentUsed: 75, resetsAt: new Date(2026, 10, 20).toISOString() };
  const end = (workdays: boolean) => limitPart(limit, [], now, null, false, 0, workdays)?.details?.[1];

  assert.equal(end(false), "At this pace it ends at Thu 00:00, before the reset");
  assert.equal(end(true), "At this pace it ends at Wed 08:00, before the reset");
});

test("a limit with no reset time has no details", () => {
  for (const limit of [{ kind: "five_hour", percentUsed: 34 }, { kind: "seven_day", percentUsed: 100 }, { ...fiveHour(34, HALF), resetsAt: "soon" }]) {
    assert.ok(!("details" in (limitPart(limit, [], NOW) ?? { details: [] })));
  }
});

test("a limit is reached when its part says so", () => {
  const cases: [string, Limit[], boolean][] = [
    ["no limits", [], false],
    ["99.9%", [{ kind: "five_hour", percentUsed: 99.9, resetsAt: at(HOUR) }], false],
    ["100% of the 5-hour window", [{ kind: "five_hour", percentUsed: 100, resetsAt: at(HOUR) }], true],
    ["more than 100% of the 7-day window", [{ kind: "seven_day", percentUsed: 104, resetsAt: at(DAY) }], true],
    ["100% with no reset time", [{ kind: "five_hour", percentUsed: 100 }], true],
    ["100% of a window that is over", [{ kind: "five_hour", percentUsed: 100, resetsAt: at(0) }], false],
    ["100% of a window that the mod does not know", [{ kind: "spend_limit", percentUsed: 100 }], false],
    ["a share that is no number", [{ kind: "five_hour", percentUsed: Number.NaN }], false]
  ];

  for (const [name, limits, expected] of cases) {
    assert.equal(isReached(limits, NOW), expected, name);
    const texts = limits.map((limit) => text(limitPart(limit, [], NOW)) ?? "");
    assert.equal(texts.some((shown) => shown.includes("reached")), expected, name);
  }
});
