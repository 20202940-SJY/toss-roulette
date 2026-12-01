import { useEffect, useRef, useState } from "react";
import { getPersonaNarrative } from "../behaviorNarrative";
import type { SessionData } from "../types";
import { PersonaIllustration } from "./PersonaIllustration";
import { savePersonaCard } from "../savePersonaCard";

const profiles = {
  moth: { name: "불나방형", metaphor: "결과 뒤 커진 선택의 폭" },
  nearMiss: { name: "니어미스형", metaphor: "목표 바로 앞에서 멈춘 순간" },
  strategist: { name: "통제 환상 전략가", metaphor: "반복과 결과를 살펴본 선택" },
  observer: { name: "흐름 읽는 관찰자", metaphor: "일정한 사용 규모와 선택의 간격" },
} as const;

export function MbtiResultCard({ data }: { data: SessionData }) {
  const narrative = getPersonaNarrative(data);
  const profile = narrative.id ? profiles[narrative.id] : { name: "여러 성향이 함께 보여요", metaphor: "동점은 하나의 유형으로 단정하지 않아요" };
  const heading = useRef<HTMLHeadingElement>(null);
  const card = useRef<HTMLElement>(null);
  const saving = useRef(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const handleSave = async () => {
    if (!card.current || saving.current) return;
    saving.current = true;
    setSaveState("saving");
    try {
      await savePersonaCard(card.current, profile.name);
      setSaveState("saved");
    } catch {
      setSaveState("error");
    } finally {
      saving.current = false;
    }
  };
  useEffect(() => { heading.current?.focus({ preventScroll: true }); }, []);
  return (
    <section ref={card} aria-labelledby="persona-heading" className="min-w-0 rounded-3xl border border-report-line bg-report-surface px-4 py-3">
      <p className="text-xs font-semibold text-report-link">나의 도박 성향</p>
      <h1 id="persona-heading" ref={heading} tabIndex={-1} className="mt-1 break-keep text-[22px] leading-tight font-bold tracking-tight outline-none">{profile.name}</h1>
      <div className="mx-auto my-2 w-56 max-w-full min-[375px]:w-[232px] [&>svg]:m-0 [&>svg]:block [&>svg]:h-auto [&>svg]:w-full">
        <PersonaIllustration persona={narrative.id ?? "observer"} />
      </div>
      <p data-card-metaphor className="mt-1 break-keep text-xs leading-snug text-report-muted">{profile.metaphor}</p>
      <p data-card-description className="mt-2 break-keep text-sm leading-relaxed text-report-ink">{narrative.summary}</p>
      <button type="button" onClick={handleSave} disabled={saveState === "saving"}
        className="mt-2 flex min-h-11 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-report-bg px-2 text-sm font-semibold text-report-link enabled:hover:bg-report-soft disabled:cursor-wait">
        <svg aria-hidden="true" className="size-4 shrink-0" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 3v9m-3-3 3 3 3-3M4 13v3h12v-3" />
        </svg>
        {saveState === "saving" ? "카드 이미지 만드는 중" : "성향 카드 이미지 저장"}
      </button>
      <p role="status" className={saveState === "saved" || saveState === "error" ? "mt-1 text-xs text-report-muted" : "sr-only"}>
        {saveState === "error" ? "이미지를 저장하지 못했어요. 다시 눌러 주세요." : saveState === "saved" ? "브라우저에서 PNG 다운로드를 요청했어요." : ""}
      </p>
    </section>
  );
}
