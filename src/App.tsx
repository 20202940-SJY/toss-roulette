import { useLayoutEffect, type FormEvent } from "react";
import { ArcadeAtmosphere } from "./components/ArcadeAtmosphere";
import { AnalysisReport } from "./components/AnalysisReport";
import { BalanceControls, BalanceStatus } from "./components/BalanceControls";
import { Header } from "./components/Header";
import { InteractionControls } from "./components/InteractionControls";
import { RouletteWheel } from "./components/RouletteWheel";
import { SelectionPanel } from "./components/SelectionPanel";
import { StartScreen } from "./components/StartScreen";
import { RoundEffects } from "./components/RoundEffects";
import { useSessionManager } from "./components/SessionManager";
import { COLOR_LABELS, signedWon, WHEEL } from "./roulette";
import { getAmount } from "./session";

export default function App() {
  const session = useSessionManager();
  return <SessionFlow {...session} />;
}

function SessionFlow({ state, dispatch, start, reset }: ReturnType<typeof useSessionManager>) {
  const phase = !state ? "intro" : state.ended ? "report" : "game";
  useLayoutEffect(() => { window.scrollTo(0, 0); }, [phase]);
  if (!state) return <StartScreen onStart={start} />;
  const lastRound = state.rounds[state.rounds.length - 1];
  if (state.ended) return <AnalysisReport key={state.sessionId} state={state} onRestart={reset} />;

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
    <main className="arcade-game bg-app text-ink" data-spinning={Boolean(state.pending)}>
      <ArcadeAtmosphere />
      <div className="y2k-stars" aria-hidden="true">✦</div>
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
            arcade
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
