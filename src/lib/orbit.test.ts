import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { legProgress, onOrbit, orbitLap } from "./orbit.ts";

describe("orbit geometry", () => {
  it("places a point on the circle, clockwise from the right", () => {
    assert.deepEqual(onOrbit({ cx: 10, cy: 20, r: 5 }, 0), { x: 15, y: 20 });
    assert.deepEqual(onOrbit({ cx: 10, cy: 20, r: 5 }, 90), { x: 10, y: 25 });
  });

  it("draws one full lap that starts and ends at the same point", () => {
    assert.equal(orbitLap({ cx: 10, cy: 20, r: 5 }, 0), "M15 20 A5 5 0 0 1 5 20 A5 5 0 0 1 15 20");
  });
});

describe("leg progress", () => {
  it("draws the legs one after another", () => {
    assert.deepEqual(legProgress(0, 4), { current: 0, drawn: [0, 0, 0, 0] });
    const middle = legProgress(0.5, 4);
    assert.equal(middle.current, 2);
    assert.deepEqual(middle.drawn, [1, 1, 0, 0]);
    assert.deepEqual(legProgress(1, 4), { current: 3, drawn: [1, 1, 1, 1] });
  });
});
