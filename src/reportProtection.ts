import { ANALYSIS_CONFIG } from "./analysisConfig";
import type { SessionData } from "./types";
import { TOSS_CATALOG, visitorPlatform, type FeatureId } from './toss/links';
import { resolveTossAction } from './toss/resolveAction';

export const protectionFeatures = TOSS_CATALOG.features;

type ProtectionFeature = (typeof protectionFeatures)[keyof typeof protectionFeatures];

export function getProtectionAction(feature: ProtectionFeature) {
  const id = (Object.keys(protectionFeatures) as FeatureId[]).find(id => protectionFeatures[id] === feature);
  if (!id) throw new Error('Unknown protection feature');
  const action = resolveTossAction(id, visitorPlatform(), TOSS_CATALOG);
  return {...action.primary,showGuide:action.primary.kind.startsWith('app-')};
}

export function getReportRecommendation(rounds: SessionData["rounds"]) {
  let raisedAfterLoss = false;
  let quickAfterLoss = false;
  let keptAmount = false;
  let changedChoice = false;

  rounds.slice(1).forEach((current, index) => {
    const previous = rounds[index];
    if (previous.balanceAfter < previous.balanceBefore) {
      raisedAfterLoss ||= current.hypotheticalAmount > previous.hypotheticalAmount;
      quickAfterLoss ||= (current.sincePreviousEndMs ?? current.responseTimeMs) <= ANALYSIS_CONFIG.persona.fastMs;
    }
    keptAmount ||= current.hypotheticalAmount === previous.hypotheticalAmount;
    changedChoice ||= current.selectionMode !== previous.selectionMode || current.selectedOption !== previous.selectedOption;
  });

  if (raisedAfterLoss || quickAfterLoss) {
    return {
      id: "family",
      reason: raisedAfterLoss
        ? "손실 뒤 금액을 높인 기록이 있어, 가족과 의심 거래를 함께 확인하는 기능을 추천해요."
        : "손실 뒤 빠르게 다시 선택한 기록이 있어, 가족과 의심 거래를 함께 확인하는 기능을 추천해요.",
    } as const;
  }

  return {
    id: "allowance",
    reason: keptAmount
      ? "같은 금액을 유지한 기록처럼, 평소 지출도 기록으로 돌아볼 수 있어요."
      : changedChoice
        ? "다른 숫자나 색을 골라 본 것처럼, 평소 지출도 내역을 보며 비교할 수 있어요."
        : "한 가지 행동이 두드러지지 않아, 평소 지출을 살펴볼 수 있는 기능을 추천해요.",
  } as const;
}

export type ReportRecommendation = ReturnType<typeof getReportRecommendation>;
