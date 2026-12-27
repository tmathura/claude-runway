import fs from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";

import { drawings, eyes } from "../plugins/runway/hooks/lib/wisp.ts";
import { picture } from "../scripts/wisp-picture.mjs";

const NAMES = {
  calm: "calm",
  calmTipLeft: "calm tip left",
  calmTipRight: "calm tip right",
  eyesClosed: "eyes closed",
  eyesWide: "eyes wide",
  yellow: "yellow",
  red: "red",
  costlyPrompt: "costly prompt",
  asleep: "asleep",
  ember: "ember",
  smallFlame: "small flame"
};

// Each dot that the paths fill, as "column row colour".
function dotsOf(paths) {
  return [...paths.matchAll(/<path fill="(#\w+)" d="([^"]+)"/g)].flatMap(([, fill, d]) =>
    [...d.matchAll(/M(\d+) (\d+)h(\d+)v12h-\3z/g)].flatMap(([, x, y, width]) =>
      Array.from({ length: width / 6 }, (_, i) => `${x / 6 + i} ${y / 12} ${fill}`)
    )
  );
}

test("the picture in docs is the one made from the drawings", () => {
  const file = fs.readFileSync(new URL("../docs/wisp.svg", import.meta.url), "utf8");
  assert.equal(file, picture(), "run: node scripts/wisp-picture.mjs");
});

test("the picture has each drawing by name, with all its dots, on a dark and on a light background", () => {
  const [, dark, light, ...more] = picture().split(/(?=<rect )/);
  assert.equal(more.length, 0);

  for (const [panel, background, text] of [[dark, "#0c0c0c", "#ffffff"], [light, "#ffffff", "#0c0c0c"]]) {
    assert.ok(panel.startsWith("<rect ") && panel.split("\n")[0].includes(`fill="${background}"`));

    const shown = [...panel.matchAll(/<g [^>]+>\n([\s\S]*?)<text [^>]*fill="(#\w+)"[^>]*>([^<]+)<\/text>/g)];
    assert.deepEqual(shown.map(([, , , name]) => name).sort(), Object.values(NAMES).sort());

    for (const [key, { rows, body, light: core }] of Object.entries(drawings)) {
      const [, paths, fill] = shown.find(([, , , name]) => name === NAMES[key]);
      const colours = { A: body, B: core, E: eyes };
      const dots = rows.flatMap((row, y) => [...row].flatMap((dot, x) => (dot === "." ? [] : [`${x} ${y} ${colours[dot]}`])));
      assert.equal(fill, text);
      assert.deepEqual(dotsOf(paths).sort(), dots.sort(), key);
    }
  }
});

test("a wrong drawing does not reach the picture", () => {
  drawings.wrong = { rows: ["AB", "E."], body: "#2f8fe8", light: "#8fd8ff" };
  try {
    assert.throws(picture, /dots 1 and 2 of rows 1 and 2/);
  } finally {
    delete drawings.wrong;
  }
});
