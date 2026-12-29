import fs from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";

import { ANNOYED, COSTLY, actOf, jumpOf, raceScene, spinOf } from "../plugins/runway/hooks/lib/acts.ts";
import { backOf, drawings, elements, eyes } from "../plugins/runway/hooks/lib/wisp.ts";
import { bandPicture, elementsPicture, picture, statesPicture } from "../scripts/wisp-picture.mjs";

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
  for (const [name, made] of [
    ["wisp.svg", picture()],
    ["wisp-states.svg", statesPicture()],
    ["wisps.svg", elementsPicture()],
    ["wisp-band.svg", bandPicture()]
  ]) {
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
    race: raceScene(20, 14),
    jump: jumpOf(drawings.calm).find(({ y }) => y === 0),
    spin: spinOf(drawings.calm).find(({ rows }) => rows.join() === backOf(drawings.calm).rows.join()),
    annoyed: ANNOYED.find(({ x }) => x === -1)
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

test("the picture of the four has a row for each element, with all its dots, on both backgrounds", () => {
  const poses = ["calm", "calmTipLeft", "calmTipRight", "eyesClosed", "eyesWide", "looksUp", "smallFlame", "dot"];
  const rest = ["eyes closed", "eyes wide", "looks up", "small flame", "dot"];
  const names = [
    ["water", "tip left", "tip right", ...rest],
    ["fire", "tip left", "tip right", ...rest],
    ["earth", "leaf left", "leaf close", ...rest],
    ["air", "tip left", "tip right", ...rest]
  ];
  const svg = elementsPicture();
  const [, dark, light, ...more] = svg.split(/(?=<rect )/);
  assert.equal(more.length, 0);
  assert.ok(svg.includes("<title>The four wisps in each calm pose, on a dark and on a light background</title>"));

  for (const [panel, background, text, top] of [
    [dark, "#0c0c0c", "#ffffff", 0],
    [light, "#ffffff", "#0c0c0c", 480]
  ]) {
    assert.ok(panel.startsWith("<rect ") && panel.split("\n")[0].includes(`fill="${background}"`));

    const tiles = /<g transform="translate\((\d+) (\d+)\)">\n([\s\S]*?)<text [^>]*fill="(#\w+)"[^>]*>([^<]+)</g;
    const shown = [...panel.matchAll(tiles)];
    assert.deepEqual(shown.map(([, , , , , name]) => name), names.flat());

    shown.forEach(([, x, y, paths, fill, name], index) => {
      const [row, column] = [Math.floor(index / 8), index % 8];
      const { rows, body, light: core } = elements[names[row][0]][poses[column]];
      const colours = { A: body, B: core, E: eyes };
      const dots = rows.flatMap((line, j) =>
        [...line].flatMap((dot, i) => (dot === "." ? [] : [`${i} ${j} ${colours[dot]}`]))
      );
      assert.deepEqual([Math.floor(x / 130), Math.floor((y - top) / 120)], [column, row], name);
      assert.equal(fill, text);
      assert.deepEqual(dotsOf(paths).sort(), dots.sort(), `${names[row][0]} ${name}`);
    });
  }
});

test("the picture of the band has the three rows, the wisp and a flame for each agent, on both backgrounds", () => {
  const rows = [
    "5h ▰▰▰▱▱▱▱▱ 37% 2h29m │ 7d ▰▰▱▱▱▱▱▱ 30% 3d11h ~59% at reset",
    "ctx 480k 48% ▁▃▅█ +20k │ cache 59m",
    "≈ $42.08 (+$1.58 · +1.5% 5h) │ 3 agents running · 12 total"
  ];
  const { beside, ...wisp } = actOf("agents", 3).still;
  // The place of the wisp starts at column 83 of 90, and a cell has 2 x 2 dots.
  const dots = [...beside, wisp].flatMap(({ rows: lines, body, light, x = 0, y = 0 }) => {
    const colours = { A: body, B: light, E: eyes };
    return lines.flatMap((line, j) =>
      [...line].flatMap((dot, i) => (dot === "." ? [] : [`${(83 + x) * 2 + i} ${y * 2 + j} ${colours[dot]}`]))
    );
  });

  const svg = bandPicture();
  assert.ok(svg.includes("<title>The band with the wisp and three agents, on a dark and on a light background</title>"));
  const [, dark, light, ...more] = svg.split(/(?=<rect )/);
  assert.equal(more.length, 0);
  for (const [panel, background] of [[dark, "#0c0c0c"], [light, "#ffffff"]]) {
    assert.ok(panel.split("\n")[0].includes(`fill="${background}"`));

    const lines = ["", "", ""];
    for (const [, x, y, length, fill, text] of panel.matchAll(
      /<text x="(\d+)" y="(\d+)" textLength="(\d+)"[^>]* fill="(#\w{6})">([^<]+)</g
    )) {
      const row = Math.floor(y / 24);
      assert.equal(length / 12, [...text].length);
      assert.notEqual(fill, background);
      lines[row] = lines[row].padEnd(x / 12) + text;
    }
    assert.deepEqual(lines, rows);
    assert.deepEqual(dotsOf(panel).sort(), [...dots].sort());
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
