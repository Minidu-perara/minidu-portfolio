import assert from "node:assert/strict";
import { test } from "node:test";
import { monthsOf, toSpan } from "./months.ts";

test("reads the periods as they are written in the content", () => {
  const internship = toSpan("Nov 2024 to May 2025")!;
  assert.equal(internship.last - internship.first + 1, 7);
  assert.equal(toSpan("Dec 2026 to present, full-time")!.last, Infinity);
  assert.equal(toSpan("Course completed Nov 2026"), null);
  assert.equal(toSpan("May 2025 to Nov 2024"), null);
});

test("counts every month of the degree and marks the work done in it", () => {
  const months = monthsOf(toSpan("Nov 2022 to Dec 2026")!, [toSpan("Mar 2026 to present"), toSpan("Nov 2024 to May 2025"), null]);
  assert.equal(months.length, 50);
  assert.equal(months.filter((part) => part === 1).length, 7);
  assert.equal(months.filter((part) => part === 0).length, 10);
  assert.equal(months.indexOf(1), 24);
});

test("where two overlap, the later one shows", () => {
  const months = monthsOf(toSpan("Jan 2026 to Dec 2026")!, [toSpan("Dec 2026 to present"), toSpan("Mar 2026 to present")]);
  assert.deepEqual(months.slice(-2), [1, 0]);
});
