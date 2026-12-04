import { useEffect, useRef } from "react";
import { MIN_ROUNDS } from "../domain/scoring";

/** Shown instead of a type when the session has fewer than MIN_ROUNDS submitted rounds. */
export function InsufficientDataReport({ onRestart, rounds }: {
  onRestart: () => void;
  rounds: number;
}) {
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { title.current?.focus({ preventScroll: true }); }, []);
  return (
    <main className="y2k-report min-h-dvh bg-report-bg text-report-ink scheme-light result-enter">
      <div className="mx-auto flex min-h-dvh w-full max-w-phone flex-col justify-center px-4 py-8">
        <header className="flex min-h-8 items-center px-3 text-sm font-bold">행동 관찰 리포트</header>
        <section className="mt-2 rounded-3xl border border-report-line bg-white px-5 pt-6 pb-5">
          <span className="grid size-14 place-items-center rounded-2xl bg-report-soft text-report-link">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-7" fill="none">
              <path d="M5 19V9m7 10V5m7 14v-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </span>
          <h1 ref={title} tabIndex={-1} className="mt-4 text-2xl font-bold leading-snug tracking-tight text-balance outline-none">결과를 내기에 데이터가 부족해요</h1>
          <p className="mt-3 text-sm leading-relaxed text-report-muted break-keep">
            이번 체험에서는 {rounds}번 선택했어요. 유형을 살펴보려면 60초 안에 {MIN_ROUNDS}번 이상 선택해야 해요.
          </p>
          <button type="button" onClick={onRestart} className="report-primary mt-6">다시 체험하기</button>
          <p className="mt-3 text-center text-xs leading-relaxed text-report-muted break-keep">다시 시작하면 가상 잔액 10,000원으로 새 기록을 만들어요.</p>
        </section>
      </div>
    </main>
  );
}
