import { useEffect, useState } from "react";
import { amountChoices, DURATION_MS, won } from "../roulette";

export function BalanceStatus({ balance, startedAt }: { balance: number; startedAt: number }) {
  const readTime = () => Math.max(0, Math.min(DURATION_MS, startedAt + DURATION_MS - Date.now()));
  const [remaining, setRemaining] = useState(readTime);
  useEffect(() => {
    const timer = window.setInterval(() => setRemaining(readTime()), 250);
    return () => window.clearInterval(timer);
  }, [startedAt]);

  return (
    <section
      aria-label="가상 잔액과 체험 시간"
      className="rounded-2xl border border-line bg-surface px-3.5 py-2"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted">가상 잔액</p>
          <p className="break-all text-xl leading-6 font-bold tracking-tight tabular-nums">{won(balance)}</p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-xs font-medium text-muted">남은 시간</p>
          <p className="text-lg leading-6 font-bold tabular-nums">{Math.ceil(remaining / 1000)}초</p>
        </div>
      </div>
      <progress
        className="time-track mt-1 block h-1 w-full overflow-hidden rounded-full"
        aria-label="남은 체험 시간"
        max={DURATION_MS}
        value={remaining}
      />
    </section>
  );
}

export function BalanceControls({
  balance,
  amount,
  locked,
  onSelect,
}: {
  balance: number;
  amount: number | null;
  locked: boolean;
  onSelect: (amount: number) => void;
}) {
  return (
    <section aria-labelledby="amount-selection-title" className="grid gap-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <h2 id="amount-selection-title" className="text-sm font-semibold">가상 금액 선택</h2>
        <span id="amount-limit" className="text-xs tabular-nums text-muted">
          최대 {won(balance)}
        </span>
      </div>
      <div role="group" aria-labelledby="amount-selection-title" aria-describedby="amount-limit" className="grid grid-cols-4 gap-1">
        {amountChoices(balance).map((value) => (
          <button key={value} type="button" aria-pressed={amount === value}
            disabled={locked || value > balance} onClick={() => onSelect(value)}
            className="min-h-11 cursor-pointer rounded-xl border border-line bg-surface px-1 py-2 text-sm font-semibold tabular-nums text-ink aria-pressed:border-selection aria-pressed:bg-accent/10 aria-pressed:text-selection enabled:hover:border-rim disabled:cursor-not-allowed disabled:text-muted disabled:line-through">
            {won(value)}
          </button>
        ))}
      </div>
    </section>
  );
}
