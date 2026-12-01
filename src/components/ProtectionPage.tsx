import type { Ref } from "react";
import { getProtectionAction, protectionFeatures, type ReportRecommendation } from "../reportProtection";

export function ProtectionPage({ mainRecommendation, headingRef, onBack }: {
  mainRecommendation: ReportRecommendation["id"];
  headingRef: Ref<HTMLHeadingElement>;
  onBack: () => void;
}) {
  const alternative = mainRecommendation === "family" ? "allowance" : "family";
  const features = [protectionFeatures.alert, protectionFeatures.report, protectionFeatures[alternative]];

  return (
    <main className="min-h-dvh bg-report-bg text-report-ink scheme-light">
      <div className="mx-auto w-full max-w-phone px-4 pb-8 pt-[max(var(--spacing)*2,env(safe-area-inset-top))]">
        <nav aria-label="리포트 이동" className="mb-3 border-b border-report-line pb-1">
          <button type="button" onClick={onBack} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-2 text-sm font-semibold text-report-link hover:bg-report-soft">
            <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="m12 4-6 6 6 6" /></svg>
            결과로 돌아가기
          </button>
        </nav>
        <header className="px-2 pb-4 pt-2">
          <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-bold tracking-tight outline-none">더 알아보기</h1>
          <p className="mt-1 break-keep text-sm leading-relaxed text-report-muted">송금 전에 확인하거나, 의심 계좌를 신고할 수 있어요.</p>
        </header>
        <ul aria-label="토스와 토스뱅크 기능" className="divide-y divide-report-line rounded-3xl border border-report-line bg-report-surface px-4">
          {features.map((feature) => {
            const action = getProtectionAction(feature);
            return (
              <li key={feature.name} className="py-3">
                <h2 className="text-base font-bold">{feature.name}</h2>
                <p className="mt-1 break-keep text-sm leading-relaxed text-report-muted">{feature.detail}</p>
                <a href={action.href} target="_blank" rel="noopener noreferrer"
                  className="mt-1 inline-flex min-h-11 items-center rounded-lg text-sm font-semibold text-report-link hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-report-link">
                  {action.label}<span aria-hidden="true" className="ml-1">↗</span>
                </a>
                {"guide" in feature && (
                  <>
                    <p className="text-xs leading-relaxed text-report-muted">{feature.path}</p>
                    {action.showGuide && <a href={feature.guide} target="_blank" rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center rounded-lg text-xs font-semibold text-report-link hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-report-link">
                      {feature.name} 공식 안내 보기
                    </a>}
                  </>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}
