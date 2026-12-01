import assert from "node:assert/strict";
import { scorePersonas, nearMissDetails } from "./personaScoring";
import type { RoundData, SessionData } from "./types";

function round(overrides: Partial<RoundData> = {}): RoundData {
  return {
    roundId: "test", scenarioId: "test", selectionMode: "color", selectedOption: "red",
    balanceBefore: 10000, balanceAfter: 9500, hypotheticalAmount: 500, amountToBalanceRatio: 0.05,
    displayedOutcome: { number: 2, color: "black" }, previousOutcome: null,
    responseTimeMs: 4000, sincePreviousEndMs: 4000, amountChangeCount: 0, selectionChangeCount: 0,
    timestamp: new Date(0).toISOString(), ...overrides,
  };
}

function data(rounds: RoundData[]): SessionData {
  return {
    initialBalance: 10000, finalBalance: rounds[rounds.length - 1].balanceAfter,
    totalRounds: rounds.length, elapsedTime: 20000, numberSelectionCount: 0, colorSelectionCount: 0,
    averageAmount: null, averageAmountRatio: null, maximumAmountRatio: null, averageResponseTime: null,
    amountIncreaseAfterLossCount: 0, amountIncreaseAfterGainCount: 0,
    eligibleLossTransitionCount: 0, eligibleGainTransitionCount: 0, totalSelectionChanges: 0,
    terminationReason: "voluntary_exit", rounds,
  };
}

const calm = scorePersonas(data(Array.from({ length: 5 }, () => round())));
assert.equal(calm.id, "observer");
assert.equal(calm.scores.moth, 0);
const single = scorePersonas(data([round(), round({ hypotheticalAmount: 2500, sincePreviousEndMs: 1800 })]));
assert.equal(single.scores.moth, 0);
const repeated = scorePersonas(data([
  round(), round({ hypotheticalAmount: 2500, sincePreviousEndMs: 1800 }),
  round({ hypotheticalAmount: 5000, sincePreviousEndMs: 1800 }),
]));
assert.equal(repeated.id, "moth");
const near = scorePersonas(data([
  round({ selectionMode: "number", selectedOption: 3 }),
  round({ selectionMode: "number", selectedOption: 3, sincePreviousEndMs: 1800 }),
]));
assert.equal(near.id, "nearMiss");
const strategy = scorePersonas(data([
  round({ balanceAfter: 10500 }),
  round({ hypotheticalAmount: 1000, selectedOption: "black", sincePreviousEndMs: 5000 }),
]));
assert.equal(strategy.id, "strategist");
const tied = scorePersonas(data([
  round(),
  round({ hypotheticalAmount: 2500, sincePreviousEndMs: 5000 }),
]));
assert.equal(tied.id, null);
assert.equal(nearMissDetails(round({ selectionMode: "number", selectedOption: 1, displayedOutcome: { number: 6, color: "black" } })).adjacentSector, true);
assert.equal(nearMissDetails(round({ selectionMode: "number", selectedOption: 1, displayedOutcome: { number: 4, color: "red" } })).sameColorMiss, true);
assert.equal(calm.observations.length, 6);
assert.equal(calm.observations.find((axis) => axis.id === "exposure")?.value, null);
console.log("Persona regression checks passed: calm, isolated reaction, repeated chase, near miss, strategy, ties, adjacency, missing data.");
