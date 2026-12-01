import { getComparisonNarratives } from "../behaviorNarrative";
import type { SessionData } from "../types";

export function BehaviorComparisonSection({ data }: { data: SessionData }) {
  const evidence = getComparisonNarratives(data);
  const sections = [
    { id: "caution", title: "흔들렸던 순간", sentences: evidence.caution },
    { id: "steady", title: "잘 버텨낸 순간", sentences: evidence.steady },
  ];
  return (
    <section aria-label="선택 행동 비교" className="rounded-3xl border border-report-line bg-report-surface p-4 sm:p-5">
      <h2 className="text-lg font-bold tracking-tight">내 선택에서 갈린 두 장면</h2>
      <p className="mt-1 text-sm leading-relaxed text-report-muted">표현은 이번 선택의 비교를 위한 것이며 개인을 평가하지 않아요.</p>
      <div className="mt-3 grid gap-3">
        {sections.map(({ id, title, sentences }) => (
          <section key={id} aria-label={title} className="rounded-2xl border border-report-line bg-report-bg/55 p-3">
            <h3 className="text-sm font-bold">{title}</h3>
            <ul className="mt-2 grid gap-3">
              {sentences.map((item, index) => (
                <li key={index} className="flex min-w-0 items-start gap-2 text-sm leading-relaxed text-report-ink">
                  <span aria-hidden="true" className="shrink-0">-</span>
                  <span className="min-w-0 break-words">{item}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </section>
  );
}
