import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import { analyzeSession } from "../analysis";
import { ANALYSIS_CONFIG } from "../analysisConfig";
import type { SessionData } from "../types";
import { RadarOverviewSection } from "./RadarOverviewSection";
import { InsufficientDataReport } from "./InsufficientDataReport";
import { MbtiResultCard } from "./MbtiResultCard";
import { TossProtectionAction } from "./TossProtectionAction";
import { BehaviorComparisonSection } from "./BehaviorComparisonSection";
import { RestartTestButton } from "./RestartTestButton";
import { scorePersonas } from "../personaScoring";
import { getReportRecommendation } from "../reportProtection";
import { ProtectionPage } from "./ProtectionPage";

interface ReportProps {
  data: SessionData;
  onRestart: () => void;
  protectionHash?: string;
}

export function BehavioralReport({ data, onRestart, protectionHash }: ReportProps) {
  const analysis = analyzeSession(data);
  const validAxes = analysis.observations.filter(({ value, cases }) =>
    value !== null && Number.isFinite(value) && cases > 0,
  ).length;
  if (data.totalRounds < ANALYSIS_CONFIG.reportMinimumRounds || validAxes < ANALYSIS_CONFIG.reportMinimumValidAxes) {
    return <InsufficientDataReport onRestart={onRestart} rounds={data.rounds.length} />;
  }
  return <CompleteReport data={data} onRestart={onRestart} protectionHash={protectionHash} />;
}

function CompleteReport({ data, onRestart, protectionHash = "#/protection" }: ReportProps) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [showProtection, setShowProtection] = useState(() => window.location.hash === protectionHash);
  const [hasNavigated, setHasNavigated] = useState(showProtection);
  const savedScroll = useRef(0);
  const previousPage = useRef(showProtection);
  const protectionHeading = useRef<HTMLHeadingElement>(null);
  const moreLink = useRef<HTMLAnchorElement>(null);
  const scored = scorePersonas(data);
  const recommendation = getReportRecommendation(data.rounds);

  useEffect(() => {
    const syncLocation = () => {
      const onProtection = window.location.hash === protectionHash;
      if (onProtection) setHasNavigated(true);
      setShowProtection(onProtection);
    };
    const restoration = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    window.addEventListener("popstate", syncLocation);
    window.addEventListener("hashchange", syncLocation);
    return () => {
      window.history.scrollRestoration = restoration;
      window.removeEventListener("popstate", syncLocation);
      window.removeEventListener("hashchange", syncLocation);
    };
  }, [protectionHash]);

  useLayoutEffect(() => {
    if (showProtection) {
      window.scrollTo(0, 0);
      protectionHeading.current?.focus({ preventScroll: true });
    } else if (previousPage.current) {
      window.scrollTo(0, savedScroll.current);
      moreLink.current?.focus({ preventScroll: true });
    }
    previousPage.current = showProtection;
  }, [showProtection]);

  const openProtection = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    savedScroll.current = window.scrollY;
    window.history.pushState({ rouletteProtection: true }, "", protectionHash);
    setHasNavigated(true);
    setShowProtection(true);
  };

  const backToReport = () => {
    if (window.history.state?.rouletteProtection) {
      window.history.back();
    } else {
      const returnHash = protectionHash.slice(0, -"/protection".length);
      window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search + (returnHash === "#" ? "" : returnHash));
      setShowProtection(false);
    }
  };

  return (
    <>
      <main hidden={showProtection} className={`min-h-dvh bg-report-bg text-report-ink scheme-light ${hasNavigated && !showProtection ? "page-enter" : ""}`}>
        <div className="mx-auto grid w-full max-w-phone gap-2 px-4 min-[375px]:gap-3 pb-[max(var(--spacing)*8,env(safe-area-inset-bottom))] pt-[max(var(--spacing)*2,env(safe-area-inset-top))]">
          <header className="flex min-h-8 items-center px-4">
            <p className="text-sm font-bold">행동 관찰 리포트</p>
          </header>
          <MbtiResultCard data={data} />
          <section aria-label="내 선택 자세히 보기" className="min-w-0">
            <button type="button" aria-expanded={detailsOpen} aria-controls="report-selection-details"
              onClick={() => setDetailsOpen((open) => !open)}
              className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-report-line bg-report-surface px-4 text-left text-sm font-semibold hover:bg-report-soft">
              내 선택 자세히 보기
              <svg aria-hidden="true" viewBox="0 0 20 20" className={`size-4 shrink-0 text-report-muted ${detailsOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="m5 8 5 5 5-5" /></svg>
            </button>
            <div id="report-selection-details" aria-hidden={!detailsOpen} inert={!detailsOpen}
              className={`interaction-disclosure grid ${detailsOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
              <div className="min-h-0 overflow-hidden">
                <div className="mt-2 grid gap-2">
                <RadarOverviewSection observations={scored.observations} />
                <BehaviorComparisonSection data={data} />
                </div>
              </div>
            </div>
          </section>
          <TossProtectionAction recommendation={recommendation} />
          <a ref={moreLink} href={protectionHash} onClick={openProtection}
            className="flex min-h-11 items-center justify-between rounded-xl border border-report-line bg-report-surface px-4 text-sm font-semibold text-report-link hover:bg-report-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-report-link">
            더 알아보기
            <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="m8 5 5 5-5 5" /></svg>
          </a>
          <RestartTestButton onRestart={onRestart} label="다시 체험하기" />
          <footer className="px-1 text-center text-xs leading-relaxed text-report-muted">
            {scored.warning && <p>기록에서 확인한 경향만 참고해 주세요.</p>}
            <p>교육용 시뮬레이션이에요. 중독 위험을 진단하지 않아요.</p>
          </footer>
        </div>
      </main>
      {showProtection && (
        <div className="page-enter">
          <ProtectionPage mainRecommendation={recommendation.id} headingRef={protectionHeading} onBack={backToReport} />
        </div>
      )}
    </>
  );
}
