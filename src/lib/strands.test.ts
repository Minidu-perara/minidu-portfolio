import assert from "node:assert/strict";
import { test } from "node:test";
import { pointOn, strands, toShares } from "./strands.ts";

const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-9, `${a} is not ${b}`);

test("shares add up to one, even with nothing to share", () => {
  near(toShares([31, 14, 18, 22]).reduce((a, b) => a + b), 1);
  assert.deepEqual(toShares([0, 0]), [0.5, 0.5]);
});

test("strands fill the height at the open end and touch where they start", () => {
  const set = strands(toShares([31, 14, 18, 22]));
  near(set[0]!.end - set[0]!.thickness / 2, 0);
  near(set[3]!.end + set[3]!.thickness / 2, 1);
  for (let i = 1; i < set.length; i++) near(set[i - 1]!.start + set[i - 1]!.thickness / 2, set[i]!.start - set[i]!.thickness / 2);
});

test("a point runs from the start of its strand to the end", () => {
  const [strand] = strands([1]);
  assert.deepEqual([pointOn(strand!, 0, 0.5), pointOn(strand!, 1, 0.5)], [{ x: 0, y: strand!.start }, { x: 1, y: strand!.end }]);
});
