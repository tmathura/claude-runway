import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "plugins", "runway");
const read = (file) => fs.readFileSync(path.join(PLUGIN, file), "utf8");
const { userConfig } = JSON.parse(read(".claude-plugin/plugin.json"));

test("the mod uses each option that it declares, and no other", () => {
  const used = new Set([...read("hooks/runway.ts").matchAll(/\boptions\.(\w+)/g)].map((match) => match[1]));
  assert.deepEqual([...used].sort(), Object.keys(userConfig).sort());
});

test("the option for less motion is a switch that is off by default", () => {
  const { type, title, default: value } = userConfig.lessMotion ?? {};
  assert.deepEqual({ type, title, value }, { type: "boolean", title: "Less motion", value: false });
});
