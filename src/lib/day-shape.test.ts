import assert from "node:assert/strict";
import { test } from "node:test";
import { dayShape } from "./day-shape.ts";

const shape = dayShape([[0, 10, 4]], [[0, 2, 1]]);

test("reads the exact value at each point", () => {
  assert.deepEqual([0, 0.5, 1].map((at) => shape.above[0]!.valueAt(at)), [0, 10, 4]);
});

test("reads between points and never below zero", () => {
  const between = shape.above[0]!.valueAt(0.25);
  assert.ok(between > 0 && between < 10);
  assert.ok(Math.min(...Array.from({ length: 101 }, (_, i) => shape.below[0]!.valueAt(i / 100))) >= 0);
});

test("draws both sides on one scale around the centre line", () => {
  const { middle, above, below } = shape;
  const up = above[0]!.heightAt(0) - above[0]!.heightAt(0.5);
  const down = below[0]!.heightAt(0.5) - below[0]!.heightAt(0);
  assert.ok(Math.abs(up / 10 - down / 2) < 1e-9);
  assert.ok(above[0]!.heightAt(0.5) >= 0 && below[0]!.heightAt(0.5) <= below[0]!.height);
  assert.ok(above[0]!.heightAt(0) < middle && below[0]!.heightAt(0) > middle);
});
