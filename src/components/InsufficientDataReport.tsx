import { useEffect, useRef } from "react";
import { RestartTestButton } from "./RestartTestButton";

export function InsufficientDataReport({ onRestart }: {
  onRestart: () => void;
}) {
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { title.current?.focus({ preventScroll: true }); }, []);
  return (
    <main className="min-h-dvh bg-report-bg px-5 py-8 text-report-ink scheme-light">
      <div className="mx-auto flex min-h-[80dvh] w-full max-w-phone flex-col justify-center">
        <span className="mb-5 grid size-14 place-items-center rounded-2xl border border-report-line bg-report-surface text-report-link">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-7" fill="none">
            <path d="M5 19V9m7 10V5m7 14v-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </span>
        <h1 ref={title} tabIndex={-1} className="mt-3 text-2xl font-bold leading-snug tracking-tight text-balance outline-none">결과를 내기에 데이터가 부족해요</h1>
        <p className="mb-6 mt-3 text-sm leading-relaxed text-report-muted">
          숫자나 색상을 고른 뒤 ‘결과 확인하기’를 눌러보세요. 선택 기록이 쌓이면 리포트에서 내 선택을 돌아볼 수 있어요.
        </p>
        <RestartTestButton onRestart={onRestart} />
        <p className="mt-3 text-center text-xs leading-relaxed text-report-muted">다시 시작하면 가상 잔액 10,000원으로 새 기록을 만들어요.</p>
      </div>
    </main>
  );
}
