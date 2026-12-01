import { ANALYSIS_CONFIG } from "./analysisConfig";
import type { SessionData } from "./types";
import { WHEEL } from "./roulette";
import { nearMissDetails, scorePersonas } from "./personaScoring";

export type PersonaId = "moth" | "nearMiss" | "strategist" | "observer";

function stoppedBeforeTarget(target: unknown, result: number) {
  const targetIndex = WHEEL.findIndex(({ number }) => number === target);
  return targetIndex >= 0 && WHEEL[(targetIndex - 1 + WHEEL.length) % WHEEL.length].number === result;
}

export function observePatterns(data: SessionData) {
  const pairs = data.rounds.slice(1).map((current, i) => ({ previous: data.rounds[i], current }));
  const lossPairs = pairs.filter(({ previous }) => previous.balanceAfter < previous.balanceBefore);
  const gainPairs = pairs.filter(({ previous }) => previous.balanceAfter > previous.balanceBefore);
  const increases = (pairsToCheck: typeof pairs) => pairsToCheck.filter(({ previous, current }) => current.hypotheticalAmount > previous.hypotheticalAmount);
  const lossIncreases = increases(lossPairs);
  const gainIncreases = increases(gainPairs);
  const lossColorFollows = lossPairs.filter(({ previous, current }) =>
    current.selectionMode === "color" && current.selectedOption === previous.displayedOutcome.color,
  );
  // One preceding sector in the actual clockwise wheel order, including wrap-around.
  const adjacentLossFollowups = lossPairs.filter(({ previous, current }) =>
    previous.selectionMode === "number" &&
    typeof previous.selectedOption === "number" &&
    stoppedBeforeTarget(previous.selectedOption, previous.displayedOutcome.number) &&
    (current.hypotheticalAmount > previous.hypotheticalAmount || current.selectedOption !== previous.selectedOption),
  );
  const stable = pairs.filter(({ previous, current }) =>
    current.hypotheticalAmount === previous.hypotheticalAmount && current.selectionMode === previous.selectionMode,
  );
  const nonIncreasing = [...lossPairs, ...gainPairs].filter(({ previous, current }) =>
    current.hypotheticalAmount <= previous.hypotheticalAmount,
  );
  const revisions = data.rounds.reduce((sum, round) => sum + round.selectionChangeCount, 0);
  const changedChoices = pairs.filter(({ previous, current }) =>
    current.selectionMode !== previous.selectionMode || current.selectedOption !== previous.selectedOption,
  );
  const repeatedChoices = pairs.filter(({ previous, current }) =>
    current.selectionMode === previous.selectionMode && current.selectedOption === previous.selectedOption,
  );
  const highExposure = data.rounds.filter((round) => round.amountToBalanceRatio >= ANALYSIS_CONFIG.persona.highExposureRatio);
  return { pairs, lossPairs, gainPairs, lossIncreases, gainIncreases, lossColorFollows, adjacentLossFollowups, stable, nonIncreasing, revisions, highExposure, changedChoices, repeatedChoices };
}

export function getPersonaNarrative(data: SessionData) {
  const result = scorePersonas(data);
  let evidence = `${data.totalRounds}번 선택했고, 그중 숫자를 고른 건 ${data.numberSelectionCount}번이었어요.`;
  if (result.id === "moth") {
    evidence = `가상 잔액이 줄어든 뒤 빠르게 금액을 높이거나 숫자 선택으로 바꾼 적이 ${result.chases}번 있었어요.`;
  } else if (result.id === "nearMiss") {
    const index = data.rounds.slice(0, -1).findIndex((round) => {
      const near = nearMissDetails(round);
      return near.adjacentSector || near.sameColorMiss;
    });
    if (index >= 0) {
      const round = data.rounds[index];
      const nextChoice = data.rounds[index + 1].selectionMode === "number" ? "다음에도 숫자를" : "다음에는 색을";
      evidence = `${round.selectedOption}번을 골랐을 때 ${round.displayedOutcome.number}번이 나왔고, ${nextChoice} 골랐어요.`;
    }
  } else if (result.id === "strategist" && result.gainRaises > 0) {
    evidence = `가상 잔액이 늘어난 뒤 다음 금액을 높인 적이 ${result.gainRaises}번 있었어요.`;
  } else if (result.id === "strategist" && result.follows > 0) {
    evidence = `바로 전에 나온 숫자나 색으로 선택을 바꾼 적이 ${result.follows}번 있었어요.`;
  } else if (result.id === "observer" && result.steady > 0) {
    evidence = `연달아 비슷한 금액을 고른 경우가 ${result.steady}번 있었어요.`;
  }
  const summary = `이번 체험에서는 ${evidence}`;
  return { ...result, summary, description: `${summary} 선택 기록으로 살펴본 결과이며, 감정이나 중독 위험을 판단하지 않아요.` };
}

export function getComparisonNarratives(data: SessionData): { caution: readonly [string, string]; steady: readonly [string, string] } {
  const p = observePatterns(data);
  const caution: readonly [string, string] = [
    p.lossColorFollows.length
      ? "잔액 감소 뒤 직전 결과의 색상을 따라 고른 전환이 있었지만, 그 결과가 다음 결과를 예측한다고 믿었는지는 알 수 없어요."
      : p.adjacentLossFollowups.length
        ? "목표 바로 앞 칸에서 멈춘 뒤 선택이나 금액을 바꿨지만, 아까움 때문에 바꿨는지는 기록되지 않았어요."
        : p.changedChoices.length
          ? "회차 사이에 다른 선택을 탐색했지만, 특정 결과나 패턴에 끌려 바꿨다고 판단할 근거는 적어요."
          : "직전 결과를 따라가거나 목표 앞 칸에서 멈춘 뒤 선택을 바꾼 사례는 확인되지 않았어요.",
    p.gainIncreases.length
      ? "가상 잔액이 늘어난 뒤 다음 회차의 사용 금액도 커졌지만, 이익 때문에 과열됐다고 단정하지 않아요."
      : p.lossIncreases.length
        ? "가상 잔액 감소 뒤 사용 금액을 높였지만, 손실을 만회하려던 선택인지는 알 수 없어요."
        : p.highExposure.length
          ? "일부 회차에서 잔액의 큰 부분을 사용해 결과에 따른 변화 폭이 컸지만, 몰입 의도는 확인할 수 없어요."
          : "결과 직후 증액이나 높은 비율의 사용은 두드러지지 않아, 선택 규모가 커진 사례를 충분히 관찰하지 못했어요.",
  ];
  const cautiousPairs = p.pairs.filter(({ previous, current }) =>
    current.hypotheticalAmount <= previous.hypotheticalAmount &&
    current.amountToBalanceRatio - previous.amountToBalanceRatio < ANALYSIS_CONFIG.exposureIncreaseThreshold,
  );
  const steady: readonly [string, string] = [
    p.stable.length
      ? "연속된 회차에서 금액과 선택 방식을 함께 유지한 구간이 있었지만, 미리 정한 기준이었는지는 알 수 없어요."
      : p.repeatedChoices.length
        ? "직전 결과와 관계없이 같은 숫자나 색상을 다시 고른 구간이 있었지만, 감정을 조절한 선택이라고 단정하지 않아요."
        : "같은 선택과 금액을 유지한 사례는 적어, 자신만의 기준을 지켰는지 확인하기 어려워요.",
    cautiousPairs.length
      ? "금액을 높이지 않고 잔액 대비 사용 비율의 급격한 상승도 피한 전환이 있었지만, 무작위성을 의식했는지는 알 수 없어요."
      : p.nonIncreasing.length
        ? "직전 결과 뒤 금액을 유지하거나 낮춘 구간이 있었으나, 잔액 대비 부담도 함께 낮아졌다는 뜻은 아니에요."
        : "결과 이후 증액을 자제한 사례가 적어 버틴 장면을 충분히 확인하지 못했으며, 절제력에 대한 평가는 아니에요.",
  ];
  return { caution, steady };
}
