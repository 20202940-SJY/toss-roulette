import { useState } from "react";
import type { Observation } from "../analysis";
import type { AxisId } from "../analysisConfig";
import { RadarChart } from "./RadarChart";

export function RadarOverviewSection({ observations, initialAxis = "risk" }: {
  observations: readonly Observation[];
  initialAxis?: AxisId;
}) {
  const [active, setActive] = useState<AxisId>(initialAxis);
  return (
    <section aria-label="행동 관찰 지표" className="rounded-3xl border border-report-line bg-report-surface p-4 sm:p-5">
      <h2 className="text-lg font-bold tracking-tight">나의 도박 성향 한 눈에 보기</h2>
      <p className="mt-1 text-xs leading-relaxed text-report-muted">숫자는 0~100으로 표현한 관찰값이에요. 항목을 누르면 계산 근거를 볼 수 있어요.</p>
      <RadarChart observations={observations} active={active} onSelect={setActive} />
    </section>
  );
}
