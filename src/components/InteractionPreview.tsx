import { useRef, useState, type ReactNode } from "react";
import { PrimaryButton } from "./PrimaryButton";
import { ResultEffectOverlay, type ResultEffect } from "./RoundEffects";

export function InteractionPreview({ renderFlow }: { renderFlow: () => ReactNode }) {
  const [fullFlow, setFullFlow] = useState(false);
  const [effect, setEffect] = useState<ResultEffect>();
  const [sample, setSample] = useState<string>();
  const sequence = useRef(0);
  const play = (kind: ResultEffect["kind"]) => {
    setEffect({ id: `preview-${++sequence.current}`, kind });
    setSample(kind === "win" ? "일치 효과 샘플" : "불일치 효과 샘플");
  };

  if (fullFlow) return renderFlow();
  return (
    <main className="min-h-dvh bg-app px-5 py-8 text-ink">
      <div className="mx-auto grid max-w-phone gap-5">
        <header>
          <p className="text-xs font-semibold text-selection">INTERACTION PREVIEW</p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight">인터랙션 검토</h1>
          <p className="mt-2 break-keep text-sm leading-relaxed text-muted">효과와 전체 흐름을 따로 확인해요. 여기서 한 선택은 실제 체험 기록에 저장되지 않아요.</p>
        </header>
        <div className="grid gap-2 rounded-2xl border border-line bg-surface p-4">
          <button type="button" onClick={() => play("win")} className="min-h-11 cursor-pointer rounded-xl border border-rim px-3 text-sm font-semibold hover:bg-recess">당첨 효과 재생</button>
          <button type="button" onClick={() => play("miss")} className="min-h-11 cursor-pointer rounded-xl border border-rim px-3 text-sm font-semibold hover:bg-recess">미당첨 효과 재생</button>
          <p role="status" className="min-h-5 text-center text-xs text-muted">{sample}</p>
        </div>
        <PrimaryButton onClick={() => setFullFlow(true)}>전체 흐름 체험하기</PrimaryButton>
      </div>
      {effect && <ResultEffectOverlay key={effect.id} effect={effect} />}
    </main>
  );
}
