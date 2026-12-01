import assert from "node:assert/strict";
import { DURATION_MS, NOTICE_MS, SPIN_MS, outcomeFor } from "./roulette";
import { advanceSession, createSession, updateSession } from "./session";
import type { Selection } from "./types";

const start = 1000;
function confirm(state: ReturnType<typeof createSession>, selection: Selection, at: number, reducedMotion = false) {
  state = updateSession(state, { type: "select", selection }, at);
  state = updateSession(state, { type: "amount", input: "500" }, at);
  return updateSession(state, { type: "confirm", reducedMotion, outcome: outcomeFor(state.rounds.length).number }, at);
}

let state = confirm(createSession(start), { mode: "number", option: 4 }, start + 10);
assert.equal(state.rounds.length, 0);
assert.equal(updateSession(state, { type: "confirm", reducedMotion: false }, start + 11), state);
const firstResultAt = start + 10 + SPIN_MS;
state = advanceSession(state, firstResultAt);
assert.equal(state.balance, 12500);
assert.equal(state.rounds.length, 1);
assert.equal(updateSession(state, { type: "confirm", reducedMotion: false }, firstResultAt + 1), state);
state = advanceSession(state, firstResultAt + NOTICE_MS);
assert.equal(state.selection, null);
assert.equal(state.amountInput, "");

state = confirm(state, { mode: "color", option: "black" }, firstResultAt + NOTICE_MS + 1, true);
assert.equal(state.pending, null);
assert.equal(state.rounds.length, 2);
assert.equal(state.balance, 13000);
assert.notEqual(state.rounds[0].roundId, state.rounds[1].roundId);
const duringEffect = updateSession(state, { type: "exit" }, firstResultAt + NOTICE_MS + 3);
assert.equal(duringEffect.rounds.length, 2);
assert.equal(duringEffect.noticeUntil, null);

const spinning = confirm(createSession(start), { mode: "number", option: 1 }, start + 10);
const exited = updateSession(spinning, { type: "exit" }, start + 100);
assert.equal(exited.rounds.length, 1);
assert.equal(exited.rounds[0].settledAtMs, start + 100);
assert.equal(exited.balance, 9500);
assert.equal(exited.ended?.reason, "voluntary_exit");
assert.equal(advanceSession(exited, start + SPIN_MS), exited);

const deadline = start + DURATION_MS;
const finalSpin = confirm(createSession(start), { mode: "color", option: "black" }, deadline - 100);
const timedOut = advanceSession(finalSpin, deadline);
assert.equal(timedOut.ended?.reason, "time_limit");
assert.equal(timedOut.pending, null);
assert.equal(timedOut.rounds.length, 1);
assert.equal(timedOut.balance, 9500);
assert.equal(advanceSession(timedOut, deadline + SPIN_MS), timedOut);
console.log("Session checks passed: exact-once settlement, double taps, consecutive wins, reduced motion, exit and expiry during spin.");
