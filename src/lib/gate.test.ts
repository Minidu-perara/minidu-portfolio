import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { initialGate, propose, reject, approve, undo, formatRupees, type GateState } from "./gate.ts";

const NOW = "10:00";
const run = (...ids: Parameters<typeof propose>[1][]): GateState => ids.reduce((state, id) => propose(state, id, NOW), initialGate);
const top = (state: GateState) => state.history[0]!;

describe("gate demo rules", () => {
  it("starts with one applied payment in the history and nothing decided", () => {
    assert.equal(initialGate.history.length, 1);
    assert.equal(top(initialGate).status, "applied");
    assert.equal(initialGate.outcome, null);
    assert.equal(initialGate.balance, 163_500);
  });

  it("applies invoice 204: under the limit, balance changes, one history line, can be undone", () => {
    const state = run("pay-204");
    assert.equal(state.outcome?.status, "applied");
    assert.equal(state.balance, 145_000);
    assert.equal(state.history.length, 2);
    assert.deepEqual({ by: top(state).by, when: top(state).when }, { by: "The rules", when: NOW });
    assert.equal(state.outcome?.undoable, true);
  });

  it("undo puts the balance back and records who did it", () => {
    const state = undo(run("pay-204"), "10:01");
    assert.equal(state.balance, 163_500);
    assert.equal(state.outcome?.status, "undone");
    assert.equal(top(state).by, "You");
    assert.equal(state.history.length, 3);
    assert.equal(undo(state, "10:02"), state, "nothing left to undo");
  });

  it("blocks paying 204 twice, whichever button asks for it", () => {
    for (const again of ["pay-204-again", "pay-204"] as const) {
      const state = run("pay-204", again);
      assert.equal(state.outcome?.status, "blocked");
      assert.match(state.outcome!.reason, /204 is already paid/);
      assert.equal(state.balance, 145_000);
      assert.equal(state.history.length, 3);
    }
  });

  it("counts 204 as already paid when the visitor starts with the second proposal", () => {
    const state = run("pay-204-again");
    assert.equal(state.outcome?.status, "blocked");
    assert.equal(state.history.length, 3);
    assert.match(state.history[1]!.what, /18,500 for invoice 204/);
    assert.equal(state.history[1]!.status, "applied");
    assert.notEqual(state.history[1]!.when, NOW, "it was paid before the visitor arrived");
    assert.equal(state.balance, 145_000);
  });

  it("still counts 204 as paid after an undo", () => {
    const state = propose(undo(run("pay-204"), NOW), "pay-204-again", "10:05");
    assert.equal(state.outcome?.status, "blocked");
    assert.equal(state.balance, 145_000);
    assert.equal(state.history[1]!.when, "10:05");
  });

  it("holds invoice 211 for a person and changes nothing yet", () => {
    const state = run("pay-211");
    assert.equal(state.outcome?.status, "waiting");
    assert.match(state.outcome!.reason, /Rs 50,000/);
    assert.equal(state.balance, 163_500);
    assert.equal(run("pay-211", "pay-211").history.length, state.history.length, "asking twice does not queue it twice");
  });

  it("lets the person approve, then undo, invoice 211", () => {
    const state = approve(run("pay-211"), NOW);
    assert.equal(state.outcome?.status, "approved");
    assert.equal(state.balance, 18_500);
    assert.equal(top(state).by, "You");
    assert.equal(undo(state, NOW).balance, 163_500);
    assert.equal(propose(state, "pay-211", NOW).outcome?.status, "blocked");
  });

  it("lets the person reject invoice 211, and it can be proposed again", () => {
    const state = reject(run("pay-211"), NOW);
    assert.equal(state.outcome?.status, "rejected");
    assert.equal(state.balance, 163_500);
    assert.equal(propose(state, "pay-211", NOW).outcome?.status, "waiting");
  });

  it("ignores approve and reject when nothing is waiting", () => {
    assert.equal(approve(initialGate, NOW), initialGate);
    assert.equal(reject(run("pay-204"), NOW).outcome?.status, "applied");
  });

  it("keeps 211 waiting while another proposal is decided", () => {
    const state = run("pay-211", "pay-204");
    assert.equal(state.outcome?.status, "applied");
    const back = propose(state, "pay-211", NOW);
    assert.equal(back.outcome?.status, "waiting");
    assert.equal(back.history.length, state.history.length);
    assert.equal(approve(back, NOW).balance, 0);
  });

  it("adds exactly one line per action, newest first, with unique ids", () => {
    let state = run("pay-204", "pay-204-again", "pay-211");
    state = approve(state, NOW);
    assert.equal(state.history.length, 5);
    assert.equal(new Set(state.history.map((line) => line.id)).size, 5);
  });

  it("formats money the way the page writes it", () => {
    assert.equal(formatRupees(18_500), "Rs 18,500");
    assert.equal(formatRupees(0), "Rs 0");
  });
});
