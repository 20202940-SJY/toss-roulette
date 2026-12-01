import { ANALYSIS_CONFIG } from "./analysisConfig";
import { analyzeSession, percentLabel } from "./analysis";
import { signedWon, won } from "./roulette";
import type { SessionData } from "./types";

export interface ComparisonEvidence {
  id: string;
  text: string;
  roundIds: readonly string[];
}

export function getBehaviorComparison(data: SessionData) {
  const caution: ComparisonEvidence[] = [];
  const steady: ComparisonEvidence[] = [];
  data.rounds.slice(1).forEach((round, i) => {
    const previous = data.rounds[i];
    const roundIds = [previous.roundId, round.roundId];
    const transition = `${i + 1}→${i + 2}회`;
    if (round.amountToBalanceRatio - previous.amountToBalanceRatio >= ANALYSIS_CONFIG.exposureIncreaseThreshold) {
      caution.push({
        id: `ratio-${round.roundId}`, roundIds,
        text: `${transition}: 잔액 대비 사용 비율이 ${percentLabel(previous.amountToBalanceRatio)}에서 ${percentLabel(round.amountToBalanceRatio)}로 높아졌어요.`,
      });
    }
    if (previous.balanceAfter < previous.balanceBefore) {
      const increased = round.hypotheticalAmount > previous.hypotheticalAmount;
      (increased ? caution : steady).push({
        id: `loss-${round.roundId}`, roundIds,
        text: `${transition}: 가상 잔액 감소 뒤 금액을 ${won(previous.hypotheticalAmount)}에서 ${won(round.hypotheticalAmount)}으로 ${increased ? "높였어요. 만회 의도는 알 수 없어요." : "유지하거나 낮췄어요. 이유는 기록되지 않았어요."}`,
      });
    }
    if (round.hypotheticalAmount === previous.hypotheticalAmount && round.selectionMode === previous.selectionMode) {
      steady.push({
        id: `stable-${round.roundId}`, roundIds,
        text: `${transition}: 사용 금액 ${won(round.hypotheticalAmount)}과 ${round.selectionMode === "number" ? "숫자" : "색상"} 선택 방식을 유지했어요.`,
      });
    }
  });
  return { caution, steady };
}

export function getSummaryFallback(data: SessionData) {
  const analysis = analyzeSession(data);
  return `이번 체험에서 ${data.totalRounds}회 선택했고, 가상 잔액은 ${won(data.initialBalance)}에서 ${won(data.finalBalance)}으로 ${signedWon(data.finalBalance - data.initialBalance)} 변했어요. ${
    analysis.featured ? analysis.observationText : data.averageAmountRatio === null
      ? "평균 사용 비율을 계산할 자료가 없어요."
      : `회차별 잔액 대비 평균 ${percentLabel(data.averageAmountRatio)}를 사용했어요.`
  } 짧은 가상 체험의 관찰이며 성격이나 중독 위험에 대한 진단은 아니에요.`;
}
