import { getSummaryFallback } from "../reportEvidence";
import type { SessionData } from "../types";

export interface AiSummaryParagraphCardProps {
  data: SessionData;
  /** Optional future integration slot. This component never requests or sends data. */
  summaryText?: string | null;
}

export function AiSummaryParagraphCard({ data, summaryText }: AiSummaryParagraphCardProps) {
  const supplied = summaryText?.trim();
  return (
    <section aria-label="한 문단 행동 요약" className="rounded-3xl border border-report-line bg-report-surface p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold tracking-tight">이번 선택을 한 문단으로</h2>
        <span className="rounded-full bg-report-soft px-2 py-1 text-xs font-semibold text-report-link">{supplied ? "제공된 요약" : "규칙 기반 데모"}</span>
      </div>
      <p className="mt-3 whitespace-pre-line break-words text-sm leading-relaxed [overflow-wrap:anywhere]">{supplied || getSummaryFallback(data)}</p>
      {!supplied && <p className="mt-2 text-xs leading-relaxed text-report-muted">현재는 실제 관찰값을 규칙 기반으로 요약해요. 향후 AI 요약을 연결할 수 있는 영역입니다.</p>}
    </section>
  );
}
