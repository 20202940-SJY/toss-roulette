import { getProtectionAction, protectionFeatures, type ReportRecommendation } from "../reportProtection";

export function TossProtectionAction({ recommendation }: { recommendation: ReportRecommendation }) {
  const feature = protectionFeatures[recommendation.id];
  const action = getProtectionAction(feature);
  return (
    <section aria-labelledby="protection-heading" className="rounded-3xl border border-report-line bg-report-surface px-4 py-3">
      <p id="protection-heading" className="text-xs font-semibold text-report-link">나에게 맞는 토스 기능</p>
      <h2 className="mt-1 text-xl font-bold tracking-tight">{feature.name}</h2>
      <p className="mt-1 break-keep text-sm leading-relaxed text-report-muted">{recommendation.reason}</p>
      <a href={action.href} target="_blank" rel="noopener noreferrer" aria-describedby="protection-path"
        className="mt-2 flex min-h-12 items-center justify-center gap-1.5 rounded-xl bg-report-link px-3 py-2 text-center text-sm font-bold text-white hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-report-link">
        {action.label}
        <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 11l6-6M5 5h6v6" />
        </svg>
      </a>
      <p id="protection-path" className="mt-2 break-keep text-xs leading-relaxed text-report-muted">{feature.path}</p>
      {action.showGuide && <a href={feature.guide} target="_blank" rel="noopener noreferrer"
        className="inline-flex min-h-11 items-center rounded-md text-sm font-semibold text-report-link hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-report-link">
        {feature.name} 공식 안내 보기
      </a>}
    </section>
  );
}
