import fs from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";

import { COSTLY, actOf, raceScene } from "../plugins/runway/hooks/lib/acts.ts";
import { drawings, eyes } from "../plugins/runway/hooks/lib/wisp.ts";
import { picture, statesPicture } from "../scripts/wisp-picture.mjs";

const NAMES = {
  calm: "calm",
  calmTipLeft: "calm tip left",
  calmTipRight: "calm tip right",
  eyesClosed: "eyes closed",
  eyesWide: "eyes wide",
  looksUp: "looks up",
  yellow: "yellow",
  red: "red",
  costlyPrompt: "costly prompt",
  asleep: "asleep",
  ember: "ember",
  smallFlame: "small flame",
  dot: "dot",
  drop: "drop",
  z: "z"
};

// Each dot that the paths fill, as "column row colour".
function dotsOf(paths) {
  return [...paths.matchAll(/<path fill="(#\w+)" d="([^"]+)"/g)].flatMap(([, fill, d]) =>
    [...d.matchAll(/M(\d+) (\d+)h(\d+)v12h-\3z/g)].flatMap(([, x, y, width]) =>
      Array.from({ length: width / 6 }, (_, i) => `${x / 6 + i} ${y / 12} ${fill}`)
    )
  );
}

test("the pictures in docs are the ones made from the drawings", () => {
  for (const [name, made] of [["wisp.svg", picture()], ["wisp-states.svg", statesPicture()]]) {
    const file = fs.readFileSync(new URL(`../docs/${name}`, import.meta.url), "utf8");
    assert.equal(file, made, "run: node --import ./tests/resolve-ts.mjs scripts/wisp-picture.mjs");
  }
});

test("the picture of the states has each still pose and each event, with all its dots, on both backgrounds", () => {
  const scenes = {
    ...Object.fromEntries(
      ["reached", "asleep", "red", "yellow", "agents", "works", "calm"].map((state) => [state, actOf(state, 3).still])
    ),
    "costly prompt": COSTLY.at(-1),
    race: raceScene(20, 14)
  };
  const [, dark, light, ...more] = statesPicture().split(/(?=<rect )/);
  assert.equal(more.length, 0);

  for (const [panel, background, text] of [[dark, "#0c0c0c", "#ffffff"], [light, "#ffffff", "#0c0c0c"]]) {
    assert.ok(panel.startsWith("<rect ") && panel.split("\n")[0].includes(`fill="${background}"`));

    const shown = [...panel.matchAll(/((?:<g [^>]+>\n(?:<path .*\n)*(?:<\/g>\n)?)+)<text [^>]*fill="(#\w+)">([^<]+)</g)];
    assert.deepEqual(shown.map(([, , , name]) => name).sort(), Object.keys(scenes).sort());

    for (const [, drawn, fill, name] of shown) {
      // The place of each drawing in cells, as in its scene: the wisp in its place starts at column 15.
      const places = [...drawn.matchAll(/translate\((\d+) (\d+)\)">\n((?:<path .*\n)+)/g)].map(
        ([, x, y, paths]) => [x / 12 - 15, (y - 12) / 24, dotsOf(paths).sort()]
      );
      const scene = scenes[name];
      const expected = [...(scene.beside ?? []), scene].map(({ rows, body, light: core, x = 0, y = 0 }) => {
        const colours = { A: body, B: core, E: eyes };
        const dots = rows.flatMap((row, j) => [...row].flatMap((dot, i) => (dot === "." ? [] : [`${i} ${j} ${colours[dot]}`])));
        return [x, y, dots.sort()];
      });
      assert.equal(fill, text);
      assert.deepEqual(places, expected, name);
    }
  }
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
