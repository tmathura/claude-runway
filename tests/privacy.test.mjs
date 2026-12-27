import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const HOOKS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "plugins", "runway", "hooks");

test("no file of the hooks has a way to the settings of Claude Code", () => {
  const files = fs.readdirSync(HOOKS, { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile());
  assert.ok(files.length > 0, "no files to check");
  for (const { parentPath, name } of files) {
    const file = path.join(parentPath, name);
    const found = fs.readFileSync(file, "utf8").match(/config|isMotionReduced/i);
    assert.equal(found, null, `${path.relative(HOOKS, file)} has: ${found?.[0]}`);
  }
});
