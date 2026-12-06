import { won } from '../roulette';
import { TYPES, type TypeId } from './catalog';
import { visibleThroughout, type AnalysisRecord } from './record';

/** Threshold shared by the impulse axis and the quick-confirmation metrics. */
export const QUICK_MS = 1500;

export interface QuickCheck {prevId:number;roundId:number;fast:boolean}

/**
 * Transitions where the previous result was actually seen and the screen stayed visible,
 * so the time between "controls enabled" and the next submission is meaningful.
 */
export function quickChecks(r:AnalysisRecord):QuickCheck[] {
 const checks:QuickCheck[]=[];
 r.rounds.forEach((current,i)=>{
  const prev=r.rounds[i-1];
  if(!prev||prev.resultSeenAt===null||prev.resultSeenAt>current.controlsEnabledAt)return;
  const start=Math.max(prev.resultSeenAt,current.controlsEnabledAt);
  if(current.submittedAt<=45000&&visibleThroughout(r,start,current.submittedAt))
   checks.push({prevId:prev.id,roundId:current.id,fast:current.submittedAt-start<=QUICK_MS});
 });
 return checks;
}

interface Reaction {cases:number;raised:number;kept:number;lowered:number}
export interface BehaviorMetrics {
 totalRounds:number;transitions:number;
 stake:{first:number|null;last:number|null;max:number|null;maxRoundId:number|null;halfSize:number;earlyAverage:number|null;lateAverage:number|null;raised:number;kept:number;lowered:number};
 afterWin:Reaction;afterLoss:Reaction;
 quick:{opportunities:number;count:number;longestStreak:number;longestStreakRounds:[number,number]|null;streakSegments:number};
 numberRounds:number;
}
export interface MetricFact {id:string;typeIds:TypeId[];text:string}

export function computeBehaviorMetrics(r:AnalysisRecord):BehaviorMetrics {
 const rounds=r.rounds,n=rounds.length;
 const avg=(xs:number[])=>xs.length?Math.round(xs.reduce((a,b)=>a+b,0)/xs.length):null;
 const halfSize=Math.floor(n/2);
 let maxRound=rounds[0]??null;
 for(const round of rounds)if(round.stake>maxRound!.stake)maxRound=round;
 const stake={first:rounds[0]?.stake??null,last:rounds.at(-1)?.stake??null,max:maxRound?.stake??null,maxRoundId:maxRound?.id??null,halfSize,
  earlyAverage:halfSize?avg(rounds.slice(0,halfSize).map(x=>x.stake)):null,
  lateAverage:halfSize?avg(rounds.slice(n-halfSize).map(x=>x.stake)):null,raised:0,kept:0,lowered:0};
 const afterWin:Reaction={cases:0,raised:0,kept:0,lowered:0},afterLoss:Reaction={cases:0,raised:0,kept:0,lowered:0};
 rounds.slice(1).forEach((current,i)=>{
  const prev=rounds[i];
  const change=current.stake>prev.stake?'raised':current.stake<prev.stake?'lowered':'kept';
  stake[change]++;
  const bucket=prev.after>prev.before?afterWin:prev.after<prev.before?afterLoss:null;
  if(bucket){bucket.cases++;bucket[change]++;}
 });
 const checks=quickChecks(r);
 let run=0,runStart=0,longestStreak=0,longestStreakRounds:[number,number]|null=null,streakSegments=0,previous:QuickCheck|null=null;
 for(const check of checks){
  const continues=previous!==null&&previous.fast&&previous.roundId===check.prevId;
  if(!check.fast){run=0;previous=check;continue;}
  if(continues)run++;else{run=1;runStart=check.roundId;}
  if(run===2)streakSegments++;
  if(run>longestStreak){longestStreak=run;longestStreakRounds=[runStart,check.roundId];}
  previous=check;
 }
 return {totalRounds:n,transitions:Math.max(0,n-1),stake,afterWin,afterLoss,
  quick:{opportunities:checks.length,count:checks.filter(c=>c.fast).length,longestStreak,longestStreakRounds,streakSegments},
  numberRounds:rounds.filter(x=>x.mode==='number').length};
}

interface AxisCounts {count:number;opportunities:number}
/**
 * Fixed Korean sentences built only from aggregated numbers. These are the only facts the
 * AI may cite, and every number allowed in an AI explanation must appear in one of them.
 */
export function metricFacts(m:BehaviorMetrics,axes:Record<TypeId,AxisCounts>):MetricFact[] {
 const facts:MetricFact[]=[];
 const add=(id:string,typeIds:TypeId[],text:string)=>facts.push({id:`metric:${id}`,typeIds,text});
 const {stake,afterWin,afterLoss,quick}=m;
 if(stake.earlyAverage!==null&&stake.lateAverage!==null){
  const trend=stake.lateAverage>stake.earlyAverage?'높아졌어요':stake.lateAverage<stake.earlyAverage?'낮아졌어요':'같은 수준을 유지했어요';
  add('stake_trend',['loss_chasing','reward_escalation','sensation_seeking'],`가상 금액은 처음 ${stake.halfSize}번 평균 ${won(stake.earlyAverage)}에서 마지막 ${stake.halfSize}번 평균 ${won(stake.lateAverage)}으로 ${trend}.`);
 }
 if(m.transitions)add('stake_raises',['loss_chasing','reward_escalation','sensation_seeking'],`회차가 바뀔 때 금액을 올린 건 ${m.transitions}번 중 ${stake.raised}번이고, 가장 큰 금액은 ${stake.maxRoundId}회의 ${won(stake.max!)}이었어요.`);
 const reaction=(label:string,x:Reaction)=>{
  const rest=[x.kept?`유지 ${x.kept}번`:'',x.lowered?`낮춤 ${x.lowered}번`:''].filter(Boolean).join(', ');
  return `${label} 직후 이어진 ${x.cases}번 중 ${x.raised}번 다음 금액을 올렸어요.${rest?` 나머지는 ${rest}이었어요.`:''}`;
 };
 if(afterWin.cases)add('after_win',['reward_escalation'],reaction('당첨',afterWin));
 if(afterLoss.cases)add('after_loss',['loss_chasing'],reaction('미당첨',afterLoss));
 if(quick.opportunities)add('quick',['impulse_reaction','illusion_of_control'],`시간을 비교할 수 있었던 ${quick.opportunities}번 중 ${quick.count}번은 선택이 가능해진 뒤 1.5초 안에 다음 결과 확인으로 넘어갔어요.`);
 if(quick.longestStreak>=2&&quick.longestStreakRounds)add('quick_streak',['impulse_reaction'],`1.5초 안에 넘어간 회차가 2번 이상 이어진 구간은 ${quick.streakSegments}곳이었고, 가장 길게는 ${quick.longestStreakRounds[0]}회부터 ${quick.longestStreakRounds[1]}회까지 ${quick.longestStreak}번 연속이었어요.`);
 const axis=(id:TypeId)=>axes[id];
 // Type-decision counts, only when their denominator differs from a general metric above.
 const ruleText=(id:TypeId,phrase:string)=>`유형 판정에서는 ${phrase} ${axis(id).opportunities}번 중 ${axis(id).count}번을 '${TYPES[id].axis}'로 셌어요.`;
 if(axis('loss_chasing').opportunities&&(axis('loss_chasing').opportunities!==afterLoss.cases||axis('loss_chasing').count!==afterLoss.raised))
  add('rule_loss_chasing',['loss_chasing'],ruleText('loss_chasing','결과를 확인했고 금액을 더 올릴 수 있었던 미당첨 직후'));
 if(axis('reward_escalation').opportunities&&(axis('reward_escalation').opportunities!==afterWin.cases||axis('reward_escalation').count!==afterWin.raised))
  add('rule_reward_escalation',['reward_escalation'],ruleText('reward_escalation','결과를 확인했고 금액을 더 올릴 수 있었던 당첨 직후'));
 if(axis('illusion_of_control').opportunities)add('number_changes',['illusion_of_control'],`숫자를 고른 ${axis('illusion_of_control').opportunities}번 중 ${axis('illusion_of_control').count}번은 결과를 보기 전에 숫자를 2번 이상 바꿨어요.`);
 if(axis('pattern_belief').opportunities)add('color_follow',['pattern_belief'],`같은 색이 2번 연달아 나온 뒤 색을 고른 ${axis('pattern_belief').opportunities}번 중 ${axis('pattern_belief').count}번은 같은 방향(따라가기 또는 반대로 고르기)으로 골랐어요.`);
 if(m.totalRounds)add('number_stake',['sensation_seeking'],`전체 ${m.totalRounds}번 중 숫자 선택이 ${m.numberRounds}번이었고, 숫자에 고를 수 있는 가장 큰 금액이나 남은 잔액의 절반 이상을 고른 회차는 ${axis('sensation_seeking').count}번이었어요.`);
 return facts;
}

/** Facts that best explain a type, most decisive first. */
const TYPE_FACT_ORDER:Record<TypeId,string[]>={
 loss_chasing:['after_loss','rule_loss_chasing','stake_raises','stake_trend'],
 reward_escalation:['after_win','rule_reward_escalation','stake_raises','stake_trend'],
 impulse_reaction:['quick','quick_streak'],
 illusion_of_control:['number_changes','quick'],
 pattern_belief:['color_follow','quick'],
 sensation_seeking:['number_stake','stake_raises','stake_trend'],
};

export function factsForType(id:TypeId,facts:MetricFact[],limit=3):MetricFact[] {
 return TYPE_FACT_ORDER[id].map(key=>facts.find(f=>f.id===`metric:${key}`)).filter((f):f is MetricFact=>Boolean(f)).slice(0,limit);
}

const NUMBER=/\d[\d,]*(?:\.\d+)?/g;
const numbersIn=(text:string)=>(text.match(NUMBER)??[]).map(x=>x.replace(/,/g,'')).map(x=>x.replace(/\.0+$/,''));

/** True if the text contains a number that none of the aggregated facts contains (e.g. an invented count). */
export function hasUnlistedNumber(text:string,facts:readonly MetricFact[]):boolean {
 const allowed=new Set(facts.flatMap(f=>numbersIn(f.text)));
 return numbersIn(text).some(x=>!allowed.has(x));
}

/** Deterministic explanation used when no validated AI text is available. */
export function templateExplanation(typeIds:readonly TypeId[],facts:MetricFact[],preferredRefs:readonly string[]=[]):string {
 const names=typeIds.map(id=>TYPES[id].name);
 const opening=`이번 체험에서 ${names.join('과 ')}으로 정리된 건 이런 기록 때문이에요.`;
 const perType=typeIds.length>1?2:3;
 const chosen:MetricFact[]=[];
 const push=(f:MetricFact|undefined)=>{if(f&&!chosen.includes(f))chosen.push(f);};
 for(const ref of preferredRefs)push(facts.find(f=>f.id===ref&&f.typeIds.some(t=>typeIds.includes(t))));
 for(const id of typeIds)for(const f of factsForType(id,facts,perType))push(f);
 return [opening,...chosen.slice(0,4).map(f=>f.text),'기록된 숫자로만 살펴본 결과라, 왜 그렇게 골랐는지까지는 알 수 없어요.'].join(' ');
}

/** Short numeric summary for reports without a type. */
export function neutralSummary(facts:MetricFact[]):string {
 return ['stake_trend','after_win','after_loss','quick']
  .map(key=>facts.find(f=>f.id===`metric:${key}`)?.text).filter(Boolean).slice(0,3).join(' ');
}
