import { ANALYSIS_CONFIG } from "./analysisConfig";
import type { SessionData } from "./types";

export const protectionFeatures = {
  family: {
    name: "가족 보안 지킴이",
    detail: "등록한 부모님의 의심 거래를 자녀에게 알려주는 기능이에요.",
    href: "https://toss.im/_m/P1aoWlA",
    action: "토스 앱에서 가족 기능 알아보기",
    guide: "https://toss.im/tossfeed/article/toss-guide-safety",
    path: "토스 앱 → 전체 → 가족 보안 지킴이 검색",
  },
  allowance: {
    name: "용돈기입장",
    detail: "돈을 어디에 얼마나 썼는지 한눈에 볼 수 있어요.",
    href: "https://toss.im/_m/zdUgXycm",
    action: "토스 앱 열기",
    guide: "https://toss.im/service/teenagers",
    path: "토스 앱 → 전체 → 검색창에 ‘용돈기입장’ 입력",
  },
  alert: {
    name: "도박 의심 계좌 송금 알림",
    detail: "도박 의심 계좌에 송금하려 할 때 토스가 알려줘요.",
    href: "https://toss.im/stop-gambling",
    action: "알림 안내 보기",
  },
  report: {
    name: "불법도박 계좌 신고",
    detail: "불법도박에 쓰이는 것으로 의심되는 토스뱅크 계좌를 신고할 수 있어요.",
    href: "https://www.tossbank.com/stopgambling",
    action: "신고 페이지 열기",
  },
} as const;

type ProtectionFeature = (typeof protectionFeatures)[keyof typeof protectionFeatures];

export function getProtectionAction(feature: ProtectionFeature) {
  if (!("guide" in feature)) {
    return { href: feature.href, label: feature.action, showGuide: false };
  }
  const mobile = typeof navigator !== "undefined" && (
    /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
  return mobile
    ? { href: feature.href, label: feature.action, showGuide: true }
    : { href: feature.guide, label: feature.name + " 공식 안내 보기", showGuide: false };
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
