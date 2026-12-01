import { useEffect, useRef, useState } from "react";

export function Header({ onEnd }: { onEnd: () => void }) {
  const [showInfo, setShowInfo] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus({ preventScroll: true }); }, []);
  return (
    <header className="relative border-b border-line bg-app px-4 pt-[env(safe-area-inset-top)]">
      <div className="flex min-h-12 items-center gap-1">
        <h1 ref={heading} tabIndex={-1} className="mr-auto text-base font-bold outline-none">가상 룰렛 체험</h1>
        <button
          type="button"
          aria-label="체험 안내"
          aria-expanded={showInfo}
          aria-controls="experience-info"
          onClick={() => setShowInfo((visible) => !visible)}
          className="flex size-11 cursor-pointer items-center justify-center rounded-xl text-muted active:bg-surface"
        >
          <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.7" />
            <path
              d="M12 10.5v6M12 7.5v.2"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
          </svg>
        </button>
        <button type="button" onClick={onEnd} className="min-h-11 cursor-pointer rounded-lg px-2 text-sm font-semibold text-muted hover:text-ink">
          체험 종료하기
        </button>
      </div>
      <div
        id="experience-info"
        hidden={!showInfo}
        className="absolute inset-x-4 top-full z-10 mt-1 rounded-xl border border-rim bg-surface p-3 text-xs leading-relaxed text-ink shadow-lg"
      >
        미리 정해진 결과로 선택을 돌아보는 교육용 체험이에요. 실제 돈이나 보상은 없어요.
      </div>
    </header>
  );
}
