import assert from "node:assert/strict";
import { test } from "node:test";
import { bin, dotPictures, motion, type DotPictureName } from "./dot-pictures.ts";

const names = Object.keys(dotPictures) as DotPictureName[];
const grid = Array.from({ length: 30 * 30 }, (_, i) => [((i % 30) + 0.5) / 15 - 1, (Math.floor(i / 30) + 0.5) / 15 - 1] as const);

test("every picture stays within the dot sizes and colours, and is neither empty nor solid", () => {
  for (const name of names) {
    for (let t = 0; t < 13; t += 0.7) {
      const dots = grid.map(([x, y]) => dotPictures[name](x, y, t));
      assert.ok(dots.every(({ size, color }) => size >= 0 && size <= 1 && color >= 1 && color <= 4), `${name} at ${t}`);
      const drawn = dots.filter(({ size }) => size > 0.3).length / dots.length;
      assert.ok(drawn > 0.1 && drawn < 0.7, `${name} at ${t} covers ${drawn}`);
    }
  }
});

test("a bin reports more often the fuller it is, as the project does", () => {
  const sent = (from: number, to: number) => bin(to, 8).reports - bin(from, 8).reports;
  assert.ok(sent(6, 7) > sent(3, 4) && sent(3, 4) > sent(0, 1));
  assert.ok(bin(7, 8).level > bin(2, 8).level);
  assert.ok(bin(7.99, 8).level < 0.05);
});

test("the motion sensor shows a fall that stands out from walking", () => {
  const samples = Array.from({ length: 260 }, (_, i) => motion(i / 100));
  const peak = (fall: boolean) => Math.max(...samples.filter((s) => s.fall === fall).map((s) => Math.abs(s.height)));
  assert.ok(peak(true) > 3 * peak(false));
});
