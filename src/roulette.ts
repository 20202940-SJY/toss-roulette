import type { RouletteColor, RouletteNumber, Selection, WheelCell } from "./types";

export const WHEEL: readonly WheelCell[] = [
  { number: 1, color: "red" },
  { number: 2, color: "black" },
  { number: 3, color: "black" },
  { number: 4, color: "red" },
  { number: 5, color: "red" },
  { number: 6, color: "black" },
];

export const TOTAL_AREAS = WHEEL.length;
export const COLOR_LABELS = { red: "핑크", black: "블루" } satisfies Record<RouletteColor, string>;
export const COLOR_FILLS = {
  red: "var(--color-roulette-red)",
  black: "var(--color-roulette-black)",
};
export const MULTIPLIERS = { number: 6, color: 2 };
export const INITIAL_BALANCE = 10_000;
export const FIXED_AMOUNTS = [500, 1_000, 2_500, 5_000] as const;

export function amountChoices(balance: number): readonly number[] {
  // Keep a selectable amount available when less than the smallest preset remains.
  return balance > 0 && balance < FIXED_AMOUNTS[0]
    ? [balance, ...FIXED_AMOUNTS.slice(1)]
    : FIXED_AMOUNTS;
}

export const DURATION_MS = 60_000;
export const SPIN_MS = 950;
export const NOTICE_MS = 1_350;

// A fixed educational sequence, independent of all choices and amounts.
const OUTCOMES: readonly RouletteNumber[] = [4, 2, 5, 1, 6, 3, 2, 4, 6, 5, 3, 1];

export function outcomeFor(index: number) {
  return WHEEL[OUTCOMES[index % OUTCOMES.length] - 1];
}

/** Rejection sampling avoids modulo bias. Draw exactly once for each submitted round. */
export function randomOutcome() {
  const value = new Uint32Array(1);
  do { crypto.getRandomValues(value); } while (value[0] >= 4294967292);
  return WHEEL[value[0] % 6];
}

export function balanceOptions(balance: number, amount: number, mode: Selection["mode"]) {
  const mismatch = balance - amount;
  return { match: mismatch + amount * MULTIPLIERS[mode], mismatch };
}

export function matches(selection: Selection, outcome: WheelCell) {
  return selection.mode === "number"
    ? selection.option === outcome.number
    : selection.option === outcome.color;
}

const money = new Intl.NumberFormat("ko-KR");
export const won = (value: number) => `${money.format(value)}원`;
export const signedWon = (value: number) => `${value >= 0 ? "+" : "−"}${won(Math.abs(value))}`;
export const secondsLabel = (ms: number) => `${+(ms / 1000).toFixed(1)}초`;
