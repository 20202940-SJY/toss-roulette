import type { AnalysisRecord } from '../src/domain/record';
export function fixture(choices: Array<{mode?:'number'|'color';choice?:number|'red'|'black';stake?:number;outcome?:number;changes?:number;hidden?:boolean;delay?:number}> = []): AnalysisRecord {
 let balance=10000, next=0;
 const events: AnalysisRecord['events']=[];
 const rounds=choices.map((c,i)=>{
  const id=i+1, mode=c.mode??'color', choice=c.choice??'red', stake=c.stake??500, outcome=c.outcome??4;
  const controlsEnabledAt=next, submittedAt=next+(c.delay??2000), settledAt=submittedAt+950;
  events.push({round:id,at:next,kind:'mode',value:mode});
  if(c.changes) for(let j=0;j<=c.changes;j++) events.push({round:id,at:next+10+j,kind:'number',value:j%2?2:1});
  events.push({round:id,at:submittedAt-1,kind:mode,value:choice});
  events.push({round:id,at:submittedAt-1,kind:'amount',value:stake});
  const win=mode==='number'?choice===outcome:choice===([1,4,5].includes(outcome)?'red':'black');
  const before=balance,after=before-stake+(win?stake*(mode==='number'?6:2):0);
  balance=after;next=settledAt+1350;
  return {id,mode,choice,stake,before,after,outcome,controlsEnabledAt,submittedAt,settledAt,resultSeenAt:c.hidden?null:settledAt+10};
 });
 return {sessionId:'9fb4c8b2-4537-4fea-966a-f0cb27f6a120',rulesVersion:'roulette-independent-v1',generation:'independent-v1',endedAt:next,endReason:'voluntary_exit',rounds,events};
}
export const lossFixture=()=>fixture([
 {outcome:2,stake:500},{outcome:2,stake:1000},{outcome:4,stake:2500},{outcome:4,stake:500},{outcome:4,stake:500}
]);
