export const TYPE_IDS = ['loss_chasing','impulse_reaction','illusion_of_control','pattern_belief','reward_escalation','sensation_seeking'] as const;
export type TypeId = typeof TYPE_IDS[number];
export const TYPES: Record<TypeId,{name:string;axis:string;lesson:string;feature:'family'|'allowance'|'alert';reason:string}> = {
 loss_chasing:{name:'손실 추격형',axis:'손실 뒤 금액 증가',lesson:'이미 잃은 돈을 되찾으려는 선택이 더 큰 손실을 만들 수 있어요.',feature:'allowance',reason:'금액을 높이기 전에 지출 내역을 확인하는 습관에 도움이 돼요.'},
 impulse_reaction:{name:'충동 반응형',axis:'빠른 다음 선택',lesson:'지금 느끼는 충동이 꼭 행동으로 이어질 필요는 없어요.',feature:'alert',reason:'송금 전에 잠시 멈추고 의심 계좌 알림을 확인하는 데 도움이 돼요.'},
 illusion_of_control:{name:'통제 착각형',axis:'숫자 반복 변경',lesson:'우연한 성공은 내 실력을 증명하지 않아요.',feature:'alert',reason:'내 판단과 별개로 의심 계좌인지 한 번 더 확인할 수 있어요.'},
 pattern_belief:{name:'패턴 맹신형',axis:'연속 색상에 반응',lesson:'이전의 결과가 다음 결과를 보장하지 않아요.',feature:'alert',reason:'이전 결과 대신 실제 위험 신호를 확인하는 데 도움이 돼요.'},
 reward_escalation:{name:'보상 확대형',axis:'성공 뒤 금액 증가',lesson:'한 번의 성공이 지속적인 성공을 의미하지 않아요.',feature:'allowance',reason:'금액을 늘리기 전에 내 지출 흐름을 돌아볼 수 있어요.'},
 sensation_seeking:{name:'자극 추구형',axis:'큰 금액·숫자 선택',lesson:'짜릿함을 얻기 위해 돈을 걸 필요는 없어요.',feature:'alert',reason:'짜릿함을 좇기 전에 실제 거래의 위험 신호를 확인할 수 있어요.'},
};
