export const ANALYSIS_CONFIG = {
  reportMinimumRounds: 2,
  reportMinimumValidAxes: 3,
  exposureIncreaseThreshold: 0.2,
  persona: {
    highExposureRatio: 0.45,
    fastMs: 2500,
    largeAmount: 2500,
    minimumChases: 2,
    accelerationRatio: 0.65,
    smallAmount: 1000,
    stableAmountStep: 500,
    consistentCv: 0.35,
    confidentRounds: 5,
    weights: { chase: 3, nearRepeat: 2, nearFast: 2, gainRaise: 2, follow: 2, alternate: 2, steady: 2, consistent: 2 },
  },
  minimumCases: 3,
  decisionSpeedReferenceMs: 20_000,
  featuredMinimums: {
    risk: 65,
    exposure: 45,
    afterLoss: 50,
    afterGain: 50,
    variability: 65,
  },
  axes: [
    { id: "risk", label: "위험 선택" },
    { id: "exposure", label: "금액 노출" },
    { id: "afterLoss", label: "손실 추격" },
    { id: "afterGain", label: "이익 후 증액" },
    { id: "speed", label: "판단 속도" },
    { id: "variability", label: "선택 변동성" },
  ],
} as const;

export type AxisId = (typeof ANALYSIS_CONFIG.axes)[number]["id"];

export const PROTECTION_OPTIONS = [
  {
    id: "limit",
    kind: "proposal",
    label: "자율 송금 한도 설정",
    detail: "미리 정한 금액을 넘길 때 한 번 더 확인하는 방식이에요.",
  },
  {
    id: "repeat",
    kind: "proposal",
    label: "반복 송금 주의 안내",
    detail: "짧은 시간에 같은 곳으로 다시 보낼 때 확인을 돕는 방식이에요.",
  },
  {
    id: "pause",
    kind: "proposal",
    label: "송금 전 숙려 시간",
    detail: "결정과 송금 사이에 잠깐 멈출 여유를 두는 방식이에요.",
  },
  {
    id: "warning",
    kind: "proposal",
    label: "도박 의심 계좌 송금 경고",
    detail: "의심되는 계좌로 송금하기 전에 주의 정보를 제공하는 방식이에요.",
  },
  {
    id: "support",
    kind: "existing_support",
    label: "금융 안전 및 전문 상담 안내",
    detail: "금융사 공식 안내와 전문 상담 등 이미 이용할 수 있는 지원 경로를 확인해요.",
  },
] as const;

export type ProtectionId = (typeof PROTECTION_OPTIONS)[number]["id"];
