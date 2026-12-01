import {
  amountChoices,
  balanceOptions,
  DURATION_MS,
  INITIAL_BALANCE,
  matches,
  NOTICE_MS,
  randomOutcome,
  WHEEL,
  SPIN_MS,
} from "./roulette";
import type { RoundData, RouletteNumber, Selection, SelectionMode, TerminationReason } from "./types";
import { nearMissDetails } from "./personaScoring";

export interface SessionState {
  sessionId: string;
  rulesVersion: "roulette-independent-v1";
  aiConsent: boolean;
  visible: boolean;
  events: BehaviorEvent[];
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

export interface BehaviorEvent {
  round: number;
  at: number;
  kind: "number" | "color" | "mode" | "amount" | "visibility";
  value: number | string | boolean;
}

export type SessionAction =
  | { type: "tick" | "exit" }
  | { type: "mode"; mode: SelectionMode }
  | { type: "select"; selection: Selection }
  | { type: "amount"; input: string }
  | { type: "confirm"; reducedMotion: boolean; outcome?: RouletteNumber }
  | { type: "visibility"; visible: boolean }
  | { type: "result_seen" };

export function createSession(now: number, aiConsent = false): SessionState {
  return {
    sessionId: crypto.randomUUID(),
    rulesVersion: "roulette-independent-v1",
    aiConsent,
    visible: true,
    events: [],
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
      readyAt: now,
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
  if (action.type === "visibility") {
    if (state.visible === action.visible) return state;
    return { ...recordEvent(state, now, "visibility", action.visible), visible: action.visible };
  }
  if (action.type === "result_seen") {
    if (!state.visible || state.noticeUntil === null || !state.rounds.length) return state;
    const last = state.rounds.at(-1)!;
    if (last.resultSeenAtMs != null) return state;
    return { ...state, rounds: [...state.rounds.slice(0, -1), { ...last, resultSeenAtMs: now }] };
  }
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
      return state.mode === action.mode ? state : { ...recordEvent(state, now, "mode", action.mode), mode: action.mode, selection: null };
    case "select": {
      const selection = action.selection;
      const previous = state.lastSelection;
      const changed =
        previous && (previous.mode !== selection.mode || previous.option !== selection.option);
      if (state.selection?.mode === selection.mode && state.selection.option === selection.option) return state;
      return {
        ...recordEvent(state, now, selection.mode, selection.option),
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
        ...recordEvent(state, now, "amount", amount),
        amountInput: action.input,
        amountChangeCount:
          state.amountChangeCount + (state.amountInput || state.amountChangeCount > 0 ? 1 : 0),
      };
    }
    case "confirm": {
      const amount = getAmount(state.amountInput, state.balance);
      if (!state.selection || amount === null) return state;
      const index = state.rounds.length;
      const outcome = action.outcome ? WHEEL[action.outcome - 1] : randomOutcome();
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
        submittedAtMs: now,
        controlsEnabledAtMs: state.readyAt,
        resultSeenAtMs: null,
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

function recordEvent(state: SessionState, now: number, kind: BehaviorEvent['kind'], value: BehaviorEvent['value']): SessionState {
  // Over-limit records remain playable but are rejected by the analysis boundary.
  if (state.events.length >= 601) return state;
  return {...state, events:[...state.events, {round:state.rounds.length + 1, at:Math.max(0, now-state.startedAt), kind,value}]};
}
