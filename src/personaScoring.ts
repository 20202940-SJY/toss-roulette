import { ANALYSIS_CONFIG } from "./analysisConfig";
import type { Observation } from "./analysis";
import type { RoundData, SessionData } from "./types";
import { WHEEL } from "./roulette";

export type ScoredPersona = "moth" | "nearMiss" | "strategist" | "observer";

export function nearMissDetails(round: RoundData) {
  const selected = WHEEL.findIndex(({ number }) => number === round.selectedOption);
  const actual = WHEEL.findIndex(({ number }) => number === round.displayedOutcome.number);
  const missed = round.balanceAfter < round.balanceBefore && round.selectionMode === "number";
  const distance = (selected - actual + WHEEL.length) % WHEEL.length;
  return {
    adjacentSector: missed && selected >= 0 && (distance === 1 || distance === WHEEL.length - 1),
    sameColorMiss: missed && selected >= 0 && WHEEL[selected].color === round.displayedOutcome.color,
  };
}

export function scorePersonas(data: SessionData) {
  const c = ANALYSIS_CONFIG.persona;
  const scores: Record<ScoredPersona, number> = { moth: 0, nearMiss: 0, strategist: 0, observer: 0 };
  const pairs = data.rounds.slice(1).map((current, i) => ({ previous: data.rounds[i], current, i }));
  const response = (round: RoundData) => round.sincePreviousEndMs ?? round.responseTimeMs;
  let chases = 0, nearCases = 0, nearReactions = 0, gainRaises = 0, follows = 0, alternates = 0, steady = 0;
  const times = pairs.map(({ current }) => response(current));
  const mean = times.length ? times.reduce((a, b) => a + b, 0) / times.length : null;
  const cv = mean === null ? null : mean === 0 ? 0 : Math.sqrt(times.reduce((sum, t) => sum + (t - mean) ** 2, 0) / times.length) / mean;
  for (const { previous, current, i } of pairs) {
    const loss = previous.balanceAfter < previous.balanceBefore;
    const raised = current.hypotheticalAmount > previous.hypotheticalAmount;
    const time = response(current);
    const escalated = (raised && current.hypotheticalAmount >= c.largeAmount) ||
      (previous.selectionMode === "color" && current.selectionMode === "number");
    if (loss && time <= c.fastMs && escalated) chases++;
    const near = nearMissDetails(previous);
    if (near.adjacentSector || near.sameColorMiss) {
      nearCases++;
      const pastTimes = data.rounds.slice(0, i + 1).map((round, j) => j ? response(round) : round.responseTimeMs);
      const baseline = pastTimes.reduce((a, b) => a + b, 0) / pastTimes.length;
      const faster = baseline > 0 && time < baseline * c.accelerationRatio;
      const repeatedNumber = current.selectionMode === "number" && previous.selectionMode === "number";
      if (faster || repeatedNumber) {
        nearReactions++;
        scores.nearMiss += Number(faster) * c.weights.nearFast + Number(repeatedNumber) * c.weights.nearRepeat;
      }
    }
    if (previous.balanceAfter > previous.balanceBefore && raised) { gainRaises++; scores.strategist += c.weights.gainRaise; }
    const followsResult = current.selectionMode === "number" ? current.selectedOption === previous.displayedOutcome.number
      : current.selectedOption === previous.displayedOutcome.color;
    const changed = previous.selectionMode !== current.selectionMode || previous.selectedOption !== current.selectedOption;
    if (followsResult && changed) { follows++; scores.strategist += c.weights.follow; }
    const before = data.rounds[i - 1];
    if (before && current.selectionMode === previous.selectionMode && current.selectionMode === before.selectionMode &&
      current.selectedOption === before.selectedOption && changed && raised) {
      alternates++; scores.strategist += c.weights.alternate;
    }
    if (!escalated && Math.abs(current.hypotheticalAmount - previous.hypotheticalAmount) <= c.stableAmountStep) {
      steady++; scores.observer += c.weights.steady;
      if (current.hypotheticalAmount <= c.smallAmount) scores.observer++;
    }
  }
  // One isolated reaction cannot produce a pursuit-persona score.
  if (chases >= c.minimumChases) scores.moth = chases * c.weights.chase;
  if (cv !== null && times.length >= 2 && cv <= c.consistentCv) scores.observer += c.weights.consistent;
  const maximum = Math.max(...Object.values(scores));
  const tied = (Object.keys(scores) as ScoredPersona[]).filter((key) => scores[key] === maximum);
  // Do not assign arbitrary winners by array order or randomness.
  const id = maximum > 0 && tied.length === 1 ? tied[0] : null;
  const pct = (count: number, total: number) => total ? Math.min(100, count / total * 100) : null;
  const variability = pairs.length ? pairs.reduce((sum, { current, previous }) =>
    sum + Math.min(1, Math.abs(current.hypotheticalAmount - previous.hypotheticalAmount) / Math.max(current.hypotheticalAmount, previous.hypotheticalAmount)), 0) / pairs.length * 100 : null;
  const observations: Observation[] = [
    { id: "risk", label: "충동성", value: pct(chases, pairs.length), cases: pairs.length,
      evidence: `손실 뒤 빠른 고액 증액·숫자 전환이 ${chases}회 있었어요.`, note: `${c.fastMs / 1000}초 이내 확정과 ${c.largeAmount}원 이상 증액 또는 2x→6x 전환을 함께 확인해요. 충동성 진단이 아니에요.` },
    { id: "exposure", label: "니어미스 반응", value: pct(nearReactions, nearCases), cases: nearCases,
      evidence: `인접 칸·같은 색 빗나감 뒤 비교 가능한 ${nearCases}회 중 ${nearReactions}회에서 반응이 나타났어요.`, note: `반응 간격이 이전 평균의 ${c.accelerationRatio * 100}% 미만이거나 숫자 선택을 이어간 경우예요. 아깝다는 감정은 확인하지 않아요.` },
    { id: "afterLoss", label: "패턴·통제 추구", value: pct(gainRaises + follows + alternates, pairs.length * 3), cases: pairs.length,
      evidence: `이익 뒤 증액 ${gainRaises}회, 직전 결과로 변경 ${follows}회, 교차 선택·증액 ${alternates}회예요.`, note: "세 행동 빈도의 평균이에요. 실제 규칙을 믿거나 통제하려 했다는 뜻은 아니에요." },
    { id: "afterGain", label: "베팅 변동성", value: variability, cases: pairs.length,
      evidence: `비교 가능한 금액 전환은 ${pairs.length}회예요.`, note: "연속 사용 금액 차이를 두 금액 중 큰 값으로 나눈 비율의 평균이에요. 가상 금액만 사용해요." },
    { id: "speed", label: "속도 일관성", value: cv === null || times.length < 2 ? null : Math.max(0, 1 - cv) * 100, cases: times.length,
      evidence: mean === null ? "비교할 반응 간격이 없어요." : `직전 라운드 종료부터 다음 확정까지 평균 ${+(mean / 1000).toFixed(1)}초였어요.`, note: "반응 간격의 표준편차÷평균을 1에서 빼 시각화해요. 심리 검증 기준이 아니에요." },
    { id: "variability", label: "자기조절 유지", value: pct(steady, pairs.length), cases: pairs.length,
      evidence: `급격한 상향 없이 금액 차이를 ${c.stableAmountStep}원 이내로 유지한 전환은 ${steady}회예요.`, note: "일정한 가상 사용 규모의 빈도이며 감정 조절 능력을 진단하지 않아요." },
  ];
  const warning = data.rounds.length < c.confidentRounds
    ? "플레이 기록이 적어 성향 판단이 정확하지 않을 수 있어요"
    : id === null ? "유형 점수가 같거나 뚜렷한 특징이 없어 한 가지 성향으로 정하지 않았어요." : null;
  return { id, scores, tied, chases, nearReactions, gainRaises, follows, steady, cv, observations, warning };
}
