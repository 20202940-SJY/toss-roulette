import { useEffect, useState } from "react";
import { IntroRouletteArt } from "./IntroRouletteArt";

const particles = [
  [8, 12, 5, .24], [27, 7, 4, .28], [69, 9, 6, .22], [89, 17, 5, .46],
  [14, 33, 7, .22], [79, 30, 4, .36], [93, 40, 8, .2], [6, 52, 5, .4],
  [23, 45, 4, .25], [73, 47, 6, .3], [87, 61, 5, .4], [12, 72, 9, .22],
  [35, 76, 4, .3], [68, 73, 5, .2], [91, 82, 7, .24], [49, 4, 4, .3],
  [44, 40, 5, .2], [57, 85, 4, .22],
];

export function StartScreen({ onStart }: { onStart: (consent?: boolean) => void }) {
  const [aiEnabled, setAiEnabled] = useState(false);
  const [aiConsent, setAiConsent] = useState(false);
  const [backNotice, setBackNotice] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    void fetch('/api/config', {signal: controller.signal})
      .then(response => response.ok ? response.json() : null)
      .then(config => { if (!controller.signal.aborted) setAiEnabled(config?.aiEnabled === true); })
      .catch(() => {});
    return () => controller.abort();
  }, []);
  const goBack = () => {
    if (window.history.length > 1) window.history.back();
    else setBackNotice(true);
  };
  return (
    <main className="y2k-intro min-h-dvh bg-linear-to-b from-[#1B2A4A] to-[#0E1628] font-[Pretendard,sans-serif] text-white">
      <div className="relative mx-auto grid min-h-dvh w-full max-w-phone grid-rows-[auto_1fr_auto] overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {particles.map(([x, y, size, opacity], index) => (
            <span key={index} className="y2k-star absolute bg-white"
              style={{ left: `${x}%`, top: `${y}%`, width: size, height: size, opacity, filter: index % 3 === 0 ? "blur(2px)" : "blur(.4px)" }} />
          ))}
        </div>
        <div className="relative px-3 pt-[max(48px,env(safe-area-inset-top))] [@media(max-height:700px)]:pt-4">
          <button type="button" onClick={goBack} aria-label="뒤로 가기"
            className="grid size-11 cursor-pointer place-items-center rounded-xl text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="m14.5 5-7 7 7 7" />
            </svg>
          </button>
        </div>
        <div className="relative flex min-w-0 flex-col items-center px-5 pb-6 pt-7 text-center [@media(max-height:700px)]:pb-3 [@media(max-height:700px)]:pt-3">
          <p className="text-sm font-medium text-white/70">청소년 도박 예방 교육</p>
          <h1 className="mt-2 flex flex-col gap-1 text-[28px] font-bold leading-tight tracking-tight [@media(max-height:700px)]:text-2xl">
            <span className="text-[#A9B8D6]">나의 성향</span>
            <span>테스트</span>
          </h1>
          <p className="mt-4 text-[15px] leading-[1.5] font-normal text-white/60 [@media(max-height:700px)]:text-sm">
            60초 동안 가상 룰렛을 돌려요.<br />
            체험이 끝나면 내가 어떤 선택을 했는지<br className="min-[410px]:hidden" /> 볼 수 있어요.
          </p>
          <div className="mt-9 size-[240px] shrink-0 [@media(max-height:700px)]:mt-2 [@media(max-height:700px)]:size-[160px]">
            <IntroRouletteArt />
          </div>
          <div className="mt-6 flex items-center justify-center gap-1.5 text-[13px] leading-5 text-white/50 [@media(max-height:700px)]:mt-3">
            <svg aria-hidden="true" className="size-4 shrink-0" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
              <circle cx="10" cy="10" r="7.25" /><path d="M10 6v4l2.5 1.5" />
            </svg>
            <p>체험 시간 60초 · 실제 돈은 사용하지 않아요.</p>
          </div>
          {backNotice && <p role="status" className="mt-2 text-xs text-white/70">처음 화면이에요. 창을 닫으면 나갈 수 있어요.</p>}
        </div>
        <footer className="relative px-5 pb-[calc(16px+env(safe-area-inset-bottom,0px))] pt-3">
          {aiEnabled && <div className="mb-3 rounded-xl bg-white/5 p-3 text-left">
            <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-semibold">
              <input type="checkbox" checked={aiConsent} onChange={event => setAiConsent(event.target.checked)} className="size-5 shrink-0 accent-[#3182F6]" aria-describedby="ai-consent-description" />
              AI 분석 사용에 동의해요 (선택)
            </label>
            <p id="ai-consent-description" className="text-xs leading-5 text-white/70">선택하면 가상 금액·숫자·색상·선택 간격의 관찰 기록을 Groq에 보내 분석해요. 이름·연락처는 받지 않아요. 선택하지 않아도 바로 체험할 수 있어요.</p>
            <details className="mt-1 text-xs leading-5 text-white/70"><summary className="cursor-pointer py-2">기록 처리 자세히 보기</summary><p>서버는 분석 결과를 15분, 중복 요청 방지용 식별자와 해시를 24시간 보관해요. 원본 선택 기록은 서버 로그에 남기지 않아요. 이 브라우저 탭에는 다시 보기용 기록이 남아요. Groq는 일반 분석 입력·출력을 기본적으로 보관하지 않지만, 장애 조사나 악용 방지를 위해 일시적으로 보관할 수 있어요.</p><a href="https://console.groq.com/docs/your-data" target="_blank" rel="noreferrer" className="underline">Groq 데이터 처리 안내</a></details>
          </div>}
          <button type="button" onClick={() => onStart(aiEnabled && aiConsent)}
            className="h-14 w-full cursor-pointer rounded-2xl bg-[#3182F6] px-4 text-[17px] font-semibold text-white hover:bg-[#2272E3] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
            테스트 시작하기
          </button>
        </footer>
      </div>
    </main>
  );
}
