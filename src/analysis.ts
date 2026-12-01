import { ANALYSIS_CONFIG, type AxisId, type ProtectionId } from "./analysisConfig";
import { INITIAL_BALANCE, secondsLabel, won } from "./roulette";
import type { SessionState } from "./session";
import type { SessionData } from "./types";

export function summarizeSession(
  state: SessionState,
  ended: NonNullable<SessionState["ended"]>,
): SessionData {
  const rounds = state.rounds;
  let eligibleLossTransitionCount = 0;
  let eligibleGainTransitionCount = 0;
  let amountIncreaseAfterLossCount = 0;
  let amountIncreaseAfterGainCount = 0;

  rounds.slice(1).forEach((round, i) => {
    const previous = rounds[i];
    const increased = round.hypotheticalAmount > previous.hypotheticalAmount;
    if (previous.balanceAfter < previous.balanceBefore) {
      eligibleLossTransitionCount++;
      if (increased) amountIncreaseAfterLossCount++;
    } else if (previous.balanceAfter > previous.balanceBefore) {
      eligibleGainTransitionCount++;
      if (increased) amountIncreaseAfterGainCount++;
    }
  });

  const average = (get: (round: (typeof rounds)[number]) => number) =>
    rounds.length ? rounds.reduce((sum, round) => sum + get(round), 0) / rounds.length : null;
  const numberSelectionCount = rounds.filter((round) => round.selectionMode === "number").length;
  return {
    initialBalance: INITIAL_BALANCE,
    finalBalance: state.balance,
    totalRounds: rounds.length,
    elapsedTime: Math.max(0, ended.at - state.startedAt),
    numberSelectionCount,
    colorSelectionCount: rounds.length - numberSelectionCount,
    averageAmount: average((round) => round.hypotheticalAmount),
    averageAmountRatio: average((round) => round.amountToBalanceRatio),
    maximumAmountRatio: rounds.length
      ? Math.max(...rounds.map((round) => round.amountToBalanceRatio))
      : null,
    averageResponseTime: average((round) => round.responseTimeMs),
    amountIncreaseAfterLossCount,
    amountIncreaseAfterGainCount,
    eligibleLossTransitionCount,
    eligibleGainTransitionCount,
    totalSelectionChanges: rounds.reduce((sum, round) => sum + round.selectionChangeCount, 0),
    terminationReason: ended.reason,
    rounds,
  };
}

export interface Observation {
  id: AxisId;
  label: string;
  value: number | null;
  cases: number;
  evidence: string;
  note: string;
}

const percent = (value: number) => Math.max(0, Math.min(100, value * 100));
const ratio = (count: number, total: number) => (total ? percent(count / total) : null);
export const percentLabel = (ratio: number) => `${+(ratio * 100).toFixed(1)}%`;
const subset = (count: number, total: number) => `${total}회 중 ${count}회`;

const narratives = {
  risk: {
    headline: "불확실성이 높은 숫자 선택을 자주 했어요",
    context: "같은 크기의 여섯 칸 중 숫자 선택은 한 칸, 색상 선택은 세 칸을 포함해요.",
    possibility:
      "이 체험에서는 더 좁은 결과 범위를 자주 선택했어요. 다른 상황에서도 위험을 감수한다는 뜻은 아니에요.",
    tip: "결과가 불확실한 금융 결정을 하기 전, 내가 감수할 수 있는 금액부터 정해 보세요.",
    protection: "limit",
  },
  exposure: {
    headline: "한 번의 선택에 잔액의 큰 부분을 사용했어요",
    context: "매 회차 직전의 가상 잔액을 기준으로, 이번에 사용한 금액의 비중을 비교했어요.",
    possibility: "일부 결과가 잔액에 크게 반영되는 선택이었지만 실제 소비 습관을 뜻하지는 않아요.",
    tip: "송금하기 전에 남는 돈과 필요한 생활비를 확인하고, 한 번에 보낼 한도를 정해 보세요.",
    protection: "limit",
  },
  afterLoss: {
    headline: "손실 뒤에 사용 금액을 높인 경우가 있었어요",
    context: "잔액이 줄어든 회차와 그 직후 회차의 사용 금액을 비교했어요.",
    possibility:
      "금액을 높인 이유는 기록되지 않았어요. 손실을 만회하려는 의도라고 해석하지 않아요.",
    tip: "손실 직후 다시 송금하고 싶다면 잠시 멈추고, 처음 정해 둔 한도와 이유를 다시 확인해 보세요.",
    protection: "pause",
  },
  afterGain: {
    headline: "가상 이익 뒤에 사용 금액을 높인 경우가 있었어요",
    context: "가상 잔액이 늘어난 직후, 다음 회차의 금액이 더 커졌는지 확인했어요.",
    possibility:
      "직전의 이익과 함께 나타난 행동이지만, 이익 때문에 금액이 늘었다고 단정할 수는 없어요.",
    tip: "예상치 못한 돈이 생겼을 때도 평소 정해 둔 금액 기준을 그대로 적용해 보세요.",
    protection: "limit",
  },
  variability: {
    headline: "여러 상황에서 선택 기준이 달라졌어요",
    context: "연속된 회차에서 사용 금액이나 숫자·색상 선택 방식이 바뀌었는지 비교했어요.",
    possibility:
      "다른 선택을 탐색한 것일 수 있어요. 변화가 많다는 사실만으로 좋고 나쁨을 판단하지 않아요.",
    tip: "같은 결정을 반복해야 한다면 금액을 바꾸기 전에 기준을 한 문장으로 적어 보세요.",
    protection: "repeat",
  },
} as const;

export function analyzeSession(data: SessionData) {
  const {
    totalRounds,
    rounds,
    numberSelectionCount,
    averageAmountRatio,
    maximumAmountRatio,
    averageResponseTime,
    eligibleLossTransitionCount,
    eligibleGainTransitionCount,
    amountIncreaseAfterLossCount,
    amountIncreaseAfterGainCount,
  } = data;
  const transitions = Math.max(0, totalRounds - 1);
  const changes = rounds
    .slice(1)
    .filter(
      (round, i) =>
        round.hypotheticalAmount !== rounds[i].hypotheticalAmount ||
        round.selectionMode !== rounds[i].selectionMode,
    ).length;
  const baseline = ANALYSIS_CONFIG.decisionSpeedReferenceMs;
  const details: Record<AxisId, Omit<Observation, "id" | "label">> = {
    risk: {
      value: ratio(numberSelectionCount, totalRounds),
      cases: totalRounds,
      evidence: totalRounds
        ? `전체 선택 ${subset(numberSelectionCount, totalRounds)}가 숫자 선택이었어요.`
        : "확정한 선택이 없어요.",
      note: "숫자 선택 횟수 ÷ 전체 유효 선택 횟수. 위험 감수 성향을 진단하지 않아요.",
    },
    exposure: {
      value: averageAmountRatio === null ? null : percent(averageAmountRatio),
      cases: totalRounds,
      evidence:
        averageAmountRatio === null || maximumAmountRatio === null
          ? "사용 금액을 비교할 자료가 없어요."
          : `가상 잔액 대비 평균 ${percentLabel(averageAmountRatio)}, 최대 ${percentLabel(maximumAmountRatio)}를 사용했어요.`,
      note: "회차마다 사용 금액을 선택 직전 잔액으로 나눈 비율의 평균이에요.",
    },
    afterLoss: {
      value: ratio(amountIncreaseAfterLossCount, eligibleLossTransitionCount),
      cases: eligibleLossTransitionCount,
      evidence: eligibleLossTransitionCount
        ? `손실 뒤 이어진 선택 ${subset(amountIncreaseAfterLossCount, eligibleLossTransitionCount)}에서 금액을 높였어요.`
        : "손실 이후 이어진 선택이 없어요.",
      note: "손실 직후 증액 횟수 ÷ 다음 선택이 있었던 손실 횟수. 손실을 만회하려는 의도는 판단하지 않아요.",
    },
    afterGain: {
      value: ratio(amountIncreaseAfterGainCount, eligibleGainTransitionCount),
      cases: eligibleGainTransitionCount,
      evidence: eligibleGainTransitionCount
        ? `이익 뒤 이어진 선택 ${subset(amountIncreaseAfterGainCount, eligibleGainTransitionCount)}에서 금액을 높였어요.`
        : "이익 이후 이어진 선택이 없어요.",
      note: "이익 직후 증액 횟수 ÷ 다음 선택이 있었던 이익 횟수. 심리적 원인을 단정하지 않아요.",
    },
    speed: {
      value: averageResponseTime === null ? null : percent(1 - averageResponseTime / baseline),
      cases: totalRounds,
      evidence:
        averageResponseTime === null
          ? "확정한 선택이 없어 평균 시간을 계산할 수 없어요."
          : `선택 가능 시점부터 결과 확인까지 평균 ${secondsLabel(averageResponseTime)} 걸렸어요.`,
      note: `${secondsLabel(baseline)}를 기준으로 짧을수록 높게 표시하는 시각화예요. 검증된 심리 기준이 아니며, 빠른 판단을 충동성으로 해석하지 않아요.`,
    },
    variability: {
      value: ratio(changes, transitions),
      cases: transitions,
      evidence: transitions
        ? `연속된 선택 ${subset(changes, transitions)}에서 금액이나 선택 방식이 달라졌어요.`
        : "비교할 연속 선택이 없어요.",
      note: "금액 또는 방식이 바뀐 전환 횟수 ÷ 비교 가능한 전체 전환 횟수. 변화 자체에는 좋고 나쁨이 없어요.",
    },
  };
  const observations: Observation[] = ANALYSIS_CONFIG.axes.map((axis) => ({
    ...axis,
    ...details[axis.id],
  }));
  type FeaturedId = keyof typeof narratives;
  const candidates = (Object.keys(narratives) as FeaturedId[])
    .filter((id) => {
      const { cases, value } = details[id];
      return (
        cases >= ANALYSIS_CONFIG.minimumCases &&
        value !== null &&
        value >= ANALYSIS_CONFIG.featuredMinimums[id]
      );
    })
    .sort((a, b) => (details[b].value ?? 0) - (details[a].value ?? 0));
  const featured = candidates[0];
  const narrative = featured
    ? narratives[featured]
    : {
        headline:
          totalRounds < ANALYSIS_CONFIG.minimumCases
            ? "아직 행동 특징을 말하기에는 관찰이 짧아요"
            : "이번 체험에서 뚜렷한 행동 특징은 없었어요",
        context: totalRounds
          ? `확정한 선택 ${totalRounds}회의 숫자·색상, 가상 금액과 판단 시간을 바탕으로 살펴봤어요.`
          : "결과를 확인한 선택이 없어 해석할 행동 데이터가 없어요.",
        possibility: "짧은 시뮬레이션은 실제 금융 생활에 대한 판단 근거가 아니에요.",
        tip: "송금이나 결제를 결정하기 전에 필요한 금액과 이유를 확인하고, 확신이 없으면 잠시 미뤄 보세요.",
        protection: "pause" as const,
      };
  return {
    observations,
    featured,
    ...narrative,
    observationText: featured
      ? details[featured].evidence
      : totalRounds
        ? `이번 체험에서 ${totalRounds}회 선택했고, 평균 ${won(Math.round(data.averageAmount ?? 0))}을 사용했어요.`
        : "확정된 선택이 없어요.",
    recommendations: [...new Set<ProtectionId>([narrative.protection, "support"])],
  };
}
