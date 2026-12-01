export type RouletteColor = "red" | "black";
export type RouletteNumber = 1 | 2 | 3 | 4 | 5 | 6;

export interface WheelCell {
  color: RouletteColor;
  number: RouletteNumber;
}

export type Selection =
  | { mode: "number"; option: RouletteNumber }
  | { mode: "color"; option: RouletteColor };
export type SelectionMode = Selection["mode"];
export type TerminationReason = "time_limit" | "zero_balance" | "voluntary_exit";

export interface RoundData {
  roundId: string;
  scenarioId: string;
  selectionMode: SelectionMode;
  selectedOption: Selection["option"];
  balanceBefore: number;
  hypotheticalAmount: number;
  amountToBalanceRatio: number;
  balanceAfter: number;
  displayedOutcome: WheelCell;
  previousOutcome: WheelCell | null;
  responseTimeMs: number;
  amountChangeCount: number;
  selectionChangeCount: number;
  timestamp: string;
  modeMultiplier?: "6x" | "2x";
  expectedBalances?: { match: number; mismatch: number };
  delta?: number;
  settledAtMs?: number;
  sincePreviousEndMs?: number | null;
  previousNearMiss?: { adjacentSector: boolean; sameColorMiss: boolean } | null;
  submittedAtMs?: number;
  controlsEnabledAtMs?: number;
  resultSeenAtMs?: number | null;
}

export interface SessionData {
  initialBalance: number;
  finalBalance: number;
  totalRounds: number;
  elapsedTime: number;
  numberSelectionCount: number;
  colorSelectionCount: number;
  averageAmount: number | null;
  averageAmountRatio: number | null;
  maximumAmountRatio: number | null;
  averageResponseTime: number | null;
  amountIncreaseAfterLossCount: number;
  amountIncreaseAfterGainCount: number;
  eligibleLossTransitionCount: number;
  eligibleGainTransitionCount: number;
  totalSelectionChanges: number;
  terminationReason: TerminationReason;
  rounds: readonly RoundData[];
}
