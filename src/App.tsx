import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { summarizeSession } from "./analysis";
import { BalanceControls, BalanceStatus } from "./components/BalanceControls";
import { BehavioralReport } from "./components/BehavioralReport";
import { Header } from "./components/Header";
import { InteractionControls } from "./components/InteractionControls";
import { RouletteWheel } from "./components/RouletteWheel";
import { SelectionPanel } from "./components/SelectionPanel";
import { StartScreen } from "./components/StartScreen";
import { RoundEffects } from "./components/RoundEffects";
import { InteractionPreview } from "./components/InteractionPreview";
import { useSessionManager } from "./components/SessionManager";
import { COLOR_LABELS, signedWon, WHEEL } from "./roulette";
import { getAmount, type SessionState } from "./session";

const previewHash = "#/interaction-preview";

function subscribeToLocation(callback: () => void) {
  window.addEventListener("hashchange", callback);
  window.addEventListener("popstate", callback);
  return () => {
    window.removeEventListener("hashchange", callback);
    window.removeEventListener("popstate", callback);
  };
}

function isPreviewLocation() {
  return window.location.hash === previewHash || window.location.hash.startsWith(`${previewHash}/`);
}

export default function App() {
  const preview = useSyncExternalStore(subscribeToLocation, isPreviewLocation);
  const session = useSessionManager({ active: !preview });
  if (preview) return <InteractionPreview renderFlow={() => <PreviewFlow />} />;
  return <SessionFlow {...session} />;
}

function PreviewFlow() {
  const session = useSessionManager({ persistent: false });
  return <SessionFlow {...session} protectionHash={`${previewHash}/protection`} />;
}

function ResultStage({ state, onRestart, immediate, protectionHash }: {
  state: SessionState & { ended: NonNullable<SessionState["ended"]> };
  onRestart: () => void;
  immediate: boolean;
  protectionHash?: string;
}) {
  const [preparing, setPreparing] = useState(!immediate);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!preparing) return;
    heading.current?.focus({ preventScroll: true });
    const timer = window.setTimeout(() => setPreparing(false), 800);
    return () => window.clearTimeout(timer);
  }, [preparing]);
  if (preparing) {
    return (
      <main className="grid min-h-dvh place-items-center bg-report-bg px-5 text-center text-report-ink scheme-light">
        <div className="w-full max-w-xs">
          <div aria-hidden="true" className="mx-auto mb-4 size-8 animate-spin rounded-full border-2 border-report-line border-t-report-link motion-reduce:animate-none" />
          <h1 ref={heading} tabIndex={-1} className="text-xl font-bold tracking-tight outline-none">선택 기록 정리 중</h1>
          <p className="mt-2 text-sm text-report-muted">이번 체험에서 남긴 기록을 모으고 있어요.</p>
        </div>
      </main>
    );
  }
  return (
    <div className="result-enter">
      <BehavioralReport data={summarizeSession(state, state.ended)} onRestart={onRestart} protectionHash={protectionHash} />
    </div>
  );
}

function SessionFlow({ state, dispatch, start, protectionHash }: ReturnType<typeof useSessionManager> & { protectionHash?: string }) {
  const restoredEnd = useRef(state?.ended ? state.startedAt : null);
  const phase = !state ? "intro" : state.ended ? "report" : "game";
  useLayoutEffect(() => { window.scrollTo(0, 0); }, [phase]);
  if (!state) return <StartScreen onStart={start} />;
  const lastRound = state.rounds[state.rounds.length - 1];
  if (state.ended) return <ResultStage key={state.startedAt} state={{ ...state, ended: state.ended }}
    onRestart={start} immediate={restoredEnd.current === state.startedAt} protectionHash={protectionHash} />;

  const locked = Boolean(state.pending || state.noticeUntil !== null);
  const shownRound = state.noticeUntil !== null ? lastRound : undefined;
  const outcome = state.pending?.round.displayedOutcome ?? lastRound?.displayedOutcome;
  const inputBalance = shownRound?.balanceBefore ?? state.balance;
  const amount = getAmount(state.amountInput, inputBalance);
  const ready = !locked && amount !== null && state.selection !== null;
  const selected = state.selection;
  const selectedNumbers =
    selected?.mode === "number"
      ? [selected.option]
      : WHEEL.filter(({ color }) => color === selected?.option).map(({ number }) => number);
  const resultStatus = state.pending
    ? "결과를 확인하고 있어요"
    : shownRound
      ? `결과 ${shownRound.displayedOutcome.number}번 · ${COLOR_LABELS[shownRound.displayedOutcome.color]} · 잔액 ${signedWon(shownRound.balanceAfter - shownRound.balanceBefore)}`
      : undefined;
  const choiceLabel = selected
    ? selected.mode === "number" ? `선택한 숫자 ${selected.option}` : `선택한 색상 ${COLOR_LABELS[selected.option]}`
    : "숫자나 색상을 선택해 주세요";
  const selectionStatus = selected && amount === null ? `${choiceLabel} · 금액을 선택해 주세요` : choiceLabel;

  const confirm = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!ready) return;
    dispatch({
      type: "confirm",
      reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    });
  };
  const exit = () => dispatch({ type: "exit" });

  return (
    <main className="bg-app text-ink">
      <RoundEffects round={lastRound} showResult={Boolean(shownRound)} />
      <div className="page-enter mx-auto flex min-h-dvh w-full max-w-phone flex-col">
        <Header onEnd={exit} />
        <form
          id="roulette-round"
          onSubmit={confirm}
          className="flex flex-1 flex-col gap-[clamp(0.5rem,1.6dvh,0.875rem)] px-4 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
        >
          <BalanceStatus balance={state.balance} startedAt={state.startedAt} />
          <RouletteWheel
            resultNumber={outcome?.number ?? null}
            roundNumber={state.rounds.length + Number(Boolean(state.pending))}
            spinDuration={state.pending?.duration ?? 0}
            status={resultStatus}
            selectionStatus={selectionStatus}
            locked={locked}
            selectedNumbers={selectedNumbers}
            onSelect={(number) =>
              dispatch({
                type: "select",
                selection:
                  state.mode === "number"
                    ? { mode: "number", option: number }
                    : { mode: "color", option: WHEEL[number - 1].color },
              })
            }
          />
          <SelectionPanel
            mode={state.mode}
            selection={selected}
            disabled={locked}
            onMode={(mode) => dispatch({ type: "mode", mode })}
            onSelect={(selection) => dispatch({ type: "select", selection })}
          />
          <BalanceControls
            balance={inputBalance}
            amount={amount}
            locked={locked}
            onSelect={(value) => dispatch({ type: "amount", input: String(value) })}
          />
          <InteractionControls ready={ready} spinning={Boolean(state.pending)} />
        </form>
      </div>
    </main>
  );
}
