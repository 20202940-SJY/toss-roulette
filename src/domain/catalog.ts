export const TYPE_IDS = ['loss_chasing','impulse_reaction','illusion_of_control','pattern_belief','reward_escalation','sensation_seeking'] as const;
export type TypeId = typeof TYPE_IDS[number];
export const TYPES: Record<TypeId,{name:string;axis:string;lesson:string;feature:'spending'|'study'|'savings'|null;reason:string}> = {
 loss_chasing:{name:'손실 추격형',axis:'손실 뒤 금액 증가',lesson:'이미 잃은 돈을 되찾으려는 선택이 더 큰 손실을 만들 수 있어요.',feature:'spending',reason:'더 쓰기 전에 이미 쓴 금액을 실제 내역으로 확인해 봐요.'},
 impulse_reaction:{name:'충동 반응형',axis:'빠른 다음 선택',lesson:'지금 느끼는 충동이 꼭 행동으로 이어질 필요는 없어요.',feature:'spending',reason:'바로 결정하기 전에 오늘 쓴 돈을 확인하며 잠깐 멈춰 봐요.'},
 illusion_of_control:{name:'통제 착각형',axis:'숫자 반복 변경',lesson:'우연한 성공은 내 실력을 증명하지 않아요.',feature:'spending',reason:'잘 관리하고 있다는 느낌을 실제 소비 내역과 비교해 봐요.'},
 pattern_belief:{name:'패턴 맹신형',axis:'연속 색상에 반응',lesson:'이전의 결과가 다음 결과를 보장하지 않아요.',feature:'study',reason:'우연한 결과에 의미를 붙이기 전에 돈과 경제의 기초를 살펴봐요.'},
 reward_escalation:{name:'보상 확대형',axis:'성공 뒤 금액 증가',lesson:'한 번의 성공이 지속적인 성공을 의미하지 않아요.',feature:'savings',reason:'계속 금액을 늘리는 대신 정해 둔 목표를 향해 차근차근 모아 봐요.'},
 sensation_seeking:{name:'자극 추구형',axis:'큰 금액·숫자 선택',lesson:'짜릿함을 얻기 위해 돈을 걸 필요는 없어요.',feature:null,reason:'짧게 걷거나 스트레칭하며 돈을 걸지 않는 활동으로 기분을 바꿔 봐요.'},
};
