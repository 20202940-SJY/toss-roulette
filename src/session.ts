import {
  amountChoices,
  balanceOptions,
  DURATION_MS,
  INITIAL_BALANCE,
  matches,
  NOTICE_MS,
  outcomeFor,
  SPIN_MS,
} from "./roulette";
import type { RoundData, Selection, SelectionMode, TerminationReason } from "./types";
import { nearMissDetails } from "./personaScoring";

export interface SessionState {
  startedAt: number;
  readyAt: number;
  amountInput: string;
  amountChangeCount: number;
  selectionChangeCount: number;
  mode: SelectionMode;
  selection: Selection | null;
  lastSelection: Selection | null;
  balance: number;
  rounds: readonly RoundData[];
  pending: { round: RoundData; revealAt: number; duration: number } | null;
  noticeUntil: number | null;
  ended: { reason: TerminationReason; at: number } | null;
}

export type SessionAction =
  | { type: "tick" | "exit" }
  | { type: "mode"; mode: SelectionMode }
  | { type: "select"; selection: Selection }
  | { type: "amount"; input: string }
  | { type: "confirm"; reducedMotion: boolean };

export function createSession(now: number): SessionState {
  return {
    startedAt: now,
    readyAt: now,
    amountInput: "",
    amountChangeCount: 0,
    selectionChangeCount: 0,
    mode: "number",
    selection: null,
    lastSelection: null,
    balance: INITIAL_BALANCE,
    rounds: [],
    pending: null,
    noticeUntil: null,
    ended: null,
  };
}

export function getAmount(input: string, balance: number): number | null {
  if (!/^\d+$/.test(input)) return null;
  const amount = Number(input);
  return Number.isSafeInteger(amount) && amount >= 1 && amount <= balance ? amount : null;
}

function end(state: SessionState, reason: TerminationReason, at: number): SessionState {
  return { ...state, pending: null, noticeUntil: null, ended: { reason, at } };
}

function settlePending(state: SessionState, at: number): SessionState {
  if (!state.pending) return state;
  const round = { ...state.pending.round, settledAtMs: at };
  return {
    ...state,
    pending: null,
    rounds: [...state.rounds, round],
    balance: round.balanceAfter,
    noticeUntil: at + NOTICE_MS,
  };
}

export function advanceSession(snapshot: SessionState, now: number): SessionState {
  if (snapshot.ended) return snapshot;
  let state = snapshot;
  if (state.pending && now >= state.pending.revealAt) {
    const { revealAt } = state.pending;
    state = settlePending(state, revealAt);
    if (state.balance === 0) return end(state, "zero_balance", revealAt);
  }
  const deadline = state.startedAt + DURATION_MS;
  if (now >= deadline) return end(settlePending(state, deadline), "time_limit", deadline);
  if (state.noticeUntil !== null && now >= state.noticeUntil) {
    state = {
      ...state,
      readyAt: state.noticeUntil,
      noticeUntil: null,
      amountInput: "",
      amountChangeCount: 0,
      selectionChangeCount: 0,
      selection: null,
      lastSelection: null,
    };
  }
  return state;
}

export function updateSession(
  snapshot: SessionState,
  action: SessionAction,
  now: number,
): SessionState {
  const state = advanceSession(snapshot, now);
  if (state.ended || action.type === "tick") return state;
  if (action.type === "exit") return end(settlePending(state, now), "voluntary_exit", now);
  if (
    state.pending ||
    state.noticeUntil !== null ||
    snapshot.pending ||
    snapshot.noticeUntil !== null
  )
    return state;

  switch (action.type) {
    case "mode":
      return state.mode === action.mode ? state : { ...state, mode: action.mode, selection: null };
    case "select": {
      const selection = action.selection;
      const previous = state.lastSelection;
      const changed =
        previous && (previous.mode !== selection.mode || previous.option !== selection.option);
      return {
        ...state,
        mode: selection.mode,
        selection,
        lastSelection: selection,
        selectionChangeCount: state.selectionChangeCount + (changed ? 1 : 0),
      };
    }
    case "amount": {
      const amount = getAmount(action.input, state.balance);
      if (amount === null || !amountChoices(state.balance).includes(amount) || state.amountInput === action.input) return state;
      return {
        ...state,
        amountInput: action.input,
        amountChangeCount:
          state.amountChangeCount + (state.amountInput || state.amountChangeCount > 0 ? 1 : 0),
      };
    }
    case "confirm": {
      const amount = getAmount(state.amountInput, state.balance);
      if (!state.selection || amount === null) return state;
      const index = state.rounds.length;
      const outcome = outcomeFor(index);
      const options = balanceOptions(state.balance, amount, state.selection.mode);
      const duration = action.reducedMotion
        ? 0
        : Math.min(SPIN_MS, state.startedAt + DURATION_MS - now);
      const round: RoundData = {
        roundId: `${state.startedAt}-${index + 1}`,
        scenarioId: `roulette-${index + 1}`,
        selectionMode: state.selection.mode,
        selectedOption: state.selection.option,
        balanceBefore: state.balance,
        hypotheticalAmount: amount,
        amountToBalanceRatio: amount / state.balance,
        balanceAfter: matches(state.selection, outcome) ? options.match : options.mismatch,
        displayedOutcome: outcome,
        previousOutcome: state.rounds[index - 1]?.displayedOutcome ?? null,
        responseTimeMs: Math.max(0, now - state.readyAt),
        amountChangeCount: state.amountChangeCount,
        selectionChangeCount: state.selectionChangeCount,
        timestamp: new Date(now).toISOString(),
        modeMultiplier: state.selection.mode === "number" ? "6x" : "2x",
        expectedBalances: options,
        delta: (matches(state.selection, outcome) ? options.match : options.mismatch) - state.balance,
        settledAtMs: now + duration,
        sincePreviousEndMs: index ? Math.max(0, now - (state.rounds[index - 1].settledAtMs ?? Date.parse(state.rounds[index - 1].timestamp))) : null,
        previousNearMiss: index ? nearMissDetails(state.rounds[index - 1]) : null,
      };
      return advanceSession(
        { ...state, pending: { round, duration, revealAt: now + duration } },
        now,
      );
    }
  }
}
