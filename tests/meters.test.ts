import test from "node:test";
import assert from "node:assert/strict";

import { agentsPart, costPart } from "../plugins/runway/hooks/lib/meters";
import type { Part } from "../plugins/runway/hooks/lib/view";

const text = (part: Part | null) => part?.runs.map((run) => run.text).join("");

test("the cost on a subscription is marked as an estimate, with the last turn's share", () => {
  const part = costPart(41.07, { usd: 0.58, fiveHourPoints: 1.5 }, true);

  assert.equal(part?.tone, "calm");
  assert.equal(text(part), "≈ $41.07 (+$0.58 · +1.5% 5h)");
});

test("the cost on an API key is the plain figure", () => {
  assert.equal(text(costPart(3.2, null, false)), "$3.20");
});

test("a last turn too small to show adds nothing", () => {
  assert.equal(text(costPart(3.2, { usd: 0.001, fiveHourPoints: 0.04 }, false)), "$3.20");
  assert.equal(text(costPart(3.2, { usd: null, fiveHourPoints: null }, false)), "$3.20");
});

test("a last turn can show its dollars or its points alone", () => {
  assert.equal(text(costPart(3.2, { usd: 0.5, fiveHourPoints: null }, false)), "$3.20 (+$0.50)");
  assert.equal(text(costPart(3.2, { usd: null, fiveHourPoints: 2 }, true)), "≈ $3.20 (+2.0% 5h)");
});

test("no cost draws no part", () => {
  assert.equal(costPart(null, null, true), null);
  assert.equal(costPart(0, null, true), null);
  assert.equal(costPart(Number.NaN, null, true), null);
});

test("agents that run are counted", () => {
  assert.equal(text(agentsPart({ running: 1, total: 1 })), "1 agent running");
  assert.equal(text(agentsPart({ running: 2, total: 7 })), "2 agents running · 7 total");
});

test("no agent that runs draws no part", () => {
  assert.equal(agentsPart({ running: 0, total: 5 }), null);
  assert.equal(agentsPart({ running: Number.NaN, total: 5 }), null);
});

test("the cost has its own colour, and what the last prompt added is dim", () => {
  assert.deepEqual(costPart(41.07, { usd: 0.58, fiveHourPoints: 1.5 }, true)?.runs, [
    { text: "≈ $41.07", style: "quiet" },
    { text: " (+$0.58 · +1.5% 5h)", style: "dim" }
  ]);
  assert.deepEqual(costPart(3.2, null, false)?.runs, [{ text: "$3.20", style: "quiet" }]);
});

test("the agents have no colour", () => {
  assert.deepEqual(agentsPart({ running: 2, total: 7 })?.runs, [
    { text: "2 agents running", style: "plain" },
    { text: " · 7 total", style: "dim" }
  ]);
});

test("the details of the cost say what each figure in the brackets means", () => {
  const points = "+1.5% 5h: how far the 5-hour limit moved since the end of an earlier prompt, with the use of other sessions";
  const details = (usd: number | null, fiveHourPoints: number | null, isSubscription: boolean) =>
    costPart(41.07, { usd, fiveHourPoints }, isSubscription)?.details;

  assert.deepEqual(details(0.58, 1.5, true), ["+$0.58: what the API would charge for the last prompt", points]);
  assert.deepEqual(details(0.58, null, false), ["+$0.58: the cost of the last prompt"]);
  assert.deepEqual(details(null, 1.5, true), [points]);
});

test("a cost with no brackets has no details", () => {
  for (const last of [null, { usd: null, fiveHourPoints: null }, { usd: 0.001, fiveHourPoints: 0.04 }]) {
    const part = costPart(3.2, last, true);
    assert.ok(part && !("details" in part));
  }
});

test("the agents have no details", () => {
  const part = agentsPart({ running: 2, total: 7 });
  assert.ok(part && !("details" in part));
});
